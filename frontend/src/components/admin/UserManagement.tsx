import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, Chip, Select, MenuItem, Alert } from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { DataTable, Column } from '../common/DataTable';
import axios from 'axios';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get('http://localhost:8000/api/v1/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch {
      // Mock fallback
      setUsers([
        { id: '1', username: 'admin_user', email: 'admin@aegis.com', full_name: 'Chief Admin', role: 'admin', department: 'Executive', is_active: true },
        { id: '2', username: 'operator_john', email: 'john@aegis.com', full_name: 'John Doe', role: 'operator', department: 'Verification', is_active: false },
        { id: '3', username: 'auditor_sarah', email: 'sarah@aegis.com', full_name: 'Sarah Connor', role: 'auditor', department: 'Compliance', is_active: true }
      ]);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleApprove = async (id: string) => {
    setErr(''); setMsg('');
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(`http://localhost:8000/api/v1/admin/users/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg('User registration verified & activated.');
      fetchUsers();
    } catch (e: any) {
      setErr(e?.response?.data?.error || 'Failed to approve user.');
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    setErr(''); setMsg('');
    try {
      const token = localStorage.getItem('access_token');
      await axios.put(`http://localhost:8000/api/v1/admin/users/${id}/role`, { role: newRole }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg(`Role updated to ${newRole.toUpperCase()}.`);
      fetchUsers();
    } catch (e: any) {
      setErr(e?.response?.data?.error || 'Failed to update role.');
    }
  };

  const columns: Column[] = [
    { id: 'username', label: 'Handle', minWidth: 140, format: (val) => <span style={{ fontWeight: 700, color: '#60a5fa' }}>@{val}</span> },
    { id: 'full_name', label: 'Officer Name', minWidth: 160 },
    { id: 'email', label: 'Corporate Email', minWidth: 180 },
    { id: 'department', label: 'Department', minWidth: 130 },
    {
      id: 'role', label: 'RBAC Role Privilege', minWidth: 160,
      format: (val, r) => (
        <Select
          size="small"
          value={val}
          onChange={(e) => handleRoleChange(r.id, e.target.value)}
          sx={{ height: 30, fontSize: '0.8rem', fontWeight: 700 }}
        >
          <MenuItem value="admin">ADMIN</MenuItem>
          <MenuItem value="operator">OPERATOR</MenuItem>
          <MenuItem value="auditor">AUDITOR</MenuItem>
        </Select>
      )
    },
    {
      id: 'is_active', label: 'Status', minWidth: 130, align: 'center',
      format: (val) => <Chip label={val ? 'ACTIVE' : 'PENDING APPROVAL'} color={val ? 'success' : 'warning'} size="small" sx={{ fontWeight: 700 }} />
    },
    {
      id: 'actions', label: 'Governance Action', minWidth: 150, align: 'center',
      format: (_, r) => (
        !r.is_active ? (
          <Button size="small" variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={() => handleApprove(r.id)}>
            Approve
          </Button>
        ) : <span style={{ color: '#94a3b8' }}>Verified</span>
      )
    }
  ];

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={800} sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
          <AdminPanelSettingsIcon sx={{ mr: 1 }} /> Enterprise RBAC User Governance
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage system administrators, verification operators, and external compliance auditors.
        </Typography>
        {msg && <Alert severity="success" sx={{ mt: 2 }}>{msg}</Alert>}
        {err && <Alert severity="error" sx={{ mt: 2 }}>{err}</Alert>}
      </Paper>

      <DataTable
        columns={columns}
        rows={users}
        page={1}
        rowsPerPage={20}
        totalRows={users.length}
        onPageChange={() => {}}
      />
    </Box>
  );
};
