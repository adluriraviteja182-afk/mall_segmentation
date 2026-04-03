"""
routes/elbow.py
POST /api/elbow — compute WCSS + silhouette for K = 1..10
"""
import os
import glob
from flask import Blueprint, request, jsonify

from config import UPLOAD_FOLDER, OUTPUT_FOLDER
from ml.preprocessor import load_and_clean, scale_features
from ml.kmeans_model  import compute_elbow, auto_select_k
from ml.visualizer    import elbow_plot

elbow_bp = Blueprint('elbow', __name__)


def find_file(file_id):
    matches = glob.glob(os.path.join(UPLOAD_FOLDER, f'{file_id}_*'))
    return matches[0] if matches else None


@elbow_bp.route('/elbow', methods=['POST'])
def elbow():
    """
    Compute Elbow Method scores.

    Request JSON:
      { "file_id": "abc12345",
        "features": ["Age", "AnnualIncome", "SpendingScore"],
        "scaler": "standard",
        "k_max": 10 }

    Response:
      { elbow_data: [{k, wcss, silhouette}], optimal_k, plot_url }
    """
    body     = request.get_json(force=True)
    file_id  = body.get('file_id')
    features = body.get('features', ['AnnualIncome', 'SpendingScore'])
    scaler_m = body.get('scaler', 'standard')
    k_max    = min(int(body.get('k_max', 10)), 15)

    filepath = find_file(file_id)
    if not filepath:
        return jsonify({'error': 'File not found'}), 404

    df, _ = load_and_clean(filepath)
    X, _, _ = scale_features(df, features, scaler_m)

    elbow_data = compute_elbow(X, k_range=range(1, k_max + 1))
    optimal_k  = auto_select_k(elbow_data)

    # Save elbow plot
    plot_path = os.path.join(OUTPUT_FOLDER, f'{file_id}_elbow.png')
    elbow_plot(elbow_data, optimal_k=optimal_k, save_path=plot_path)

    return jsonify({
        'elbow_data': elbow_data,
        'optimal_k':  optimal_k,
        'plot_url':   f'/api/outputs/{file_id}_elbow.png',
    }), 200
