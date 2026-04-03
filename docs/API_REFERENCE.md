# API Reference — Mall Customer Segmentation

Base URL: `http://localhost:5000/api`

---

## GET /health
Health check.
```json
{ "status": "ok", "message": "Mall Segmentation API is running" }
```

---

## POST /upload
Upload the CSV dataset.

**Request** — `multipart/form-data`
```
file: Mall_Customers.csv
```

**Response 200**
```json
{
  "file_id": "a1b2c3d4",
  "filename": "Mall_Customers.csv",
  "summary": {
    "rows": 200,
    "columns": 6,
    "features": ["Age", "AnnualIncome", "SpendingScore"],
    "stats": {
      "Age":           { "mean": 38.85, "min": 18, "max": 70 },
      "AnnualIncome":  { "mean": 60.56, "min": 15, "max": 137 },
      "SpendingScore": { "mean": 50.20, "min":  1, "max": 99  }
    },
    "gender_distribution": { "Male": 88, "Female": 112 }
  },
  "missing_report": { "Age": 0, "AnnualIncome": 0, "SpendingScore": 0 }
}
```

---

## POST /preprocess
Scale selected features.

**Request JSON**
```json
{
  "file_id": "a1b2c3d4",
  "features": ["Age", "AnnualIncome", "SpendingScore"],
  "scaler": "standard"
}
```

**Response 200**
```json
{
  "summary": { "rows": 200, "columns": 6 },
  "missing_report": {},
  "features": ["Age", "AnnualIncome", "SpendingScore"],
  "scaler_used": "standard",
  "n_samples": 200,
  "preview": [
    { "Age": 19, "AnnualIncome": 15, "SpendingScore": 39 }
  ]
}
```

---

## POST /elbow
Compute WCSS + Silhouette for K = 1…10.

**Request JSON**
```json
{
  "file_id": "a1b2c3d4",
  "features": ["AnnualIncome", "SpendingScore"],
  "scaler": "standard",
  "k_max": 10
}
```

**Response 200**
```json
{
  "elbow_data": [
    { "k": 1, "wcss": 203640.0, "silhouette": null },
    { "k": 2, "wcss": 128393.0, "silhouette": 0.3912 },
    { "k": 3, "wcss":  89210.0, "silhouette": 0.4281 },
    { "k": 4, "wcss":  58875.0, "silhouette": 0.4856 },
    { "k": 5, "wcss":  30579.0, "silhouette": 0.5538 },
    { "k": 6, "wcss":  25458.0, "silhouette": 0.5121 },
    { "k": 7, "wcss":  20784.0, "silhouette": 0.4893 }
  ],
  "optimal_k": 5,
  "plot_url": "/api/outputs/a1b2c3d4_elbow.png"
}
```

---

## POST /cluster
Run K-Means and return labelled results.

**Request JSON**
```json
{
  "file_id": "a1b2c3d4",
  "k": 5,
  "features": ["Age", "AnnualIncome", "SpendingScore"],
  "scaler": "standard"
}
```

**Response 200**
```json
{
  "k": 5,
  "features_used": ["Age", "AnnualIncome", "SpendingScore"],
  "metrics": {
    "inertia": 30578.6,
    "silhouette": 0.5538,
    "davies_bouldin": 0.6821,
    "n_iter": 6
  },
  "cluster_summary": [
    {
      "cluster": 1, "size": 33, "pct": 16.5,
      "avg_Age": 43.0, "avg_AnnualIncome": 82.0, "avg_SpendingScore": 26.7
    },
    {
      "cluster": 2, "size": 23, "pct": 11.5,
      "avg_Age": 45.2, "avg_AnnualIncome": 26.3, "avg_SpendingScore": 21.5
    },
    {
      "cluster": 3, "size": 44, "pct": 22.0,
      "avg_Age": 29.3, "avg_AnnualIncome": 81.6, "avg_SpendingScore": 75.2
    },
    {
      "cluster": 4, "size": 22, "pct": 11.0,
      "avg_Age": 25.3, "avg_AnnualIncome": 25.7, "avg_SpendingScore": 79.3
    },
    {
      "cluster": 5, "size": 78, "pct": 39.0,
      "avg_Age": 43.1, "avg_AnnualIncome": 54.6, "avg_SpendingScore": 50.0
    }
  ],
  "scatter_2d_url": "/api/outputs/a1b2c3d4_scatter2d.png",
  "scatter_3d_url": "/api/outputs/a1b2c3d4_scatter3d.png",
  "download_url":   "/api/download/a1b2c3d4",
  "data_preview":   [ { "CustomerID": 1, "Age": 19, "AnnualIncome": 15, "SpendingScore": 39, "Cluster": 2 } ]
}
```

---

## GET /download/\<file_id\>
Download the segmented CSV.

**Response** — `text/csv` file attachment
```
mall_customers_segmented_a1b2c3d4.csv
```

---

## GET /outputs/\<filename\>
Serve a generated plot image (PNG).
