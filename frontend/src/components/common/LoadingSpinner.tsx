import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface Props {
  fullPage?: boolean;
  message?: string;
}

export const LoadingSpinner: React.FC<Props> = ({ fullPage = false, message = 'Loading...' }) => {
  if (fullPage) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: '#0b0f19',
        }}
      >
        <CircularProgress size={50} thickness={4} sx={{ color: '#3b82f6', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          {message}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
      <CircularProgress size={24} sx={{ color: '#3b82f6', mr: 1.5 }} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  );
};
