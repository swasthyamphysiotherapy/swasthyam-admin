'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase/auth';
import { CircularProgress, Box, Typography, Fade } from '@mui/material';

export function withAuth(Component: React.ComponentType) {
  return function ProtectedRoute(props: any) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
      // If not loading and no user, redirect to login
      if (!loading && !user) {
        setIsRedirecting(true);
        // Small timeout to allow for state update before redirect
        const redirectTimer = setTimeout(() => {
          router.replace('/login');
        }, 100);
        
        return () => clearTimeout(redirectTimer);
      }
    }, [loading, user, router]);

    if (loading || isRedirecting) {
      return (
        <Fade in={true} timeout={600}>
          <Box 
            sx={{ 
              display: 'flex', 
              flexDirection: 'column',
              justifyContent: 'center', 
              alignItems: 'center', 
              height: '100vh',
              bgcolor: '#f5f5f7'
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
              {isRedirecting ? 'Redirecting to login...' : 'Loading dashboard...'}
            </Typography>
          </Box>
        </Fade>
      );
    }

    if (!user) {
      return null; // Don't render anything while redirecting
    }

    return <Component {...props} />;
  };
}
