# Plantorix 🌱
### AI-Assisted Plantar Pressure Analysis and Orthotic Design Research Prototype

Plantorix is a research-oriented web application designed to explore plantar pressure recordings, analyse pressure distribution across foot sensors, identify pressure patterns using machine learning, and generate preliminary orthotic design models.

The application combines an interactive React frontend with a Python FastAPI backend to provide data visualisation, pressure analysis, exploratory ML clustering, and 3D STL export capabilities.

> **Research Disclaimer:** Plantorix is an experimental research and demonstration prototype. Its outputs are not medical diagnoses, clinical risk assessments, or validated treatment recommendations. Generated orthotic models require professional review before any real-world use.

---

## ✨ Features

### 1. Plantar Pressure Analysis
- Explore plantar pressure recordings.
- Visualise sensor-level pressure distribution.
- Analyse pressure variations across recording frames.
- Review recording summaries and validation information.

### 2. Machine Learning Analysis
- Separate left-foot and right-foot K-Means clustering models.
- Extract statistical features from 32 sensor channels.
- Analyse pressure patterns using median, 90th percentile, and standard deviation features.
- Explore cluster assignments and cluster distributions.

### 3. Orthotic Design
- Generate preliminary orthotic design representations.
- Identify high-pressure sensor regions.
- Configure selected design parameters.
- View a 2D orthotic schematic.
- Export a 3D STL model for external inspection.

### 4. Gait and Step Analysis
- Analyse step-related recording information.
- Visualise available gait-cycle information.

### 5. Research Reports
- Generate downloadable PDF research reports.
- Include analysis summaries and visual representations.
- Export results for documentation and demonstration purposes.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Visualisation | Recharts |
| Icons | Lucide React |
| PDF Reports | jsPDF |
| Backend | Python, FastAPI |
| Data Processing | Pandas, NumPy |
| Machine Learning | Scikit-learn, Joblib |
| 3D Geometry | Trimesh, Shapely, Manifold3D |
| API Server | Uvicorn |

---

## 📁 Project Structure

```text
Plantorix/
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── sensor_layout.json
│   │
│   ├── models/
│   │   ├── pressure_kmeans_L.joblib
│   │   └── pressure_kmeans_R.joblib
│   │
│   ├── schemas/
│   │   └── models.py
│   │
│   └── services/
│       ├── analysis.py
│       ├── dataset_service.py
│       ├── layout_service.py
│       ├── ml_service.py
│       ├── orthotic_service.py
│       └── step_service.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── scripts/
│   └── train_pressure_model.py
│
├── requirements.txt
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/kritika-26/mini-project.git
cd mini-project
```

### 2. Backend Setup

Create and activate a Python virtual environment.

**Windows PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install the Python dependencies:

```powershell
pip install -r requirements.txt
```

### 3. Configure the Dataset

Plantorix requires the plantar pressure dataset to be available to the backend.

Set the dataset directory using the environment variable:

```powershell
$env:PLANTORIX_DATASET_DIR = "YOUR_DATASET_DIRECTORY"
```

Replace `YOUR_DATASET_DIRECTORY` with the actual path to the extracted dataset.

The dataset must follow the directory and file structure expected by the backend dataset service.

The dataset is not included in this GitHub repository.

### 4. Start the Backend

Run the following command from the project root:

```powershell
uvicorn backend.main:app --reload
```

Backend development URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite will display the local frontend URL in the terminal.

### 6. Production Build

To create a production frontend build:

```powershell
cd frontend
npm run build
```

The generated production files are placed in `frontend/dist/`.

---

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend and dataset health |
| GET | `/api/datasets` | List available recordings |
| GET | `/api/datasets/{dataset_id}/summary` | Recording summary |
| GET | `/api/datasets/{dataset_id}/frame/{frame_index}` | Frame analysis |
| GET | `/api/datasets/{dataset_id}/timeseries` | Sensor time-series data |
| GET | `/api/datasets/{dataset_id}/validation` | Recording validation |
| GET | `/api/layout/{side}` | Sensor layout information |
| GET | `/api/datasets/{dataset_id}/steps` | Step analysis |
| GET | `/api/datasets/{dataset_id}/orthotic` | Orthotic design data |
| GET | `/api/datasets/{dataset_id}/orthotic.stl` | STL model export |
| GET | `/api/ml/{dataset_id}` | ML pressure analysis |

For available query parameters and response schemas, refer to the interactive FastAPI documentation at `/docs`.

---

## 🤖 Machine Learning Approach

Plantorix uses separate K-Means clustering models for left-foot and right-foot pressure recordings.

The feature extraction process uses three statistical measurements for each of the 32 sensor channels:

- Median
- 90th percentile
- Standard deviation

This produces 96 features per recording.

The extracted features are processed using RobustScaler before clustering.

The trained model files are stored in:

```text
backend/models/
```

The clustering output is intended for exploratory pressure-pattern analysis and does not represent a clinical classification.

---

## 📦 Dataset and Model Requirements

The application requires:

1. A compatible plantar pressure dataset.
2. The trained left-foot and right-foot model files.
3. The sensor layout configuration.

The trained model files are version-controlled in the repository. The original research dataset is maintained separately and must be configured on the backend environment.

---

## 🚀 Deployment

Plantorix is designed to support separate frontend and backend deployment.

- Frontend: React/Vite production build.
- Backend: FastAPI application served through Uvicorn.
- Dataset: Must be accessible to the deployed backend.
- ML models: Must be present in the backend deployment.

Production deployment requires the frontend API configuration, backend CORS settings, and dataset storage path to be configured for the selected hosting providers.

---

## ⚠️ Limitations

- Machine learning clustering is exploratory and is not clinically validated.
- Orthotic geometry is a preliminary sensor-guided representation, not a fully anatomically validated custom insole.
- STL exports require external inspection and professional evaluation.
- Results depend on the quality, format, and availability of the input dataset.
- The application is intended for academic research, learning, and demonstration.

---

## 👩‍💻 Project

**Project Name:** Plantorix  
**Repository:** [kritika-26/mini-project](https://github.com/kritika-26/mini-project)

Developed as an academic research and engineering project.

---

*Plantorix — Exploring plantar pressure data through visualisation, machine learning, and preliminary orthotic design.*