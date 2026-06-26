import React, { useState } from 'react';
import { Box, Paper, Typography, Button, IconButton, TextField, CircularProgress, Alert } from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import LockIcon from '@mui/icons-material/Lock';
import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

interface Props {
  pdfUrl?: string;
  pdfBytes?: Uint8Array | null;
}

export const AadhaarViewer: React.FC<Props> = ({ pdfUrl, pdfBytes }) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.2);
  const [password, setPassword] = useState<string>('');
  const [needsPassword, setNeedsPassword] = useState<boolean>(false);
  const [submittedPwd, setSubmittedPwd] = useState<string>('');
  const [error, setError] = useState<string>('');

  const onDocumentLoadSuccess = ({ numPages: nextNumPages }: { numPages: number }) => {
    setNumPages(nextNumPages);
    setNeedsPassword(false);
    setError('');
  };

  const onDocumentLoadError = (err: any) => {
    if (err?.name === 'PasswordException' || err?.message?.includes('password')) {
      setNeedsPassword(true);
      setError('This document is password protected.');
    } else {
      setError('Failed to load document preview.');
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedPwd(password);
  };

  const fileSource = pdfBytes ? { data: pdfBytes, password: submittedPwd } : { url: pdfUrl, password: submittedPwd };

  return (
    <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 600 }}>
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, pb: 2, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Typography variant="h6" fontWeight={700} sx={{ color: '#60a5fa' }}>
          Secure PDF Viewer & Forensic Inspector
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton disabled={pageNumber <= 1} onClick={() => setPageNumber((p) => p - 1)}>
            <ChevronLeftIcon />
          </IconButton>
          <Typography variant="body2" fontWeight={600}>
            Page {pageNumber} of {numPages || 1}
          </Typography>
          <IconButton disabled={pageNumber >= numPages} onClick={() => setPageNumber((p) => p + 1)}>
            <ChevronRightIcon />
          </IconButton>

          <IconButton onClick={() => setScale((s) => Math.max(s - 0.2, 0.6))}>
            <ZoomOutIcon />
          </IconButton>
          <Typography variant="body2">{Math.round(scale * 100)}%</Typography>
          <IconButton onClick={() => setScale((s) => Math.min(s + 0.2, 2.5))}>
            <ZoomInIcon />
          </IconButton>
        </Box>
      </Box>

      {needsPassword && (
        <Paper sx={{ p: 4, maxWidth: 400, mt: 8, textAlign: 'center', background: '#1e293b' }}>
          <LockIcon sx={{ fontSize: 48, color: '#f59e0b', mb: 1 }} />
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Password Protected Document
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter document decryption key (e.g. first 4 letters of name in CAPITAL + year of birth YYYY).
          </Typography>
          <form onSubmit={handlePasswordSubmit}>
            <TextField
              fullWidth
              type="password"
              label="PDF Decryption Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Button fullWidth type="submit" variant="contained" color="warning">
              Decrypt Document
            </Button>
          </form>
        </Paper>
      )}

      {error && !needsPassword && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

      {!needsPassword && (pdfUrl || pdfBytes) ? (
        <Box sx={{ overflow: 'auto', maxHeight: 750, border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, background: '#0f172a', p: 2 }}>
          <Document
            file={fileSource}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={<CircularProgress sx={{ m: 8 }} />}
          >
            <Page pageNumber={pageNumber} scale={scale} renderTextLayer={false} renderAnnotationLayer={false} />
          </Document>
        </Box>
      ) : (
        !needsPassword && <Typography color="text.secondary" sx={{ mt: 8 }}>Select a document to preview</Typography>
      )}
    </Paper>
  );
};
