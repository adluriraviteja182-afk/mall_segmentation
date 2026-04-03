"""
routes/preprocess.py
POST /api/preprocess — scale features, return preview rows.
"""
import os
import glob
from flask import Blueprint, request, jsonify

from config import UPLOAD_FOLDER
from ml.preprocessor import load_and_clean, scale_features, get_summary

preprocess_bp = Blueprint('preprocess', __name__)


def find_file(file_id: str):
    matches = glob.glob(os.path.join(UPLOAD_FOLDER, f'{file_id}_*'))
    return matches[0] if matches else None


@preprocess_bp.route('/preprocess', methods=['POST'])
def preprocess():
    """
    Preprocess the uploaded dataset.

    Request JSON:
      { "file_id": "abc12345",
        "features": ["Age", "AnnualIncome", "SpendingScore"],
        "scaler": "standard" | "minmax" }

    Response:
      { summary, preview (first 10 rows), features, scaler_used }
    """
    body    = request.get_json(force=True)
    file_id = body.get('file_id')
    features = body.get('features', ['AnnualIncome', 'SpendingScore'])
    scaler_method = body.get('scaler', 'standard')

    filepath = find_file(file_id)
    if not filepath:
        return jsonify({'error': 'File not found. Upload first.'}), 404

    df, missing_report = load_and_clean(filepath)
    X_scaled, scaler, used_features = scale_features(df, features, scaler_method)

    preview = df[used_features].head(10).round(2).to_dict(orient='records')
    summary = get_summary(df)

    return jsonify({
        'summary':        summary,
        'missing_report': missing_report,
        'features':       used_features,
        'scaler_used':    scaler_method,
        'preview':        preview,
        'n_samples':      int(X_scaled.shape[0]),
    }), 200
