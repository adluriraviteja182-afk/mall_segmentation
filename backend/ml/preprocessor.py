"""
ml/preprocessor.py
Data loading, cleaning, feature selection, and scaling pipeline.
"""
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler


EXPECTED_COLUMNS = {
    'CustomerID': 'CustomerID',
    'Gender':     'Gender',
    'Age':        'Age',
    'Annual Income (k$)': 'AnnualIncome',
    'Spending Score (1-100)': 'SpendingScore',
}

NUMERIC_FEATURES = ['Age', 'AnnualIncome', 'SpendingScore']


def load_and_clean(filepath: str) -> pd.DataFrame:
    """
    Load CSV, standardise column names, handle missing values.
    Returns cleaned DataFrame.
    """
    df = pd.read_csv(filepath)

    # Flexible column rename
    rename_map = {}
    for original, clean in EXPECTED_COLUMNS.items():
        match = [c for c in df.columns if original.lower() in c.lower()]
        if match:
            rename_map[match[0]] = clean
    df.rename(columns=rename_map, inplace=True)

    # Handle missing values
    missing_report = df.isnull().sum().to_dict()
    df.dropna(subset=NUMERIC_FEATURES, inplace=True)
    df[NUMERIC_FEATURES] = df[NUMERIC_FEATURES].fillna(
        df[NUMERIC_FEATURES].median()
    )

    # Encode gender
    if 'Gender' in df.columns:
        df['GenderEncoded'] = df['Gender'].map({'Male': 0, 'Female': 1}).fillna(0)

    return df, missing_report


def scale_features(df: pd.DataFrame,
                   features: list = None,
                   method: str = 'standard') -> tuple:
    """
    Scale selected features.

    Parameters
    ----------
    df       : cleaned DataFrame
    features : list of column names to scale (default: NUMERIC_FEATURES)
    method   : 'standard' (StandardScaler) | 'minmax' (MinMaxScaler)

    Returns
    -------
    X_scaled : np.ndarray  scaled feature matrix
    scaler   : fitted scaler object
    features : list of feature names used
    """
    if features is None:
        features = NUMERIC_FEATURES

    X = df[features].values

    if method == 'minmax':
        scaler = MinMaxScaler()
    else:
        scaler = StandardScaler()

    X_scaled = scaler.fit_transform(X)
    return X_scaled, scaler, features


def get_summary(df: pd.DataFrame) -> dict:
    """Return dataset summary stats as a serialisable dict."""
    return {
        'rows':     int(df.shape[0]),
        'columns':  int(df.shape[1]),
        'features': NUMERIC_FEATURES,
        'stats':    df[NUMERIC_FEATURES].describe().round(2).to_dict(),
        'gender_distribution': df['Gender'].value_counts().to_dict()
                               if 'Gender' in df.columns else {},
    }
