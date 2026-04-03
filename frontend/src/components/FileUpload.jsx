/**
 * components/FileUpload.jsx
 * Drag-and-drop CSV uploader using react-dropzone + MUI.
 */
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box, Typography, Button, LinearProgress,
  Alert, Paper, Chip
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { uploadDataset } from '../api/apiClient';

export default function FileUpload({ onUploadSuccess }) {
  const [progress, setProgress]   = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState('');
  const [uploaded, setUploaded]   = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setError('');
    setUploading(true);
    setProgress(0);

    try {
      const { data } = await uploadDataset(file, setProgress);
      setUploaded(data);
      onUploadSuccess(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
  });

  return (
    <Box>
      <Paper
        {...getRootProps()}
        elevation={0}
        sx={{
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          borderRadius: 3,
          p: 5,
          textAlign: 'center',
          cursor: 'pointer',
          bgcolor: isDragActive ? 'primary.50' : 'grey.50',
          transition: 'all 0.2s',
          '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.50' },
        }}
      >
        <input {...getInputProps()} />
        <UploadFileIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography variant="h6" gutterBottom>
          {isDragActive ? 'Drop the CSV file here' : 'Drag & drop Mall_Customers.csv'}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          or click to browse — CSV files only
        </Typography>
        <Button variant="outlined" size="small">Browse File</Button>
      </Paper>

      {uploading && (
        <Box mt={2}>
          <LinearProgress variant="determinate" value={progress} />
          <Typography variant="caption" color="text.secondary">
            Uploading… {progress}%
          </Typography>
        </Box>
      )}

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

      {uploaded && (
        <Alert
          severity="success"
          icon={<CheckCircleIcon />}
          sx={{ mt: 2 }}
          action={
            <Chip label={`ID: ${uploaded.file_id}`} size="small" color="success" />
          }
        >
          <strong>{uploaded.filename}</strong> uploaded successfully —{' '}
          {uploaded.summary?.rows} customers loaded.
        </Alert>
      )}
    </Box>
  );
}
