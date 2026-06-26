import React, { useState } from 'react';
import { Box, Paper, Typography, Grid, TextField, Button, Chip } from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DownloadIcon from '@mui/icons-material/Download';
import { DataTable, Column } from '../common/DataTable';
import { useGetAuditTrailQuery } from '../../store/slices/apiSlice';
import { formatDate } from '../../utils/formatters';

export const AuditTrailViewer: React.FC = () => {
  const [actionFilter, setActionFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  const { data, refetch } = useGetAuditTrailQuery({
    action_type: actionFilter,
    date_from: dateFrom,
    date_to: dateTo,
    page,
    per_page: perPage,
  });

  const columns: Column[] = [
    { id: 'created_at', label: 'Timestamp', minWidth: 160, format: (val) => formatDate(val) },
    {
      id: 'action', label: 'Compliance Event', minWidth: 180,
      format: (val) => <Chip label={val} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
    },
    { id: 'resource_type', label: 'Resource Target', minWidth: 140 },
    { id: 'resource_id', label: 'Target UUID', minWidth: 160, format: (val) => <span style={{ fontFamily: 'monospace' }}>{val?.slice(0, 16)}...</span> },
    { id: 'ip_address', label: 'Origin IP', minWidth: 130 },
    { id: 'details', label: 'Forensic Metadata Payload', minWidth: 260, format: (val) => <code style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{JSON.stringify(val)}</code> }
  ];

  const handleExport = (fmt: string) => {
    window.open(`http://localhost:8000/api/v1/reports/fraud-summary?period=monthly`, '_blank');
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={800} gutterBottom sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
          <AssessmentIcon sx={{ mr: 1 }} /> Immutable Compliance Audit Trail
        </Typography>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth size="small" label="Filter by Action Type (e.g. UPLOAD)" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth size="small" type="date" label="Date From" InputLabelProps={{ shrink: true }} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth size="small" type="date" label="Date To" InputLabelProps={{ shrink: true }} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Button fullWidth variant="contained" color="primary" onClick={() => refetch()} sx={{ height: 40 }}>
              Query Logs
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Forensic Event Ledger ({data?.total || 0} Entries)
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" color="secondary" size="small" startIcon={<DownloadIcon />} onClick={() => handleExport('csv')}>
            Export Ledger (CSV)
          </Button>
          <Button variant="contained" color="secondary" size="small" startIcon={<DownloadIcon />} onClick={() => handleExport('pdf')}>
            Export Report (PDF)
          </Button>
        </Box>
      </Box>

      <DataTable
        columns={columns}
        rows={data?.results || []}
        page={page}
        rowsPerPage={perPage}
        totalRows={data?.total || 0}
        onPageChange={(p) => setPage(p)}
        onRowsPerPageChange={(pp) => setPerPage(pp)}
      />
    </Box>
  );
};
