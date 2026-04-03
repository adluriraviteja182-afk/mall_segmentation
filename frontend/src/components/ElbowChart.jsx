/**
 * components/ElbowChart.jsx
 * Renders WCSS vs K elbow curve using Chart.js.
 */
import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Box, Typography, Chip } from '@mui/material';

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
);

export default function ElbowChart({ elbowData, optimalK }) {
  if (!elbowData?.length) return null;

  const labels  = elbowData.map(e => `K=${e.k}`);
  const wcss    = elbowData.map(e => e.wcss);
  const silhouette = elbowData.map(e => e.silhouette ?? 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'WCSS (Inertia)',
        data: wcss,
        borderColor: '#378ADD',
        backgroundColor: 'rgba(55,138,221,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: elbowData.map(e => e.k === optimalK ? 8 : 5),
        pointBackgroundColor: elbowData.map(e =>
          e.k === optimalK ? '#D85A30' : '#378ADD'),
        yAxisID: 'y',
      },
      {
        label: 'Silhouette Score',
        data: silhouette,
        borderColor: '#1D9E75',
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4,
        borderDash: [5, 3],
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        callbacks: {
          afterBody: (items) => {
            const k = elbowData[items[0].dataIndex]?.k;
            return k === optimalK ? ['★ Optimal K'] : [];
          },
        },
      },
    },
    scales: {
      y:  { type: 'linear', position: 'left',  title: { display: true, text: 'WCSS' } },
      y1: { type: 'linear', position: 'right', title: { display: true, text: 'Silhouette' },
            grid: { drawOnChartArea: false } },
    },
  };

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Typography variant="subtitle1" fontWeight={500}>
          Elbow Method
        </Typography>
        {optimalK && (
          <Chip
            label={`Optimal K = ${optimalK}`}
            size="small"
            color="warning"
          />
        )}
      </Box>
      <Line data={data} options={options} />
    </Box>
  );
}
