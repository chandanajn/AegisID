import React from 'react';
import { Box, Typography } from '@mui/material';

interface Props {
  score: number; // 0-100
  size?: number;
  title?: string;
}

export const RiskScoreGauge: React.FC<Props> = ({ score, size = 180, title = 'Overall Fraud Risk' }) => {
  const radius = (size - 30) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = '#10b981'; // Clean green
  let zoneText = 'Clean';
  if (score > 80) {
    color = '#ef4444'; // Fraudulent red
    zoneText = 'Fraudulent';
  } else if (score > 50) {
    color = '#f59e0b'; // Suspicious yellow
    zoneText = 'Suspicious';
  } else if (score > 30) {
    color = '#3b82f6'; // Review blue
    zoneText = 'Under Review';
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2 }}>
      <Box sx={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={14}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={14}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <Box sx={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={800} sx={{ color, lineHeight: 1 }}>
            {Math.round(score)}
          </Typography>
          <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', mt: 0.5 }}>
            {zoneText}
          </Typography>
        </Box>
      </Box>
      <Typography variant="subtitle2" fontWeight={600} color="text.secondary" sx={{ mt: 1 }}>
        {title}
      </Typography>
    </Box>
  );
};
