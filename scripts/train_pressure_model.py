
"""Train Plantorix left- and right-foot pressure clustering models."""

from backend.services.ml_service import train_models


if __name__ == "__main__":
    print("\n========== PLANTORIX ML TRAINING ==========\n")

    results = train_models()

    for side, result in results.items():
        label = "Left Foot" if side == "L" else "Right Foot"

        print(f"\n{label}")
        print("-" * 35)
        print(f"Recordings used: {result['recordings_used']}")
        print(f"Clusters: {result['clusters']}")
        print(f"Cluster sizes: {result['cluster_sizes']}")
        print(f"Silhouette score: {result['silhouette_score']}")
        print(f"Saved model: {result['model_path']}")

    print("\nTraining completed.")
