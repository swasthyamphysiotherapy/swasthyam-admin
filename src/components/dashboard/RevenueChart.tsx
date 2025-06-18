'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';

export default function RevenueChart() {
  return (
    <Box 
      sx={{ 
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center',
        color: 'text.secondary'
      }}
    >
      <Typography variant="body1" color="text.secondary" align="center">
        Revenue Chart - Coming Soon
      </Typography>
      {/* This will be replaced with an actual chart component */}
      <Box 
        sx={{ 
          width: '100%', 
          height: '200px', 
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-evenly',
          mt: 3 
        }}
      >
        {[40, 65, 45, 80, 55, 70, 90].map((height, index) => (
          <Box 
            key={index} 
            sx={{ 
              height: `${height}%`, 
              width: '30px', 
              backgroundColor: 'primary.main',
              opacity: 0.7,
              borderRadius: '4px 4px 0 0',
              '&:hover': {
                opacity: 1,
                transform: 'scaleY(1.05)',
                transition: 'all 0.3s'
              }
            }} 
          />
        ))}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mt: 1 }}>
        <Typography variant="body2" color="text.secondary">Jan</Typography>
        <Typography variant="body2" color="text.secondary">Feb</Typography>
        <Typography variant="body2" color="text.secondary">Mar</Typography>
        <Typography variant="body2" color="text.secondary">Apr</Typography>
        <Typography variant="body2" color="text.secondary">May</Typography>
        <Typography variant="body2" color="text.secondary">Jun</Typography>
        <Typography variant="body2" color="text.secondary">Jul</Typography>
      </Box>
    </Box>
  );
}
