/**
 * components/ClusterSummaryTable.jsx
 * MUI table showing per-cluster stats + segment label.
 */
import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Typography, Box
} from '@mui/material';

const COLORS = ['#378ADD','#D85A30','#1D9E75','#D4537E','#BA7517','#534AB7','#639922'];

function segmentLabel(avgIncome, avgScore) {
  if (avgIncome < 40 && avgScore < 40) return { label: 'Careful Spenders',     color: 'default'  };
  if (avgIncome < 40 && avgScore >= 60) return { label: 'Impulsive Spenders',   color: 'warning'  };
  if (avgIncome >= 60 && avgScore >= 60) return { label: 'Target Customers ★',  color: 'success'  };
  if (avgIncome >= 60 && avgScore < 40) return { label: 'Conservative Savers',  color: 'info'     };
  return                                       { label: 'Average Customers',    color: 'default'  };
}

export default function ClusterSummaryTable({ summary, metrics }) {
  if (!summary?.length) return null;

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={500} mb={1}>
        Cluster Summary
      </Typography>

      {metrics && (
        <Box display="flex" gap={2} mb={2} flexWrap="wrap">
          <Chip label={`Inertia: ${metrics.inertia?.toLocaleString()}`} size="small" />
          {metrics.silhouette != null && (
            <Chip label={`Silhouette: ${metrics.silhouette}`} size="small" color="success" />
          )}
          {metrics.davies_bouldin != null && (
            <Chip label={`Davies-Bouldin: ${metrics.davies_bouldin}`} size="small" color="info" />
          )}
          <Chip label={`Converged in ${metrics.n_iter} iter`} size="small" />
        </Box>
      )}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell><strong>Cluster</strong></TableCell>
              <TableCell align="right"><strong>Size</strong></TableCell>
              <TableCell align="right"><strong>%</strong></TableCell>
              <TableCell align="right"><strong>Avg Age</strong></TableCell>
              <TableCell align="right"><strong>Avg Income (k$)</strong></TableCell>
              <TableCell align="right"><strong>Avg Score</strong></TableCell>
              <TableCell><strong>Segment</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {summary.map((row) => {
              const seg = segmentLabel(row.avg_AnnualIncome, row.avg_SpendingScore);
              return (
                <TableRow key={row.cluster} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Box
                        sx={{ width: 10, height: 10, borderRadius: '50%',
                              bgcolor: COLORS[(row.cluster - 1) % COLORS.length] }}
                      />
                      Cluster {row.cluster}
                    </Box>
                  </TableCell>
                  <TableCell align="right">{row.size}</TableCell>
                  <TableCell align="right">{row.pct}%</TableCell>
                  <TableCell align="right">{row.avg_Age ?? '—'}</TableCell>
                  <TableCell align="right">{row.avg_AnnualIncome ?? '—'}</TableCell>
                  <TableCell align="right">{row.avg_SpendingScore ?? '—'}</TableCell>
                  <TableCell>
                    <Chip label={seg.label} size="small" color={seg.color} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
