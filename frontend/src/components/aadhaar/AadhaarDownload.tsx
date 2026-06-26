import React, { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Typography, MenuItem } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import LockIcon from '@mui/icons-material/Lock';

interface Props {
  recordId: string;
  aadhaarNumber: string;
}

export const AadhaarDownload: React.FC<Props> = ({ recordId, aadhaarNumber }) => {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [format, setFormat] = useState('pdf');

  const handleDownload = () => {
    const url = `http://localhost:8000/api/v1/aadhaar/download/${recordId}?password=${encodeURIComponent(password)}`;
    window.open(url, '_blank');
    setOpen(false);
  };

  return (
    <>
      <Button
        variant="contained"
        color="secondary"
        startIcon={<DownloadIcon />}
        onClick={() => setOpen(true)}
        sx={{ borderRadius: 2 }}
      >
        Download Secure Package
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { minWidth: 420, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LockIcon color="secondary" /> Export Encrypted Record
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Exporting record {aadhaarNumber}. All sensitive payloads are masked & encrypted with AES-256.
          </Typography>

          <TextField
            select
            fullWidth
            size="small"
            label="Export Format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            sx={{ mb: 3 }}
          >
            <MenuItem value="pdf">Cryptographic PDF Archive (.pdf)</MenuItem>
            <MenuItem value="xml">UIDAI Offline XML Package (.xml)</MenuItem>
          </TextField>

          <TextField
            fullWidth
            size="small"
            type="password"
            label="Archive Decryption Password (Optional)"
            placeholder="Leave blank for un-protected PDF"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDownload} variant="contained" color="secondary">Confirm Export</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
