/**
 * api/apiClient.js
 * Axios instance + all API call functions.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 60000,
});

/** Upload CSV file */
export const uploadDataset = (file, onProgress) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });
};

/** Preprocess: scale features */
export const preprocessDataset = (fileId, features, scaler = 'standard') =>
  api.post('/preprocess', { file_id: fileId, features, scaler });

/** Elbow method */
export const computeElbow = (fileId, features, scaler = 'standard', kMax = 10) =>
  api.post('/elbow', { file_id: fileId, features, scaler, k_max: kMax });

/** Run K-Means */
export const runClustering = (fileId, k, features, scaler = 'standard') =>
  api.post('/cluster', { file_id: fileId, k, features, scaler });

/** Download segmented CSV */
export const getDownloadUrl = (fileId) =>
  `${api.defaults.baseURL}/download/${fileId}`;

export default api;
