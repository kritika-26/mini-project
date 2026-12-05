
import os
import zipfile
from pathlib import Path

from huggingface_hub import hf_hub_download

REPO_ID = "kritika-26/plantorix-dataset"
ZIP_NAME = "plantorix-dataset.zip"
DATASET_DIR = Path("/tmp/plantorix-dataset")

def main():
    token = os.environ.get("HF_TOKEN")

    if not token:
        raise RuntimeError("HF_TOKEN environment variable is missing")

    DATASET_DIR.mkdir(parents=True, exist_ok=True)

    print("Downloading Plantorix dataset...")

    zip_path = hf_hub_download(
        repo_id=REPO_ID,
        filename=ZIP_NAME,
        repo_type="dataset",
        token=token,
    )

    print("Extracting dataset...")

    with zipfile.ZipFile(zip_path, "r") as archive:
        archive.extractall(DATASET_DIR)

    print(f"Dataset extracted to: {DATASET_DIR}")

if __name__ == "__main__":
    main()
