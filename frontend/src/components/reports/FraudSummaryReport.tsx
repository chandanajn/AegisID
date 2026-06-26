import React, { useState } from 'react';
import { Paper, Typography, Grid, TextField, MenuItem, Button, Box } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import SummarizeIcon from '@mui/icons-material/Summarize';

export const FraudSummaryReport: React.FC = () => {
  const [period, setPeriod] = useState('monthly');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  const handleExport = () => {
    window.open(`http://localhost:8000/api/v1/reports/fraud-summary?period=${period}`, '_blank');
  };

  return (
    <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" fontWeight={800} gutterBottom sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
        <SummarizeIcon sx={{ mr: 1, fontSize: 32 }} /> Regulatory Compliance Fraud Summary Export
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Generate official signed UIDAI audit dossiers for legal compliance and threat intelligence archival.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={4}>
          <TextField select fullWidth size="small" label="Aggregation Horizon" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <MenuItem value="daily">Daily Velocity (24h)</MenuItem>
            <MenuItem value="weekly">Weekly Aggregation (7d)</MenuItem>
            <MenuItem value="monthly">Monthly Threat Diffs (30d)</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField fullWidth size="small" type="date" label="Horizon Start" InputLabelProps={{ shrink: true }} value={start} onChange={(e) => setStart(e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField fullWidth size="small" type="date" label="Horizon End" InputLabelProps={{ shrink: true }} value={end} onChange={(e) => setEnd(e.target.value)} />
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
        <Button fullWidth variant="contained" color="secondary" size="large" startIcon={<DownloadIcon />} onClick={handleExport} sx={{ fontWeight: 700 }}>
          Download Compliance Archive (CSV / PDF)
        </Button>
      </Box>
    </Paper>
  );
};
