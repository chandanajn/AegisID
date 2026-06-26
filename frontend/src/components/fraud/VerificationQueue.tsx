import React, { useState } from 'react';
import { Box, Paper, Typography, Button, Chip, Dialog, DialogTitle, DialogContent } from '@mui/material';
import ReplayIcon from '@mui/icons-material/Replay';
import SecurityIcon from '@mui/icons-material/Security';
import { DataTable, Column } from '../common/DataTable';
import { useGetAadhaarSearchQuery, useGetFraudStatusQuery } from '../../store/slices/apiSlice';
import { formatDate, getFraudColor } from '../../utils/formatters';
import { RiskScoreGauge } from './RiskScoreGauge';

export const VerificationQueue: React.FC = () => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [inspectVerId, setInspectVerId] = useState<string | null>(null);

  const { data, refetch } = useGetAadhaarSearchQuery({
    fraud_status: 'under_review',
    page,
    per_page: perPage,
  });

  const { data: statusDetails } = useGetFraudStatusQuery(inspectVerId || '', {
    skip: !inspectVerId,
  });

  const columns: Column[] = [
    { id: 'aadhaar_number', label: 'Masked UID', minWidth: 160, format: (val) => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#60a5fa' }}>{val}</span> },
    { id: 'name', label: 'Candidate Name', minWidth: 180 },
    { id: 'enrollment_number', label: 'Enrolment ID', minWidth: 160 },
    {
      id: 'fraud_status', label: 'Queue Status', minWidth: 140,
      format: (val) => <Chip label={val.replace('_', ' ').toUpperCase()} size="small" sx={{ bgcolor: getFraudColor(val), color: '#fff', fontWeight: 700 }} />
    },
    { id: 'enrollment_date', label: 'Ingested At', minWidth: 150, format: (val) => formatDate(val) },
    {
      id: 'action', label: 'Forensic Action', minWidth: 180, align: 'center',
      format: (_, r) => (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Button size="small" variant="outlined" color="secondary" onClick={() => setInspectVerId(r.id)}>
            Layer Audit
          </Button>
          <Button size="small" variant="contained" color="primary" startIcon={<ReplayIcon />}>
            Re-Verify
          </Button>
        </Box>
      )
    }
  ];

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" fontWeight={700} sx={{ color: '#60a5fa', display: 'flex', alignItems: 'center' }}>
              <SecurityIcon sx={{ mr: 1 }} /> 6-Layer Verification Pipeline Queue
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Records requiring manual operator review or asynchronous Celery re-computation.
            </Typography>
          </Box>
          <Button variant="outlined" color="primary" onClick={() => refetch()} startIcon={<ReplayIcon />}>
            Refresh Queue
          </Button>
        </Box>
      </Paper>

      <DataTable
        columns={columns}
        rows={data?.results || []}
        page={page}
        rowsPerPage={perPage}
        totalRows={data?.total || 0}
        onPageChange={(p) => setPage(p)}
        onRowsPerPageChange={(pp) => setPerPage(pp)}
      />

      <Dialog open={!!inspectVerId} onClose={() => setInspectVerId(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, background: '#1e293b', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          6-Layer Neural Telemetry Audit: {inspectVerId}
        </DialogTitle>
        <DialogContent sx={{ p: 4, background: '#0f172a' }}>
          {statusDetails ? (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', mb: 4 }}>
                <RiskScoreGauge score={statusDetails.overall_fraud_score} size={160} />
                <Box sx={{ maxWidth: 400 }}>
                  <Typography variant="h6" fontWeight={700} color="primary" gutterBottom>
                    AI System Determination
                  </Typography>
                  <Typography variant="body1" fontWeight={600} color="text.primary" sx={{ mb: 1 }}>
                    Status: <Chip label={statusDetails.fraud_determination.toUpperCase()} color={statusDetails.overall_fraud_score > 50 ? 'error' : 'success'} size="small" />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Recommendation: {statusDetails.recommendation}
                  </Typography>
                </Box>
              </Box>

              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2, color: '#60a5fa' }}>
                Layer Breakdown Telemetry ({statusDetails.checks_completed} Layers Executed)
              </Typography>

              {statusDetails.results.map((res: any, idx: number) => (
                <Paper key={idx} sx={{ p: 2, mb: 1.5, background: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                      {res.check_name} ({res.check_type.toUpperCase()})
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Details: {JSON.stringify(res.details)}
                    </Typography>
                  </Box>
                  <Chip
                    label={res.passed ? 'PASSED' : `FLAGGED (${Math.round(res.score)}%)`}
                    color={res.passed ? 'success' : 'error'}
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                </Paper>
              ))}
            </Box>
          ) : (
            <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>Loading layer telemetry...</Typography>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};
