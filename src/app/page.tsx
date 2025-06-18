'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CircularProgress, Box, Typography } from '@mui/material';
import { useAuth } from '@/firebase/auth';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();
  
  useEffect(() => {
    if (!loading) {
      // If user is logged in, redirect to dashboard, otherwise to login
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [router, user, loading]);
  
  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #a7e7f5, #d8f6fc)'
      }}
    >
      <CircularProgress size={40} sx={{ color: '#125d60', mb: 2 }} />
      <Typography 
        variant="body1" 
        sx={{ 
          color: '#125d60', 
          fontWeight: 500,
          letterSpacing: '0.5px'
        }}
      >
        Loading Swasthyam admin panel...
      </Typography>
    </Box>
  );
}
