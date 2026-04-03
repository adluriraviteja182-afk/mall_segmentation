"""
routes/cluster.py
POST /api/cluster — run K-Means, return labelled data + plots
"""
import os
import glob
import numpy as np
import pandas as pd
from flask import Blueprint, request, jsonify

from config import UPLOAD_FOLDER, OUTPUT_FOLDER
from ml.preprocessor import load_and_clean, scale_features, NUMERIC_FEATURES
from ml.kmeans_model  import fit_kmeans
from ml.visualizer    import scatter_2d, scatter_3d

cluster_bp = Blueprint('cluster', __name__)


def find_file(file_id):
    matches = glob.glob(os.path.join(UPLOAD_FOLDER, f'{file_id}_*'))
    return matches[0] if matches else None


@cluster_bp.route('/cluster', methods=['POST'])
def cluster():
    """
    Run K-Means clustering.

    Request JSON:
      { "file_id": "abc12345",
        "k": 5,
        "features": ["Age", "AnnualIncome", "SpendingScore"],
        "scaler": "standard" }

    Response:
      { k, metrics, cluster_summary, scatter_2d_url,
        scatter_3d_url, data_preview }
    """
    body     = request.get_json(force=True)
    file_id  = body.get('file_id')
    k        = int(body.get('k', 5))
    features = body.get('features', ['AnnualIncome', 'SpendingScore'])
    scaler_m = body.get('scaler', 'standard')

    filepath = find_file(file_id)
    if not filepath:
        return jsonify({'error': 'File not found'}), 404

    df, _ = load_and_clean(filepath)
    X, _, used = scale_features(df, features, scaler_m)

    result = fit_kmeans(X, k)
    labels = np.array(result['labels'])
    df['Cluster'] = labels + 1   # 1-indexed for users

    # Cluster summary
    summary_rows = []
    for ci in range(k):
        grp = df[df['Cluster'] == ci + 1]
        row = {
            'cluster':      ci + 1,
            'size':         int(len(grp)),
            'pct':          round(len(grp) / len(df) * 100, 1),
        }
        for f in NUMERIC_FEATURES:
            if f in df.columns:
                row[f'avg_{f}'] = round(float(grp[f].mean()), 1)
        summary_rows.append(row)

    # Save labelled CSV
    out_csv = os.path.join(OUTPUT_FOLDER, f'{file_id}_clustered.csv')
    df.to_csv(out_csv, index=False)

    # Scatter plots
    s2d_path = os.path.join(OUTPUT_FOLDER, f'{file_id}_scatter2d.png')
    s3d_path = os.path.join(OUTPUT_FOLDER, f'{file_id}_scatter3d.png')

    scatter_2d(df, labels,
               x_col='AnnualIncome', y_col='SpendingScore',
               centroids=result['centroids'], save_path=s2d_path)

    if all(c in df.columns for c in ['Age', 'AnnualIncome', 'SpendingScore']):
        scatter_3d(df, labels, save_path=s3d_path)
        s3d_url = f'/api/outputs/{file_id}_scatter3d.png'
    else:
        s3d_url = None

    return jsonify({
        'k':              k,
        'features_used':  used,
        'metrics': {
            'inertia':         result['inertia'],
            'silhouette':      result['silhouette'],
            'davies_bouldin':  result['davies_bouldin'],
            'n_iter':          result['n_iter'],
        },
        'cluster_summary':  summary_rows,
        'scatter_2d_url':   f'/api/outputs/{file_id}_scatter2d.png',
        'scatter_3d_url':   s3d_url,
        'download_url':     f'/api/download/{file_id}',
        'data_preview':     df.head(20).to_dict(orient='records'),
    }), 200
