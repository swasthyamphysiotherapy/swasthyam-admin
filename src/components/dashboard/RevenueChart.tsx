'use client';

import React from 'react';
import { Box, Typography, Stack } from '@mui/material';

interface RevenueChartProps {
  data: {
    labels: string[];
    data: number[];
  };
}

export default function RevenueChart({ data }: RevenueChartProps) {
  const max = Math.max(...data.data);

  return (
    <Stack spacing={2}>
      <Box 
        sx={{ 
          width: '100%', 
          height: '200px', 
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          position: 'relative' 
        }}
      >
        {data.data.map((value, index) => (
          <Box key={index}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block', textAlign: 'center' }}>
              {data.labels[index]}
            </Typography>
            <Box 
              sx={{ 
                height: `${(value / max) * 100}%`, 
                width: '30px', 
                backgroundColor: 'primary.main',
                opacity: 0.7,
                borderRadius: '4px 4px 0 0',
                position: 'relative',
                '&:hover': {
                  opacity: 1,
                  transform: 'scaleY(1.02)',
                  transition: 'all 0.3s ease',
                  '&::after': {
                    content: `"₹${value.toLocaleString()}"`,
                    position: 'absolute',
                    top: '-24px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                    zIndex: 1
                  }
                }
              }} 
            />
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1 }}>
        {data.labels.map((label, index) => (
          <Typography key={index} variant="caption" color="text.secondary" sx={{ flex: 1, textAlign: 'center' }}>
            {label}
          </Typography>
        ))}
      </Box>
    </Stack>
  );
}
