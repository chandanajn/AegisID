import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

interface Props {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmColor?: 'error' | 'primary' | 'warning';
}

export const ConfirmationDialog: React.FC<Props> = ({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  confirmColor = 'error',
}) => {
  return (
    <Dialog open={open} onClose={onCancel} PaperProps={{ sx: { minWidth: 400, p: 1 } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button onClick={onConfirm} variant="contained" color={confirmColor}>
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
};
