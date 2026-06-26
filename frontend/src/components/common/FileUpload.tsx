import React, { useState } from 'react';
import { Box, Typography, Button, LinearProgress, Paper } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface Props {
  onFileSelect: (file: File) => void;
  acceptedTypes?: string;
  maxSizeMB?: number;
  label?: string;
  isUploading?: boolean;
  progress?: number;
}

export const FileUpload: React.FC<Props> = ({
  onFileSelect,
  acceptedTypes = '.pdf',
  maxSizeMB = 10,
  label = 'Drag and drop file here, or click to browse',
  isUploading = false,
  progress = 0,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (file: File): boolean => {
    setError('');
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds maximum allowed ${maxSizeMB}MB.`);
      return false;
    }
    setSelectedFile(file);
    onFileSelect(file);
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateFile(e.target.files[0]);
    }
  };

  return (
    <Box>
      <Paper
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        sx={{
          p: 4,
          border: dragActive ? '2px dashed #3b82f6' : '2px dashed rgba(255, 255, 255, 0.15)',
          background: dragActive ? 'rgba(59, 130, 246, 0.05)' : 'rgba(17, 24, 39, 0.4)',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          '&:hover': {
            border: '2px dashed #60a5fa',
            background: 'rgba(59, 130, 246, 0.05)',
          },
        }}
        component="label"
      >
        <input type="file" hidden accept={acceptedTypes} onChange={handleChange} />
        <CloudUploadIcon sx={{ fontSize: 48, color: '#3b82f6', mb: 1 }} />
        <Typography variant="h6" fontWeight={600} sx={{ mb: 0.5 }}>
          {selectedFile ? selectedFile.name : label}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Supported formats: {acceptedTypes} (Max {maxSizeMB}MB)
        </Typography>
      </Paper>

      {error && (
        <Typography color="error" variant="body2" sx={{ mt: 1 }}>
          {error}
        </Typography>
      )}

      {isUploading && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', textAlign: 'right' }}>
            {progress}% Uploaded
          </Typography>
        </Box>
      )}
    </Box>
  );
};
