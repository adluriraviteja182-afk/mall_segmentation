"""
routes/download.py
GET /api/download/<file_id>  — download clustered CSV
GET /api/outputs/<filename>  — serve generated images
"""
import os
from flask import Blueprint, send_file, abort, jsonify
from flask import send_from_directory

from config import OUTPUT_FOLDER

download_bp = Blueprint('download', __name__)


@download_bp.route('/download/<file_id>', methods=['GET'])
def download(file_id):
    """Download the clustered CSV for the given file_id."""
    filename = f'{file_id}_clustered.csv'
    filepath = os.path.join(OUTPUT_FOLDER, filename)

    if not os.path.exists(filepath):
        return jsonify({'error': 'Clustered file not found. Run clustering first.'}), 404

    return send_file(
        filepath,
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'mall_customers_segmented_{file_id}.csv',
    )


@download_bp.route('/outputs/<filename>', methods=['GET'])
def serve_output(filename):
    """Serve generated plot images."""
    filepath = os.path.join(OUTPUT_FOLDER, filename)
    if not os.path.exists(filepath):
        abort(404)
    return send_from_directory(OUTPUT_FOLDER, filename)