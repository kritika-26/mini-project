
"""Exploratory plantar-pressure pattern clustering for Plantorix."""

from pathlib import Path

import joblib
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import RobustScaler

from backend import config
from backend.services import dataset_service


MODEL_DIR = config.PROJECT_ROOT / "backend" / "models"
MODEL_VERSION = "1.0"


class ModelNotTrainedError(Exception):
    """Raised when a trained model is not available."""


def extract_features(sensor_data: np.ndarray) -> np.ndarray:
    """
    Convert a recording into 96 features:
    median, 90th percentile and standard deviation
    of each of the 32 normalised pressure sensors.
    """
    values = np.asarray(sensor_data, dtype=float)

    if values.ndim != 2 or values.shape[1] != config.SENSOR_COUNT:
        raise ValueError("Expected a recording with 32 sensor columns.")

    values = np.nan_to_num(
        values, nan=0.0, posinf=0.0, neginf=0.0
    )
    values = np.maximum(values, 0.0)

    row_totals = values.sum(axis=1, keepdims=True)

    normalised = np.divide(
        values,
        row_totals,
        out=np.zeros_like(values),
        where=row_totals > 0,
    )

    medians = np.median(normalised, axis=0)
    percentiles = np.percentile(normalised, 90, axis=0)
    deviations = np.std(normalised, axis=0)

    return np.concatenate(
        [medians, percentiles, deviations]
    ).reshape(1, -1)


def train_models() -> dict:
    """Train independent exploratory clustering models for L and R feet."""

    recordings = dataset_service.list_recordings()

    if not recordings:
        raise RuntimeError("No dataset recordings were found.")

    results = {}

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    for side in ("L", "R"):
        side_recordings = [
            info for info in recordings if info.side == side
        ]

        feature_rows = []
        recording_ids = []

        for info in side_recordings:
            recording = dataset_service.load_recording(
                info.dataset_id
            )

            features = extract_features(recording.sensors)

            feature_rows.append(features[0])
            recording_ids.append(info.dataset_id)

        if len(feature_rows) < 3:
            raise RuntimeError(
                f"At least 3 recordings are required for side {side}."
            )

        X = np.asarray(feature_rows, dtype=float)

        scaler = RobustScaler()
        X_scaled = scaler.fit_transform(X)

        cluster_count = min(3, len(X))

        model = KMeans(
            n_clusters=cluster_count,
            random_state=42,
            n_init=20,
        )

        labels = model.fit_predict(X_scaled)

        score = None
        if len(set(labels)) > 1 and len(set(labels)) < len(labels):
            score = float(silhouette_score(X_scaled, labels))

        cluster_sizes = {
            str(int(cluster)): int(
                np.sum(labels == cluster)
            )
            for cluster in range(cluster_count)
        }

        artifact = {
            "model": model,
            "scaler": scaler,
            "side": side,
            "version": MODEL_VERSION,
            "feature_count": int(X.shape[1]),
            "recordings_used": len(recording_ids),
            "recording_ids": recording_ids,
            "cluster_sizes": cluster_sizes,
            "silhouette_score": score,
        }

        artifact_path = MODEL_DIR / f"pressure_kmeans_{side}.joblib"
        joblib.dump(artifact, artifact_path)

        results[side] = {
            "recordings_used": len(recording_ids),
            "clusters": cluster_count,
            "cluster_sizes": cluster_sizes,
            "silhouette_score": score,
            "model_path": str(artifact_path),
        }

    return results


def analyse_recording(dataset_id: str) -> dict:
    """Assign one recording to its side-specific exploratory cluster."""

    recording = dataset_service.load_recording(dataset_id)
    side = recording.info.side

    artifact_path = MODEL_DIR / f"pressure_kmeans_{side}.joblib"

    if not artifact_path.is_file():
        raise ModelNotTrainedError(
            f"The {side}-foot model has not been trained yet."
        )

    artifact = joblib.load(artifact_path)

    features = extract_features(recording.sensors)
    scaled = artifact["scaler"].transform(features)

    model = artifact["model"]
    cluster_id = int(model.predict(scaled)[0])

    distances = model.transform(scaled)[0]
    distance = float(distances[cluster_id])

    return {
        "dataset_id": dataset_id,
        "participant": recording.info.participant,
        "take": recording.info.take,
        "side": side,
        "side_label": "Left" if side == "L" else "Right",
        "cluster_id": cluster_id,
        "cluster_label": f"Pressure Pattern Group {cluster_id + 1}",
        "cluster_size": artifact["cluster_sizes"].get(
            str(cluster_id), 0
        ),
        "cluster_distribution": artifact["cluster_sizes"],
        "recordings_used": artifact["recordings_used"],
        "silhouette_score": artifact["silhouette_score"],
        "distance_to_cluster_center": distance,
        "model": "K-Means",
        "model_version": artifact["version"],
        "feature_count": artifact["feature_count"],
        "frames_analysed": int(recording.sensors.shape[0]),
        "interpretation": (
            "This recording has been grouped with recordings showing "
            "similar normalised sensor-pressure distributions."
        ),
        "disclaimer": (
            "Exploratory research output only. Cluster membership is "
            "not a diagnosis, diabetes prediction, or clinical risk score."
        ),
    }
