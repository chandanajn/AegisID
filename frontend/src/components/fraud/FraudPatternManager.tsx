import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, TextField, MenuItem, Grid, Chip, Alert } from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RuleIcon from '@mui/icons-material/Rule';
import axios from 'axios';

export const FraudPatternManager: React.FC = () => {
  const [patterns, setPatterns] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [severity, setSeverity] = useState('critical');
  const [field, setField] = useState('pincode_24h_count');
  const [operator, setOperator] = useState('gt');
  const [val, setVal] = useState('50');
  const [weight, setWeight] = useState('30.0');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const fetchPatterns = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get('http://localhost:8000/api/v1/fraud/patterns', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatterns(res.data);
    } catch {
      // Mock fallback
      setPatterns([
        { id: '1', pattern_name: 'Geographic Velocity Anomaly', severity: 'critical', detection_rules: { threshold: 60 } },
        { id: '2', pattern_name: 'ELA Tampering Manipulation', severity: 'high', detection_rules: { threshold: 70 } }
      ]);
    }
  };

  useEffect(() => {
    fetchPatterns();
  }, []);

  const handleCreate = async () => {
    if (!name) return;
    setErr(''); setMsg('');
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        pattern_name: name,
        pattern_description: desc,
        severity,
        detection_rules: {
          rules: [{ field, operator, value: isNaN(Number(val)) ? val : Number(val), weight: Number(weight) }],
          threshold: 60.0
        }
      };
      await axios.post('http://localhost:8000/api/v1/fraud/patterns', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg('Threat pattern registered into active neural detection rules!');
      setName(''); setDesc('');
      fetchPatterns();
    } catch (e: any) {
      setErr(e?.response?.data?.error || 'Failed to create fraud pattern (requires Admin permission).');
    }
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'critical': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'medium': return '#3b82f6';
      default: return '#10b981';
    }
  };

  return (
    <Grid container spacing={4}>
      <Grid item xs={12} md={5}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h6" fontWeight={800} gutterBottom sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
            <AddCircleIcon sx={{ mr: 1 }} /> Define AI Threat Detection Rule
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Define heuristic anomaly parameters evaluated during layer-6 algorithmic weighting.
          </Typography>

          {msg && <Alert severity="success" sx={{ mb: 2 }}>{msg}</Alert>}
          {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

          <TextField fullWidth size="small" label="Pattern Signature Name" value={name} onChange={(e) => setName(e.target.value)} sx={{ mb: 2 }} />
          <TextField fullWidth size="small" multiline rows={2} label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} sx={{ mb: 2 }} />
          <TextField select fullWidth size="small" label="Severity Level" value={severity} onChange={(e) => setSeverity(e.target.value)} sx={{ mb: 3 }}>
            <MenuItem value="low">Low Risk</MenuItem>
            <MenuItem value="medium">Medium Risk</MenuItem>
            <MenuItem value="high">High Risk</MenuItem>
            <MenuItem value="critical">Critical Anomaly</MenuItem>
          </TextField>

          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, color: '#94a3b8' }}>
            Heuristic Predicate Rule
          </Typography>
          <Grid container spacing={1.5} sx={{ mb: 3 }}>
            <Grid item xs={6}>
              <TextField fullWidth size="small" label="Telemetry Field" value={field} onChange={(e) => setField(e.target.value)} />
            </Grid>
            <Grid item xs={6}>
              <TextField select fullWidth size="small" label="Operator" value={operator} onChange={(e) => setOperator(e.target.value)}>
                <MenuItem value="gt">Greater Than (&gt;)</MenuItem>
                <MenuItem value="lt">Less Than (&lt;)</MenuItem>
                <MenuItem value="equals">Equals (==)</MenuItem>
                <MenuItem value="contains">Contains Substring</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth size="small" label="Trigger Value" value={val} onChange={(e) => setVal(e.target.value)} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth size="small" label="Layer Weight (%)" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </Grid>
          </Grid>

          <Button fullWidth variant="contained" color="secondary" size="large" onClick={handleCreate} sx={{ fontWeight: 700 }}>
            Commit Rule to Fraud Engine
          </Button>
        </Paper>
      </Grid>

      <Grid item xs={12} md={7}>
        <Paper sx={{ p: 4, minHeight: 480 }}>
          <Typography variant="h6" fontWeight={800} gutterBottom sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
            <RuleIcon sx={{ mr: 1 }} /> Active Neural Threat Library ({patterns.length} Rules)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Real-time signatures applied to incoming document processing streams.
          </Typography>

          {patterns.map((p, idx) => (
            <Paper key={p.id || idx} sx={{ p: 2.5, mb: 2, background: '#1e293b', borderLeft: `5px solid ${getSeverityColor(p.severity)}` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle1" fontWeight={800}>
                  {p.pattern_name}
                </Typography>
                <Chip label={p.severity.toUpperCase()} size="small" sx={{ bgcolor: getSeverityColor(p.severity), color: '#fff', fontWeight: 700 }} />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                {p.pattern_description || 'Active automated threat signature verification.'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={`Threshold: ${p.detection_rules?.threshold || 60}%`} size="small" variant="outlined" sx={{ color: '#94a3b8', fontSize: '0.72rem' }} />
                <Chip label="STATUS: ACTIVE ENFORCEMENT" size="small" color="primary" sx={{ height: 22, fontSize: '0.68rem', fontWeight: 700 }} />
              </Box>
            </Paper>
          ))}
        </Paper>
      </Grid>
    </Grid>
  );
};
