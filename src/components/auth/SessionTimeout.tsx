'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Typography,
  CircularProgress,
  Box
} from '@mui/material';
import { useAuth } from '@/firebase/auth';

// Session timeout in milliseconds (30 minutes)
const SESSION_TIMEOUT = 30 * 60 * 1000;
// Warning before session timeout (1 minute before)
const WARNING_BEFORE_TIMEOUT = 60 * 1000;
// Time to show the countdown (remaining time in seconds)
const COUNTDOWN_TIME = 60;

export default function SessionTimeout() {
  const [open, setOpen] = useState(false);
  const [countdown, setCountdown] = useState(COUNTDOWN_TIME);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // Use refs instead of state to avoid re-renders
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const activityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { user, logout } = useAuth();
  const router = useRouter();

  // Handle logout
  const handleLogout = useCallback(async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      setOpen(false);
      router.push('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout, router]);

  // Setup session timeout detection
  const setupActivityDetection = useCallback(() => {
    // Clear any existing timers
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
    
    if (activityTimeoutRef.current) {
      clearTimeout(activityTimeoutRef.current);
      activityTimeoutRef.current = null;
    }
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    // Set timeout to show warning dialog
    activityTimeoutRef.current = setTimeout(() => {
      setOpen(true);
      setCountdown(COUNTDOWN_TIME);
      
      // Start countdown
      countdownIntervalRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
            }
            handleLogout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      // Auto logout after countdown finishes
      timeoutIdRef.current = setTimeout(() => {
        handleLogout();
      }, WARNING_BEFORE_TIMEOUT);
      
    }, SESSION_TIMEOUT - WARNING_BEFORE_TIMEOUT);
  }, [handleLogout]);

  // Handle staying signed in
  const handleStaySignedIn = useCallback(() => {
    // Clear the interval that's updating the countdown
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    setOpen(false);
    setCountdown(COUNTDOWN_TIME);
    
    // Reset all timers
    setupActivityDetection();
  }, [setupActivityDetection]);

  // Activity handler
  const activityHandler = useCallback(() => {
    // Only reset timers if the warning dialog is not open
    if (!open) {
      setupActivityDetection();
    }
  }, [open, setupActivityDetection]);

  // Set up activity listeners
  useEffect(() => {
    // Only initialize the session timeout when user is logged in
    if (!user) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    // Add listeners
    events.forEach(event => {
      document.addEventListener(event, activityHandler);
    });

    // Initialize timeout
    setupActivityDetection();

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, activityHandler);
      });
      
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }
      
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current);
      }
      
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [user, setupActivityDetection, activityHandler]);

  // Only render dialog if user is logged in
  if (!user) return null;

  return (
    <Dialog
      open={open}
      aria-labelledby="session-timeout-dialog-title"
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 2,
          p: 1
        }
      }}
    >
      <DialogTitle id="session-timeout-dialog-title">
        Your session is about to expire
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Due to inactivity, your session will expire in {countdown} seconds. 
          Would you like to continue your session?
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress 
            variant="determinate" 
            value={100 - (countdown / COUNTDOWN_TIME * 100)} 
            color="error"
            size={60}
            thickness={5}
            sx={{ mb: 2 }}
          />
          <Typography 
            variant="h5" 
            component="div" 
            sx={{ 
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}
          >
            {countdown}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
        <Button 
          onClick={handleLogout} 
          variant="outlined" 
          color="error"
          disabled={isLoggingOut}
        >
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </Button>
        <Button 
          onClick={handleStaySignedIn} 
          variant="contained" 
          autoFocus
        >
          Stay Signed In
        </Button>
      </DialogActions>
    </Dialog>
  );
}