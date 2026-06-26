import React, { useState } from 'react';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import SecurityIcon from '@mui/icons-material/Security';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { Header } from './Header';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface Props {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const drawerWidth = 260;

export const DashboardLayout: React.FC<Props> = ({ children, activeTab, onTabChange }) => {
  const authUser = useSelector((state: RootState) => state.auth.user);

  const menuItems = [
    { id: 'dashboard', label: 'Fraud Analytics KPI', icon: <DashboardIcon /> },
    { id: 'aadhaar', label: 'Aadhaar Management', icon: <FingerprintIcon /> },
    { id: 'fraud', label: 'Verification Pipeline', icon: <SecurityIcon /> },
    { id: 'reports', label: 'Audit Trail Reports', icon: <AssessmentIcon /> },
  ];

  if (authUser?.role === 'admin') {
    menuItems.push({ id: 'admin', label: 'Admin Governance', icon: <AdminPanelSettingsIcon /> });
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: '#0b0f19' }}>
      <Header />
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(16px)',
            borderRight: '1px solid rgba(255,255,255,0.08)',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', mt: 3, px: 1.5 }}>
          <List>
            {menuItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <ListItem key={item.id} disablePadding sx={{ mb: 0.8 }}>
                  <ListItemButton
                    selected={active}
                    onClick={() => onTabChange(item.id)}
                    sx={{
                      borderRadius: 3,
                      py: 1.2,
                      background: active ? 'linear-gradient(90deg, rgba(59,130,246,0.2) 0%, rgba(59,130,246,0.05) 100%)' : 'transparent',
                      borderLeft: active ? '4px solid #3b82f6' : '4px solid transparent',
                      '&:hover': {
                        background: 'rgba(255,255,255,0.04)',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ color: active ? '#60a5fa' : '#94a3b8', minWidth: 42 }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontWeight: active ? 700 : 500,
                        color: active ? '#f1f5f9' : '#94a3b8',
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 4, width: `calc(100% - ${drawerWidth}px)` }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};
