/**
 * pages/HomePage.jsx
 * Main application page — orchestrates the full ML pipeline.
 */
import React, { useState } from 'react';
import {
  Container, Grid, Box, Typography, Paper, Stepper, Step,
  StepLabel, Button, Divider, Alert, Snackbar, Tab, Tabs,
  Chip, Stack
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import ImageIcon    from '@mui/icons-material/Image';

import FileUpload          from '../components/FileUpload';
import ParameterPanel      from '../components/ParameterPanel';
import ElbowChart          from '../components/ElbowChart';
import ClusterScatter      from '../components/ClusterScatter';
import ClusterSummaryTable from '../components/ClusterSummaryTable';
import { computeElbow, runClustering, getDownloadUrl } from '../api/apiClient';

const STEPS = ['Upload Dataset', 'Configure & Elbow', 'Run Clustering', 'Results'];

export default function HomePage() {
  const [activeStep,     setActiveStep]     = useState(0);
  const [fileData,       setFileData]       = useState(null);
  const [elbowData,      setElbowData]      = useState(null);
  const [optimalK,       setOptimalK]       = useState(null);
  const [clusterResult,  setClusterResult]  = useState(null);
  const [loading,        setLoading]        = useState(null);
  const [error,          setError]          = useState('');
  const [tab,            setTab]            = useState(0);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleUploadSuccess = (data) => {
    setFileData(data);
    setActiveStep(1);
  };

  const handleRunElbow = async (fileId, features, scaler) => {
    setLoading('elbow');
    setError('');
    try {
      const { data } = await computeElbow(fileId, features, scaler);
      setElbowData(data.elbow_data);
      setOptimalK(data.optimal_k);
      setActiveStep(2);
    } catch (e) {
      setError(e.response?.data?.error || 'Elbow computation failed');
    } finally {
      setLoading(null);
    }
  };

  const handleRunCluster = async (fileId, k, features, scaler) => {
    setLoading('cluster');
    setError('');
    try {
      const { data } = await runClustering(fileId, k, features, scaler);
      setClusterResult(data);
      setActiveStep(3);
    } catch (e) {
      setError(e.response?.data?.error || 'Clustering failed');
    } finally {
      setLoading(null);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh', pb: 6 }}>

      {/* Header */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 3, mb: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" fontWeight={700}>
            Mall Customer Segmentation
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.85, mt: 0.5 }}>
            K-Means Clustering · Flask + React · ML Pipeline
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg">

        {/* Stepper */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STEPS.map(label => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        <Grid container spacing={3}>

          {/* LEFT COLUMN */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>

              {/* Upload */}
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" fontWeight={600} mb={2}>
                  1 · Upload Dataset
                </Typography>
                <FileUpload onUploadSuccess={handleUploadSuccess} />

                {fileData && (
                  <Box mt={2}>
                    <Divider sx={{ mb: 1.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      <strong>File ID:</strong> {fileData.file_id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Rows:</strong> {fileData.summary?.rows} &nbsp;
                      <strong>Cols:</strong> {fileData.summary?.columns}
                    </Typography>
                  </Box>
                )}
              </Paper>

              {/* Parameters */}
              {fileData && (
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
                  <Typography variant="h6" fontWeight={600} mb={2}>
                    2 · Configure
                  </Typography>
                  <ParameterPanel
                    fileId={fileData.file_id}
                    optimalK={optimalK}
                    onRunElbow={handleRunElbow}
                    onRunCluster={handleRunCluster}
                    loading={loading}
                  />
                </Paper>
              )}

            </Stack>
          </Grid>

          {/* RIGHT COLUMN */}
          <Grid item xs={12} md={8}>
            <Stack spacing={3}>

              {/* Elbow Chart */}
              {elbowData && (
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
                  <ElbowChart elbowData={elbowData} optimalK={optimalK} />
                </Paper>
              )}

              {/* Cluster Results */}
              {clusterResult && (
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" fontWeight={600}>
                      3 · Results — K = {clusterResult.k}
                    </Typography>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<DownloadIcon />}
                      href={getDownloadUrl(fileData.file_id)}
                      download
                    >
                      Download CSV
                    </Button>
                  </Box>

                  {/* Tabs: Table / Scatter / Images */}
                  <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                    <Tab label="Summary Table" />
                    <Tab label="Scatter Plot" />
                    <Tab label="Images" />
                  </Tabs>

                  {tab === 0 && (
                    <ClusterSummaryTable
                      summary={clusterResult.cluster_summary}
                      metrics={clusterResult.metrics}
                    />
                  )}

                  {tab === 1 && (
                    <ClusterScatter clusterResult={clusterResult} />
                  )}

                  {tab === 2 && (
                    <Box>
                      <Stack spacing={2}>
                        {clusterResult.scatter_2d_url && (
                          <Box>
                            <Typography variant="body2" color="text.secondary" mb={1}>
                              <ImageIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                              2D Scatter — Income vs Spending Score
                            </Typography>
                            <Box
                              component="img"
                              src={`http://localhost:5000${clusterResult.scatter_2d_url}`}
                              alt="2D Scatter"
                              sx={{ width: '100%', borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}
                            />
                          </Box>
                        )}
                        {clusterResult.scatter_3d_url && (
                          <Box>
                            <Typography variant="body2" color="text.secondary" mb={1}>
                              <ImageIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                              3D Scatter — Age × Income × Score
                            </Typography>
                            <Box
                              component="img"
                              src={`http://localhost:5000${clusterResult.scatter_3d_url}`}
                              alt="3D Scatter"
                              sx={{ width: '100%', borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}
                            />
                          </Box>
                        )}
                      </Stack>
                    </Box>
                  )}
                </Paper>
              )}

            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={5000}
        onClose={() => setError('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setError('')}>{error}</Alert>
      </Snackbar>

    </Box>
  );
}
