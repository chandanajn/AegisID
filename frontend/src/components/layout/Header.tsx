import React from 'react';
import { AppBar, Toolbar, Typography, Box, IconButton, Avatar, Button, Chip } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ShieldIcon from '@mui/icons-material/Shield';
import LogoutIcon from '@mui/icons-material/Logout';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { logout } from '../../store/slices/authSlice';

export const Header: React.FC = () => {
  const dispatch = useDispatch();
  const authUser = useSelector((state: RootState) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: 1201, background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <ShieldIcon sx={{ color: '#3b82f6', fontSize: 32, mr: 1.5 }} />
          <Typography variant="h5" component="div" sx={{ fontFamily: '"Outfit", sans-serif', fontWeight: 800, background: 'linear-gradient(90deg, #60a5fa 0%, #a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AegisID
          </Typography>
          <Chip label="PRODUCTION v1.0" size="small" color="primary" sx={{ ml: 2, height: 22, fontSize: '0.68rem', fontWeight: 700 }} />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton color="inherit" sx={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2 }}>
            <NotificationsIcon />
          </IconButton>

          {authUser && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, background: 'rgba(255,255,255,0.04)', py: 0.6, px: 1.5, borderRadius: 3, border: '1px solid rgba(255,255,255,0.06)' }}>
              <Avatar sx={{ width: 34, height: 34, bgcolor: '#3b82f6', fontWeight: 700 }}>
                {authUser.username[0].toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="body2" fontWeight={700} lineHeight={1.2}>
                  {authUser.username}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600, color: '#60a5fa' }}>
                  {authUser.role}
                </Typography>
              </Box>
            </Box>
          )}

          <Button variant="outlined" color="error" size="small" startIcon={<LogoutIcon />} onClick={handleLogout} sx={{ borderRadius: 2 }}>
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};
