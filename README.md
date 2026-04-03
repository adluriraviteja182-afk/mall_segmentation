# Mall Customer Segmentation — K-Means Clustering

> A full-stack web application to segment mall customers using K-Means Clustering.
> **Backend:** Python · Flask · Scikit-learn · Pandas · Matplotlib
> **Frontend:** React · Material-UI · Chart.js · Axios

---

## Project Structure

```
mall_segmentation/
│
├── backend/                         # Python Flask API
│   ├── app.py                       # Flask entry point
│   ├── config.py                    # Paths & settings
│   ├── requirements.txt
│   ├── Dockerfile
│   │
│   ├── ml/                          # ML pipeline
│   │   ├── preprocessor.py          # Load, clean, encode, scale
│   │   ├── kmeans_model.py          # KMeans, elbow, auto K, metrics
│   │   └── visualizer.py            # Scatter 2D/3D, elbow plots
│   │
│   ├── routes/                      # API blueprints
│   │   ├── upload.py                # POST /api/upload
│   │   ├── preprocess.py            # POST /api/preprocess
│   │   ├── elbow.py                 # POST /api/elbow
│   │   ├── cluster.py               # POST /api/cluster
│   │   └── download.py              # GET  /api/download/<id>
│   │
│   ├── uploads/                     # Uploaded CSVs (auto-created)
│   └── outputs/                     # Generated plots + CSVs (auto-created)
│
├── frontend/                        # React application
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── App.jsx                  # Theme + Router
│       ├── index.js
│       ├── api/
│       │   └── apiClient.js         # Axios API calls
│       ├── components/
│       │   ├── FileUpload.jsx       # Drag-and-drop CSV uploader
│       │   ├── ParameterPanel.jsx   # Feature/scaler/K controls
│       │   ├── ElbowChart.jsx       # WCSS + Silhouette line chart
│       │   ├── ClusterScatter.jsx   # 2D scatter by cluster
│       │   └── ClusterSummaryTable.jsx  # Stats table per cluster
│       └── pages/
│           └── HomePage.jsx         # Main page (stepper flow)
│
├── docs/
│   ├── API_REFERENCE.md             # Full API docs + examples
│   └── IMPROVEMENTS.md              # Portfolio / research suggestions
│
└── docker-compose.yml               # One-command full-stack deploy
```

---

## Quick Start

### Option A — Docker (recommended)
```bash
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend:  http://localhost:5000/api/health

### Option B — Manual

**Backend**
```bash
cd backend
pip install -r requirements.txt
python app.py
```

**Frontend**
```bash
cd frontend
npm install
npm start
```

---

## API Endpoints

| Method | Endpoint              | Description                        |
|--------|-----------------------|------------------------------------|
| GET    | /api/health           | Health check                       |
| POST   | /api/upload           | Upload CSV dataset                 |
| POST   | /api/preprocess       | Scale + clean features             |
| POST   | /api/elbow            | Compute elbow curve + optimal K    |
| POST   | /api/cluster          | Run K-Means, return results        |
| GET    | /api/download/<id>    | Download segmented CSV             |
| GET    | /api/outputs/<file>   | Serve generated plot image         |

See `docs/API_REFERENCE.md` for full request/response examples.

---

## ML Pipeline

```
CSV Upload
    │
    ▼
Preprocessing
  • Rename columns
  • Handle missing values (median fill)
  • Encode Gender (Male=0, Female=1)
  • StandardScaler or MinMaxScaler
    │
    ▼
Elbow Method (K = 1..10)
  • WCSS (Inertia)
  • Silhouette Score
  • Auto K-selection (knee-point algorithm)
    │
    ▼
K-Means (scikit-learn)
  • n_init=10 (best of 10 random starts)
  • Convergence: centroid shift < 1e-4
    │
    ▼
Evaluation Metrics
  • Inertia (WCSS)
  • Silhouette Score  (higher = better, max 1.0)
  • Davies-Bouldin    (lower  = better)
    │
    ▼
Output
  • Scatter 2D plot (Income vs Score)
  • Scatter 3D plot (Age × Income × Score)
  • Cluster summary table
  • Segmented CSV download
```

---

## Cluster Segments (K=5, typical result)

| Cluster | Avg Income | Avg Score | Segment Label         |
|---------|-----------|------------|----------------------|
| 1       | High       | Low        | Conservative Savers   |
| 2       | Low        | Low        | Careful Spenders      |
| 3       | High       | High       | Target Customers ★    |
| 4       | Low        | High       | Impulsive Spenders    |
| 5       | Mid        | Mid        | Average Customers     |

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Python 3.11, Flask 3, Flask-CORS    |
| ML        | Scikit-learn, NumPy, Pandas         |
| Plots     | Matplotlib, Seaborn                 |
| Frontend  | React 18, Material-UI v5, Chart.js  |
| HTTP      | Axios                               |
| Deploy    | Docker, docker-compose, Gunicorn    |

---

## License
MIT
