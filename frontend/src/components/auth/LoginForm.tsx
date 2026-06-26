import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert, Chip, Divider } from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../../store/slices/apiSlice';
import { setCredentials } from '../../store/slices/authSlice';

export const LoginForm: React.FC = () => {
  const dispatch = useDispatch();
  const [loginMutation, { isLoading }] = useLoginMutation();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await loginMutation({ username, password }).unwrap();
      dispatch(setCredentials(res));
    } catch (err: any) {
      setError(err?.data?.error || 'Invalid authentication credentials or account locked.');
    }
  };

  const fillMock = (role: string) => {
    if (role === 'admin') {
      setUsername('admin'); setPassword('Password@123');
    } else if (role === 'operator') {
      setUsername('operator_john'); setPassword('Password@123');
    } else {
      setUsername('auditor_sarah'); setPassword('Password@123');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at 50% 30%, #1e293b 0%, #0b0f19 100%)', p: 2 }}>
      <Paper sx={{ p: 5, maxWidth: 460, width: '100%', borderRadius: 4, border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <Box sx={{ p: 2, background: 'linear-gradient(135deg, rgba(59,130,246,0.2) 0%, rgba(139,92,246,0.2) 100%)', borderRadius: 4, mb: 2, border: '1px solid rgba(59,130,246,0.3)' }}>
            <ShieldIcon sx={{ fontSize: 52, color: '#60a5fa' }} />
          </Box>
          <Typography variant="h4" fontWeight={800} sx={{ fontFamily: '"Outfit", sans-serif', background: 'linear-gradient(90deg, #60a5fa 0%, #c084fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AegisID Secure Portal
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, textAlign: 'center' }}>
            Aadhaar Forensic Ingestion & Neural Fraud Command
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Officer Username"
            variant="outlined"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            sx={{ mb: 2.5 }}
          />
          <TextField
            fullWidth
            type="password"
            label="Security Passphrase"
            variant="outlined"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3.5 }}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            disabled={isLoading}
            startIcon={<LockOutlinedIcon />}
            sx={{ py: 1.6, fontSize: '1.05rem', fontWeight: 700, borderRadius: 3, boxShadow: '0 10px 20px -5px rgba(59, 130, 246, 0.5)' }}
          >
            {isLoading ? 'Verifying Cryptographic Session...' : 'Authenticate Portal Access'}
          </Button>
        </form>

        <Divider sx={{ my: 3 }}>
          <Typography variant="caption" color="text.secondary">QUICK DEV TEST ROLES</Typography>
        </Divider>

        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Chip label="Admin" onClick={() => fillMock('admin')} color="primary" variant="outlined" clickable sx={{ fontWeight: 700 }} />
          <Chip label="Operator" onClick={() => fillMock('operator')} color="secondary" variant="outlined" clickable sx={{ fontWeight: 700 }} />
          <Chip label="Auditor" onClick={() => fillMock('auditor')} color="success" variant="outlined" clickable sx={{ fontWeight: 700 }} />
        </Box>
      </Paper>
    </Box>
  );
};
