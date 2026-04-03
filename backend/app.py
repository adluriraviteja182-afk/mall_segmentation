"""
app.py — Flask entry point for Mall Customer Segmentation API
"""
from flask import Flask
from flask_cors import CORS

from routes.upload    import upload_bp
from routes.preprocess import preprocess_bp
from routes.elbow     import elbow_bp
from routes.cluster   import cluster_bp
from routes.download  import download_bp

app = Flask(__name__)
CORS(app)

app.config['UPLOAD_FOLDER']  = 'uploads'
app.config['OUTPUT_FOLDER']  = 'outputs'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024   # 16 MB

# Register blueprints
app.register_blueprint(upload_bp,     url_prefix='/api')
app.register_blueprint(preprocess_bp, url_prefix='/api')
app.register_blueprint(elbow_bp,      url_prefix='/api')
app.register_blueprint(cluster_bp,    url_prefix='/api')
app.register_blueprint(download_bp,   url_prefix='/api')

@app.route('/api/health')
def health():
    return {'status': 'ok', 'message': 'Mall Segmentation API is running'}

if __name__ == '__main__':
    app.run(debug=True, port=5000)
