/**
 * components/ClusterScatter.jsx
 * 2D scatter plot of clusters using Chart.js bubble chart.
 */
import React from 'react';
import { Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS, LinearScale, PointElement,
  Tooltip, Legend, Title
} from 'chart.js';
import { Box, Typography } from '@mui/material';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend, Title);

const COLORS = [
  'rgba(55,138,221,0.7)',   'rgba(216,90,48,0.7)',
  'rgba(29,158,117,0.7)',   'rgba(212,83,126,0.7)',
  'rgba(186,117,23,0.7)',   'rgba(83,74,183,0.7)',
  'rgba(99,153,34,0.7)',
];
const BORDERS = [
  '#378ADD','#D85A30','#1D9E75','#D4537E',
  '#BA7517','#534AB7','#639922',
];

export default function ClusterScatter({ clusterResult, xKey = 'AnnualIncome', yKey = 'SpendingScore' }) {
  if (!clusterResult?.data_preview) return null;

  const { data_preview, k } = clusterResult;

  // Group points by cluster
  const datasets = Array.from({ length: k }, (_, ci) => {
    const pts = data_preview.filter(row => row.Cluster === ci + 1);
    return {
      label: `Cluster ${ci + 1}`,
      data: pts.map(row => ({ x: row[xKey] ?? row.AnnualIncome, y: row[yKey] ?? row.SpendingScore })),
      backgroundColor: COLORS[ci % COLORS.length],
      borderColor: BORDERS[ci % BORDERS.length],
      borderWidth: 1,
      pointRadius: 6,
    };
  });

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'right' },
      title:  { display: true, text: `${xKey} vs ${yKey}`, font: { size: 14 } },
    },
    scales: {
      x: { title: { display: true, text: xKey } },
      y: { title: { display: true, text: yKey } },
    },
  };

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={500} mb={1}>
        Cluster Scatter Plot
      </Typography>
      <Scatter data={{ datasets }} options={options} />
    </Box>
  );
}
