'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';

export default function PatientDistributionChart() {
  // Sample data representing age groups
  const ageGroups = [
    { name: '0-18', value: 15, color: '#76d2e3' },
    { name: '19-30', value: 25, color: '#125d60' },
    { name: '31-45', value: 30, color: '#19793a' },
    { name: '46-65', value: 20, color: '#f9c74f' },
    { name: '65+', value: 10, color: '#f8961e' },
  ];

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <Box sx={{ display: 'flex', height: '80%' }}>
        {/* Simple visual representation of pie chart */}
        <Box sx={{ 
          width: '150px', 
          height: '150px', 
          borderRadius: '50%', 
          position: 'relative',
          overflow: 'hidden',
          margin: '0 auto',
          mt: 2
        }}>
          {ageGroups.map((group, index) => {
            const startAngle = index === 0 ? 0 : 
              ageGroups.slice(0, index).reduce((sum, item) => sum + item.value, 0) / 100 * 360;
            const endAngle = startAngle + (group.value / 100 * 360);
            
            return (
              <Box 
                key={index}
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  backgroundColor: group.color,
                  transform: `rotate(${startAngle}deg)`,
                  transformOrigin: '50% 50%',
                  clipPath: `polygon(50% 50%, 50% 0, ${endAngle <= 90 ? 50 + 50 * Math.tan(endAngle * Math.PI / 180) : 100}% 0, 100% ${endAngle <= 180 ? 50 - 50 / Math.tan(endAngle * Math.PI / 180) : 100}%, ${endAngle <= 270 ? 50 - 50 * Math.tan(endAngle * Math.PI / 180) : 0}% 100%, 0 ${endAngle <= 360 ? 50 + 50 / Math.tan(endAngle * Math.PI / 180) : 0}%)`
                }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Legend */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 2 }}>
        {ageGroups.map((group, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Box sx={{ width: 12, height: 12, backgroundColor: group.color, mr: 0.5 }} />
            <Typography variant="caption">{group.name} ({group.value}%)</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
