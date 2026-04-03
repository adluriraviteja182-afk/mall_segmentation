"""
routes/upload.py
POST /api/upload — accepts CSV, saves to uploads/, returns summary.
"""
import os
import uuid
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename

from config import UPLOAD_FOLDER, ALLOWED_EXTENSIONS
from ml.preprocessor import load_and_clean, get_summary

upload_bp = Blueprint('upload', __name__)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@upload_bp.route('/upload', methods=['POST'])
def upload():
    """
    Upload a CSV dataset.

    Request : multipart/form-data  file=<csv>
    Response: { file_id, filename, summary, missing_report }
    """
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in request'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'Only CSV files are supported'}), 400

    file_id  = str(uuid.uuid4())[:8]
    filename = secure_filename(file.filename)
    save_path = os.path.join(UPLOAD_FOLDER, f'{file_id}_{filename}')
    file.save(save_path)

    try:
        df, missing_report = load_and_clean(save_path)
        summary = get_summary(df)
    except Exception as e:
        return jsonify({'error': f'Failed to parse CSV: {str(e)}'}), 422

    return jsonify({
        'file_id':        file_id,
        'filename':       filename,
        'saved_as':       os.path.basename(save_path),
        'summary':        summary,
        'missing_report': missing_report,
    }), 200
