import React, { useState } from 'react';
import { Box, Paper, Typography, Grid, TextField, MenuItem, Button, Chip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import RefreshIcon from '@mui/icons-material/Refresh';
import { DataTable, Column } from '../common/DataTable';
import { useGetAadhaarSearchQuery } from '../../store/slices/apiSlice';
import { formatDate, getFraudColor } from '../../utils/formatters';

interface Props {
  onRecordSelect: (record: any) => void;
}

export const AadhaarSearch: React.FC<Props> = ({ onRecordSelect }) => {
  const [filters, setFilters] = useState({
    name: '',
    aadhaar_number: '',
    state: '',
    district: '',
    fraud_status: '',
  });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);

  const { data, isLoading, refetch } = useGetAadhaarSearchQuery({
    ...filters,
    page,
    per_page: perPage,
  });

  const handleFilterChange = (field: string, val: string) => {
    setFilters((f) => ({ ...f, [field]: val }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters({ name: '', aadhaar_number: '', state: '', district: '', fraud_status: '' });
    setPage(1);
  };

  const columns: Column[] = [
    { id: 'aadhaar_number', label: 'Masked Aadhaar Number', minWidth: 160, format: (val) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#60a5fa' }}>{val}</span> },
    { id: 'name', label: 'Enrolment Name', minWidth: 170 },
    { id: 'state', label: 'State / District', minWidth: 150, format: (_, r) => `${r.state || 'N/A'}, ${r.district || ''}` },
    {
      id: 'fraud_status', label: 'Determination Zone', minWidth: 150,
      format: (val) => <Chip label={val.replace('_', ' ').toUpperCase()} size="small" sx={{ bgcolor: getFraudColor(val), color: '#fff', fontWeight: 700 }} />
    },
    { id: 'fraud_score', label: 'Risk Score', minWidth: 100, align: 'center', format: (val) => `${Math.round(val || 0)}%` },
    { id: 'enrollment_date', label: 'Enrolment Timestamp', minWidth: 150, format: (val) => formatDate(val) },
    {
      id: 'action', label: 'Action', minWidth: 120, align: 'center',
      format: (_, r) => (
        <Button size="small" variant="contained" color="primary" onClick={() => onRecordSelect(r)}>
          Inspect Audit
        </Button>
      )
    }
  ];

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
          <SearchIcon sx={{ mr: 1 }} /> Multi-Dimensional Forensic Record Search
        </Typography>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth size="small" label="Enrolment Name (Partial)"
              value={filters.name} onChange={(e) => handleFilterChange('name', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth size="small" label="Aadhaar UID (Exact / Partial)"
              value={filters.aadhaar_number} onChange={(e) => handleFilterChange('aadhaar_number', e.target.value)}
              placeholder="1234 or XXXX"
            />
          </Grid>
          <Grid item xs={12} sm={4} md={2}>
            <TextField
              fullWidth size="small" label="State"
              value={filters.state} onChange={(e) => handleFilterChange('state', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select fullWidth size="small" label="Fraud Status"
              value={filters.fraud_status} onChange={(e) => handleFilterChange('fraud_status', e.target.value)}
            >
              <MenuItem value="">All Status Zones</MenuItem>
              <MenuItem value="clean">Clean</MenuItem>
              <MenuItem value="suspicious">Suspicious</MenuItem>
              <MenuItem value="fraudulent">Fraudulent</MenuItem>
              <MenuItem value="under_review">Under Review</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex', gap: 1 }}>
            <Button fullWidth variant="outlined" color="secondary" onClick={handleReset} startIcon={<RefreshIcon />}>
              Reset
            </Button>
            <Button fullWidth variant="contained" color="primary" onClick={() => refetch()}>
              Search
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Search Results Catalogue ({data?.total || 0} Records)
        </Typography>
        <Button variant="outlined" startIcon={<FileDownloadIcon />} sx={{ borderRadius: 2 }}>
          Export Results (CSV/PDF)
        </Button>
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
