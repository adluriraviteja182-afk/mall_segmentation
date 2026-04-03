/**
 * components/ParameterPanel.jsx
 * Controls: feature selection, scaler, K selection, run button.
 */
import React from 'react';
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem,
  FormGroup, FormControlLabel, Checkbox, Button, Slider,
  Divider, Alert, CircularProgress
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';

const ALL_FEATURES = ['Age', 'AnnualIncome', 'SpendingScore'];

export default function ParameterPanel({
  fileId,
  optimalK,
  onRunElbow,
  onRunCluster,
  loading,
}) {
  const [features, setFeatures] = React.useState(['AnnualIncome', 'SpendingScore']);
  const [scaler,   setScaler]   = React.useState('standard');
  const [k,        setK]        = React.useState(5);

  React.useEffect(() => {
    if (optimalK) setK(optimalK);
  }, [optimalK]);

  const toggleFeature = (feat) => {
    setFeatures(prev =>
      prev.includes(feat)
        ? prev.filter(f => f !== feat)
        : [...prev, feat]
    );
  };

  const handleElbow = () => onRunElbow(fileId, features, scaler);
  const handleCluster = () => onRunCluster(fileId, k, features, scaler);

  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
      <Typography variant="subtitle1" fontWeight={600} mb={2}>
        Configuration
      </Typography>

      {/* Feature Selection */}
      <Typography variant="body2" color="text.secondary" mb={0.5}>
        Features
      </Typography>
      <FormGroup row sx={{ mb: 2 }}>
        {ALL_FEATURES.map(f => (
          <FormControlLabel
            key={f}
            control={
              <Checkbox
                checked={features.includes(f)}
                onChange={() => toggleFeature(f)}
                size="small"
              />
            }
            label={<Typography variant="body2">{f}</Typography>}
          />
        ))}
      </FormGroup>

      {features.length < 2 && (
        <Alert severity="warning" sx={{ mb: 2 }} size="small">
          Select at least 2 features.
        </Alert>
      )}

      {/* Scaler */}
      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
        <InputLabel>Feature Scaling</InputLabel>
        <Select value={scaler} onChange={e => setScaler(e.target.value)} label="Feature Scaling">
          <MenuItem value="standard">StandardScaler (Z-score)</MenuItem>
          <MenuItem value="minmax">MinMaxScaler (0–1)</MenuItem>
        </Select>
      </FormControl>

      <Divider sx={{ my: 2 }} />

      {/* Elbow Method */}
      <Button
        fullWidth
        variant="outlined"
        startIcon={loading === 'elbow' ? <CircularProgress size={16} /> : <AutoFixHighIcon />}
        onClick={handleElbow}
        disabled={!!loading || features.length < 2 || !fileId}
        sx={{ mb: 2 }}
      >
        {loading === 'elbow' ? 'Computing…' : 'Run Elbow Method'}
      </Button>

      {/* K Slider */}
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Number of Clusters (K = {k})
        {optimalK && (
          <Typography component="span" variant="caption" color="warning.main" ml={1}>
            ★ Optimal: {optimalK}
          </Typography>
        )}
      </Typography>
      <Slider
        value={k}
        onChange={(_, v) => setK(v)}
        min={2} max={10} step={1}
        marks
        valueLabelDisplay="auto"
        sx={{ mb: 3 }}
      />

      {/* Run Clustering */}
      <Button
        fullWidth
        variant="contained"
        startIcon={loading === 'cluster' ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
        onClick={handleCluster}
        disabled={!!loading || features.length < 2 || !fileId}
        size="large"
      >
        {loading === 'cluster' ? 'Clustering…' : `Run K-Means (K=${k})`}
      </Button>
    </Box>
  );
}
