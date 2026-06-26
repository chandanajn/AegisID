import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from './store';
import { LoginForm } from './components/auth/LoginForm';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { FraudDashboard } from './components/fraud/FraudDashboard';
import { AadhaarUpload } from './components/aadhaar/AadhaarUpload';
import { AadhaarSearch } from './components/aadhaar/AadhaarSearch';
import { AadhaarViewer } from './components/aadhaar/AadhaarViewer';
import { VerificationQueue } from './components/fraud/VerificationQueue';
import { FraudPatternManager } from './components/fraud/FraudPatternManager';
import { AuditTrailViewer } from './components/reports/AuditTrailViewer';
import { FraudSummaryReport } from './components/reports/FraudSummaryReport';
import { UserManagement } from './components/admin/UserManagement';
import { SystemHealthMonitor } from './components/admin/SystemHealthMonitor';
import { Box, Tabs, Tab } from '@mui/material';

export const App: React.FC = () => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [aadhaarSubTab, setAadhaarSubTab] = useState('search');
  const [fraudSubTab, setFraudSubTab] = useState('queue');
  const [reportSubTab, setReportSubTab] = useState('logs');
  const [adminSubTab, setAdminSubTab] = useState('health');
  const [selectedRecordForPreview, setSelectedRecordForPreview] = useState<any>(null);

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <FraudDashboard />;
      case 'aadhaar':
        return (
          <Box>
            <Tabs value={aadhaarSubTab} onChange={(_, v) => setAadhaarSubTab(v)} sx={{ mb: 4, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <Tab label="Search & Catalogue" value="search" sx={{ fontWeight: 700 }} />
              <Tab label="Ingest New Record" value="upload" sx={{ fontWeight: 700 }} />
              <Tab label="Forensic Viewer Preview" value="viewer" sx={{ fontWeight: 700 }} />
            </Tabs>
            {aadhaarSubTab === 'search' && (
              <AadhaarSearch
                onRecordSelect={(r) => {
                  setSelectedRecordForPreview(r);
                  setAadhaarSubTab('viewer');
                }}
              />
            )}
            {aadhaarSubTab === 'upload' && (
              <AadhaarUpload
                onUploadSuccess={(r) => {
                  setSelectedRecordForPreview(r);
                  setAadhaarSubTab('viewer');
                }}
              />
            )}
            {aadhaarSubTab === 'viewer' && <AadhaarViewer pdfUrl={selectedRecordForPreview?.photo_url} />}
          </Box>
        );
      case 'fraud':
        return (
          <Box>
            <Tabs value={fraudSubTab} onChange={(_, v) => setFraudSubTab(v)} sx={{ mb: 4, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <Tab label="Verification Queue" value="queue" sx={{ fontWeight: 700 }} />
              <Tab label="Neural Threat Signatures" value="patterns" sx={{ fontWeight: 700 }} />
            </Tabs>
            {fraudSubTab === 'queue' && <VerificationQueue />}
            {fraudSubTab === 'patterns' && <FraudPatternManager />}
          </Box>
        );
      case 'reports':
        return (
          <Box>
            <Tabs value={reportSubTab} onChange={(_, v) => setReportSubTab(v)} sx={{ mb: 4, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <Tab label="Immutable Audit Trail" value="logs" sx={{ fontWeight: 700 }} />
              <Tab label="UIDAI Dossier Export" value="summary" sx={{ fontWeight: 700 }} />
            </Tabs>
            {reportSubTab === 'logs' && <AuditTrailViewer />}
            {reportSubTab === 'summary' && <FraudSummaryReport />}
          </Box>
        );
      case 'admin':
        return (
          <Box>
            <Tabs value={adminSubTab} onChange={(_, v) => setAdminSubTab(v)} sx={{ mb: 4, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <Tab label="Hardware Telemetry Monitor" value="health" sx={{ fontWeight: 700 }} />
              <Tab label="RBAC Governance" value="users" sx={{ fontWeight: 700 }} />
            </Tabs>
            {adminSubTab === 'health' && <SystemHealthMonitor />}
            {adminSubTab === 'users' && <UserManagement />}
          </Box>
        );
      default:
        return <FraudDashboard />;
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={(t) => setActiveTab(t)}>
      {renderContent()}
    </DashboardLayout>
  );
};

export default App;
