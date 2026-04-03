"""
ml/visualizer.py
Generate and save cluster visualisation plots.
"""
import os
import numpy as np
import matplotlib
matplotlib.use('Agg')   # non-interactive backend
import matplotlib.pyplot as plt
import pandas as pd

COLORS = ['#378ADD','#D85A30','#1D9E75','#D4537E','#BA7517',
          '#534AB7','#639922','#E24B4A','#888780','#5DCAA5']


def scatter_2d(df: pd.DataFrame, labels: np.ndarray,
               x_col: str, y_col: str,
               centroids=None, save_path: str = None) -> str:
    """2D scatter plot coloured by cluster."""
    k = len(set(labels))
    fig, ax = plt.subplots(figsize=(9, 6))

    for ci in range(k):
        mask = np.array(labels) == ci
        ax.scatter(df[x_col].values[mask], df[y_col].values[mask],
                   color=COLORS[ci % len(COLORS)], alpha=0.7,
                   edgecolors='white', linewidths=0.3,
                   label=f'Cluster {ci+1}', s=60)

    if centroids is not None:
        c_arr = np.array(centroids)
        feat_cols = df.columns.tolist()
        xi = feat_cols.index(x_col) if x_col in feat_cols else 0
        yi = feat_cols.index(y_col) if y_col in feat_cols else 1
        # Centroids are in scaled space — plot raw data means instead
        for ci in range(k):
            mask = np.array(labels) == ci
            ax.scatter(df[x_col].values[mask].mean(),
                       df[y_col].values[mask].mean(),
                       color='black', marker='X', s=200, zorder=6)

    ax.set_xlabel(x_col, fontsize=12)
    ax.set_ylabel(y_col, fontsize=12)
    ax.set_title(f'K-Means: {x_col} vs {y_col}', fontsize=14, fontweight='bold')
    ax.legend(loc='best', fontsize=9)
    plt.tight_layout()

    if save_path:
        plt.savefig(save_path, dpi=150)
    plt.close()
    return save_path


def scatter_3d(df: pd.DataFrame, labels: np.ndarray,
               save_path: str = None) -> str:
    """3D scatter plot: Age × AnnualIncome × SpendingScore."""
    from mpl_toolkits.mplot3d import Axes3D   # noqa: F401
    k = len(set(labels))
    fig = plt.figure(figsize=(10, 7))
    ax  = fig.add_subplot(111, projection='3d')

    for ci in range(k):
        mask = np.array(labels) == ci
        ax.scatter(df['Age'].values[mask],
                   df['AnnualIncome'].values[mask],
                   df['SpendingScore'].values[mask],
                   color=COLORS[ci % len(COLORS)], alpha=0.7,
                   label=f'Cluster {ci+1}', s=50)

    ax.set_xlabel('Age',          fontsize=10)
    ax.set_ylabel('Annual Income (k$)', fontsize=10)
    ax.set_zlabel('Spending Score', fontsize=10)
    ax.set_title('3D Cluster View', fontsize=14, fontweight='bold')
    ax.legend(loc='upper left', fontsize=9)
    plt.tight_layout()

    if save_path:
        plt.savefig(save_path, dpi=150)
    plt.close()
    return save_path


def elbow_plot(elbow_data: list, optimal_k: int = None,
               save_path: str = None) -> str:
    """Elbow method plot with optional optimal K marker."""
    ks   = [e['k']    for e in elbow_data]
    wcss = [e['wcss'] for e in elbow_data]

    fig, ax = plt.subplots(figsize=(8, 5))
    ax.plot(ks, wcss, marker='o', color='#378ADD', linewidth=2, markersize=8)
    ax.fill_between(ks, wcss, alpha=0.08, color='#378ADD')

    if optimal_k:
        idx = ks.index(optimal_k)
        ax.axvline(x=optimal_k, color='#D85A30', linestyle='--', linewidth=1.5,
                   label=f'Optimal K = {optimal_k}')
        ax.scatter([optimal_k], [wcss[idx]], color='#D85A30', zorder=5, s=120)
        ax.legend(fontsize=10)

    ax.set_xlabel('Number of Clusters (K)', fontsize=12)
    ax.set_ylabel('WCSS (Inertia)',          fontsize=12)
    ax.set_title('Elbow Method — Optimal K Selection',
                 fontsize=14, fontweight='bold')
    ax.set_xticks(ks)
    ax.grid(True, linestyle='--', alpha=0.4)
    plt.tight_layout()

    if save_path:
        plt.savefig(save_path, dpi=150)
    plt.close()
    return save_path
