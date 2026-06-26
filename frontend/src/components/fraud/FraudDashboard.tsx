import React from 'react';
import { Grid, Paper, Typography, Box, Card, CardContent } from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import WarningIcon from '@mui/icons-material/Warning';
import GppBadIcon from '@mui/icons-material/GppBad';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { useGetFraudStatsQuery } from '../../store/slices/apiSlice';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const FraudDashboard: React.FC = () => {
  const { data: stats, isLoading } = useGetFraudStatsQuery();

  if (isLoading || !stats) {
    return <LoadingSpinner message="Aggregating AI Threat Intelligence metrics..." />;
  }

  const { fraud_stats, monthly_trend, state_wise_fraud } = stats;

  const kpiList = [
    { label: 'Clean Verified', value: fraud_stats.clean, color: '#10b981', icon: <ShieldIcon sx={{ fontSize: 36, color: '#10b981' }} /> },
    { label: 'Suspicious Flagged', value: fraud_stats.suspicious, color: '#f59e0b', icon: <WarningIcon sx={{ fontSize: 36, color: '#f59e0b' }} /> },
    { label: 'Confirmed Fraud', value: fraud_stats.fraudulent, color: '#ef4444', icon: <GppBadIcon sx={{ fontSize: 36, color: '#ef4444' }} /> },
    { label: 'Pending Review', value: fraud_stats.under_review, color: '#3b82f6', icon: <HourglassEmptyIcon sx={{ fontSize: 36, color: '#3b82f6' }} /> },
  ];

  const pieData = [
    { name: 'Clean', value: fraud_stats.clean, color: '#10b981' },
    { name: 'Suspicious', value: fraud_stats.suspicious, color: '#f59e0b' },
    { name: 'Fraudulent', value: fraud_stats.fraudulent, color: '#ef4444' },
    { name: 'Review', value: fraud_stats.under_review, color: '#3b82f6' },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ color: '#60a5fa' }}>
        AI Fraud Command & Threat Intelligence
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Live 6-layer neural verification telemetry, forensic manipulation velocity, and geographical anomaly vectors.
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpiList.map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card sx={{ position: 'relative', overflow: 'hidden', borderLeft: `6px solid ${kpi.color}` }}>
              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                <Box>
                  <Typography variant="body2" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase' }}>
                    {kpi.label}
                  </Typography>
                  <Typography variant="h3" fontWeight={800} sx={{ color: kpi.color, mt: 0.5 }}>
                    {kpi.value}
                  </Typography>
                </Box>
                <Box sx={{ p: 1.5, background: 'rgba(255,255,255,0.04)', borderRadius: 3 }}>
                  {kpi.icon}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: 420 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#60a5fa' }}>
              Monthly Verification vs AI Fraud Detection Trend
            </Typography>
            <ResponsiveContainer width="100%" height="88%">
              <LineChart data={monthly_trend} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Legend />
                <Line type="monotone" name="Total Verifications" dataKey="total_verifications" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" name="Fraud Flagged" dataKey="fraud_detected" stroke="#ef4444" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: 420, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#60a5fa' }}>
              Determination Zone Spectrum
            </Typography>
            <Box sx={{ flexGrow: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} innerRadius={65} paddingAngle={4}>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#60a5fa' }}>
              State-wise Fraud Anomaly Distribution
            </Typography>
            <ResponsiveContainer width="100%" height="88%">
              <BarChart data={state_wise_fraud} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="state" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Legend />
                <Bar name="Total Ingested" dataKey="total_count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar name="Fraud Flagged" dataKey="fraud_count" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
