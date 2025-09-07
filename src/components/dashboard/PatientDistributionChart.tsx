'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';

interface PatientDistributionProps {
  data: {
    labels: string[];
    data: number[];
  };
}

const colors = ['#76d2e3', '#125d60', '#19793a', '#f9c74f', '#f8961e'];

export default function PatientDistributionChart({ data }: PatientDistributionProps) {
  const total = data.data.reduce((sum, value) => sum + value, 0);
  
  // Handle empty data
  if (total === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Typography variant="body2" color="text.secondary">
          No patient data available
        </Typography>
      </Box>
    );
  }
  
  const ageGroups = data.labels.map((label, index) => ({
    name: label,
    value: data.data[index],
    percentage: Math.round((data.data[index] / total) * 100),
    color: colors[index % colors.length],
  }));

  // Filter out groups with 0 values for cleaner display
  const activeGroups = ageGroups.filter(group => group.value > 0);

  // Create conic-gradient background for pie chart
  const createGradient = () => {
    if (activeGroups.length === 0) return 'conic-gradient(#e0e0e0 0deg 360deg)';
    
    let gradientStops: string[] = [];
    let currentAngle = 0;
    
    activeGroups.forEach((group, index) => {
      const angle = (group.value / total) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      
      gradientStops.push(`${group.color} ${startAngle}deg ${endAngle}deg`);
      currentAngle = endAngle;
    });
    
    return `conic-gradient(${gradientStops.join(', ')})`;
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80%' }}>
        {/* Pie Chart using conic-gradient */}
        <Box sx={{ 
          width: '150px', 
          height: '150px', 
          borderRadius: '50%', 
          background: createGradient(),
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
        }}>
          {/* Center circle for donut effect */}
          <Box sx={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column'
          }}>
            <Typography variant="caption" color="text.secondary">
              Total
            </Typography>
            <Typography variant="h6" fontWeight="bold">
              {total}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Legend */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 2 }}>
        {activeGroups.map((group, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', mr: 2, mb: 0.5 }}>
            <Box sx={{ 
              width: 12, 
              height: 12, 
              backgroundColor: group.color, 
              borderRadius: '2px',
              mr: 0.5 
            }} />
            <Typography variant="caption">
              {group.name}: {group.value} ({group.percentage}%)
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
