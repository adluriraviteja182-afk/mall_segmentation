"""
ml/kmeans_model.py
K-Means clustering using scikit-learn + evaluation metrics.
"""
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics  import silhouette_score, davies_bouldin_score
from sklearn.decomposition import PCA


def compute_elbow(X: np.ndarray,
                  k_range: range = range(1, 11),
                  n_init: int = 10,
                  random_state: int = 42) -> list:
    """
    Elbow Method: compute WCSS (inertia) for each K.

    Returns
    -------
    List of dicts: [{k, wcss, silhouette}]
    """
    results = []
    for k in k_range:
        model = KMeans(n_clusters=k, n_init=n_init,
                       random_state=random_state, max_iter=300)
        model.fit(X)
        sil = float(silhouette_score(X, model.labels_)) if k > 1 else None
        results.append({
            'k':          int(k),
            'wcss':       round(float(model.inertia_), 2),
            'silhouette': round(sil, 4) if sil is not None else None,
        })
    return results


def fit_kmeans(X: np.ndarray,
               k: int,
               n_init: int = 10,
               random_state: int = 42) -> dict:
    """
    Fit K-Means with K clusters.

    Returns
    -------
    dict with labels, centroids, inertia, silhouette, davies_bouldin, n_iter
    """
    model = KMeans(n_clusters=k, n_init=n_init,
                   random_state=random_state, max_iter=300)
    model.fit(X)

    sil = float(silhouette_score(X, model.labels_)) if k > 1 else None
    db  = float(davies_bouldin_score(X, model.labels_)) if k > 1 else None

    return {
        'labels':          model.labels_.tolist(),
        'centroids':       model.cluster_centers_.tolist(),
        'inertia':         round(float(model.inertia_), 2),
        'silhouette':      round(sil, 4) if sil else None,
        'davies_bouldin':  round(db,  4) if db  else None,
        'n_iter':          int(model.n_iter_),
        'k':               k,
    }


def auto_select_k(elbow_data: list) -> int:
    """
    Automatically suggest optimal K using the 'knee' of the elbow curve.
    Uses second-derivative (max curvature) method.
    """
    wcss = np.array([e['wcss'] for e in elbow_data])
    # Normalise to [0,1]
    wcss_norm = (wcss - wcss.min()) / (wcss.max() - wcss.min() + 1e-9)
    ks        = np.array([e['k'] for e in elbow_data])
    ks_norm   = (ks - ks.min()) / (ks.max() - ks.min() + 1e-9)

    # Distance from each point to the line connecting first and last
    n = len(wcss_norm)
    d = np.abs(
        (ks_norm[-1] - ks_norm[0]) * (wcss_norm[0] - wcss_norm) -
        (ks_norm[0]  - ks_norm) * (wcss_norm[-1] - wcss_norm[0])
    ) / (np.sqrt((ks_norm[-1] - ks_norm[0])**2 +
                 (wcss_norm[-1] - wcss_norm[0])**2) + 1e-9)

    knee_idx = int(np.argmax(d))
    return int(ks[knee_idx])


def pca_2d(X: np.ndarray) -> np.ndarray:
    """Reduce to 2 components for 2D scatter plotting."""
    pca = PCA(n_components=2, random_state=42)
    return pca.fit_transform(X)
