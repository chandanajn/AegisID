import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, TextField, MenuItem, Alert, Grid, Divider } from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import { FileUpload } from '../common/FileUpload';
import { useUploadAadhaarMutation } from '../../store/slices/apiSlice';
import { Html5QrcodeScanner } from 'html5-qr-code';

interface Props {
  onUploadSuccess?: (data: any) => void;
}

export const AadhaarUpload: React.FC<Props> = ({ onUploadSuccess }) => {
  const [uploadMutation, { isLoading }] = useUploadAadhaarMutation();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [xmlFile, setXmlFile] = useState<File | null>(null);
  const [source, setSource] = useState('digital_download');
  const [notes, setNotes] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState<any>(null);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [scannedQrData, setScannedQrData] = useState('');

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;
    if (showQrScanner) {
      scanner = new Html5QrcodeScanner('reader', { fps: 10, qrbox: { width: 250, height: 250 } }, false);
      scanner.render(
        (decodedText) => {
          setScannedQrData(decodedText);
          setShowQrScanner(false);
          scanner?.clear();
        },
        () => {}
      );
    }
    return () => {
      scanner?.clear().catch(() => {});
    };
  }, [showQrScanner]);

  const handleUpload = async () => {
    if (!pdfFile) {
      setError('Please select an Aadhaar PDF file to upload.');
      return;
    }
    setError('');
    setProgress(20);

    const formData = new FormData();
    formData.append('aadhaar_pdf', pdfFile);
    if (xmlFile) {
      formData.append('aadhaar_xml', xmlFile);
    }
    formData.append('metadata', JSON.stringify({ source, operator_notes: notes, scanned_qr: scannedQrData }));

    // Simulate upload progress interval
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + 30, 90));
    }, 200);

    try {
      const res = await uploadMutation(formData).unwrap();
      clearInterval(interval);
      setProgress(100);
      setSuccessData(res);
      onUploadSuccess && onUploadSuccess(res);
    } catch (err: any) {
      clearInterval(interval);
      setProgress(0);
      setError(err?.data?.error || 'Failed to upload Aadhaar record.');
    }
  };

  return (
    <Paper sx={{ p: 4, maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ color: '#60a5fa' }}>
        Enrolment & Document Ingestion
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Upload digital Aadhaar PDF or physical scans. The 6-layer AI fraud engine executes automatically upon upload.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {successData && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Record ingested successfully! Masked UID: {successData.aadhaar_number}. Processing status: {successData.processing_status}.
        </Alert>
      )}

      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            1. Mandatory Aadhaar PDF File
          </Typography>
          <FileUpload
            onFileSelect={(f) => setPdfFile(f)}
            acceptedTypes=".pdf"
            maxSizeMB={10}
            isUploading={isLoading}
            progress={progress}
          />

          <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 3, mb: 1 }}>
            2. Supporting Offline XML (Optional)
          </Typography>
          <FileUpload
            onFileSelect={(f) => setXmlFile(f)}
            acceptedTypes=".xml"
            maxSizeMB={5}
            label="Upload Offline Paperless KYC XML"
          />
        </Grid>

        <Grid item xs={12} md={5}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
            Ingestion Metadata
          </Typography>

          <TextField
            select
            fullWidth
            label="Acquisition Source"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            sx={{ mb: 3 }}
          >
            <MenuItem value="digital_download">UIDAI Digital Download</MenuItem>
            <MenuItem value="physical_scan">Physical Card OCR Scan</MenuItem>
            <MenuItem value="api_fetch">External API Gateway Fetch</MenuItem>
          </TextField>

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Operator Notes / Context"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter enrollment center ID, verification reason..."
            sx={{ mb: 3 }}
          />

          <Divider sx={{ my: 2 }} />

          <Button
            fullWidth
            variant="outlined"
            startIcon={<QrCodeScannerIcon />}
            onClick={() => setShowQrScanner(true)}
            sx={{ mb: 2, borderColor: '#8b5cf6', color: '#a78bfa' }}
          >
            Scan Physical QR via Camera
          </Button>

          {showQrScanner && (
            <Box sx={{ mb: 2, p: 2, background: '#0b0f19', borderRadius: 2 }}>
              <div id="reader" style={{ width: '100%' }}></div>
              <Button size="small" onClick={() => setShowQrScanner(false)} sx={{ mt: 1 }}>
                Close Camera
              </Button>
            </Box>
          )}

          {scannedQrData && (
            <Alert severity="info" sx={{ mb: 2, wordBreak: 'break-all' }}>
              QR Captured: {scannedQrData.slice(0, 60)}...
            </Alert>
          )}

          <Button
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            disabled={isLoading || !pdfFile}
            onClick={handleUpload}
            sx={{ py: 1.5, fontSize: '1.05rem', fontWeight: 700 }}
          >
            {isLoading ? 'Running Ingestion Pipeline...' : 'Submit & Trigger Fraud Pipeline'}
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};
