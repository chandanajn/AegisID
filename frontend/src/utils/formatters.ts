export const maskAadhaar = (val?: string): string => {
  if (!val) return 'XXXX-XXXX-XXXX';
  const clean = val.replace(/\D/g, '');
  if (clean.length >= 4) {
    return `XXXX-XXXX-${clean.slice(-4)}`;
  }
  return 'XXXX-XXXX-XXXX';
};

export const formatDate = (dateStr?: string): string => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const formatScore = (score?: number): string => {
  if (score === undefined || score === null) return '0%';
  return `${Math.round(score)}%`;
};

export const getFraudColor = (status?: string): string => {
  switch (status) {
    case 'clean':
      return '#10b981'; // Green
    case 'suspicious':
      return '#f59e0b'; // Amber
    case 'fraudulent':
      return '#ef4444'; // Red
    case 'under_review':
    default:
      return '#3b82f6'; // Blue
  }
};
