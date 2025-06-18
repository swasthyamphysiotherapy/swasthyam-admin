'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase/auth';
import Image from 'next/image';
import { 
  TextField, 
  Button, 
  Typography, 
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Box
} from '@mui/material';
import { 
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon
} from '@mui/icons-material';
import BackgroundAnimation from './BackgroundAnimation';
import './login-new-style.css';

export default function LoginPage() {  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  const { login, user, loading } = useAuth();
  const router = useRouter();
  
  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (user && !loading) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    try {
      setError('');
      setIsLoading(true);
      await login(email, password, rememberMe);
      router.push('/dashboard');
    } catch (error: any) {
      // More user-friendly error messages
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        setError('Invalid email or password. Please try again.');
      } else if (error.code === 'auth/too-many-requests') {
        setError('Too many failed login attempts. Please try again later.');
      } else {
        setError('Login failed. Please try again.');
      }
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
    return (
    <div className="login-container">
      {/* Background animation */}
      <BackgroundAnimation />
      
      <div className="login-card">        {/* Left side with illustration */}
        <div className="login-left-side">
          <Image 
            src="/admin-illustration.svg" 
            alt="Healthcare illustration"
            width={450}
            height={500}
            style={{ objectFit: 'contain' }}
            priority
          />
        </div>
        
        {/* Right side with login form */}
        <div className="login-right-side">
          <div className="login-logo">
            <span className="login-logo-text">w</span>
          </div>
          
          <Typography variant="h5" className="login-heading">
            Welcome admin !!!
          </Typography>
          
          <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
            {error && (
              <Alert 
                severity="error" 
                sx={{ marginBottom: '1rem', borderRadius: '4px' }}
              >
                {error}
              </Alert>
            )}
            
            <div style={{ marginBottom: '1.5rem' }}>
              <Typography variant="body2" sx={{ marginBottom: '0.5rem' }}>
                Email address
              </Typography>
              <TextField
                fullWidth
                id="email"
                name="email"
                placeholder="admin@medicalstaff.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                variant="outlined"
                className="login-input"
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '6px'
                  }
                }}
                autoComplete="email"
                required
              />
            </div>
            
            <div style={{ marginBottom: '2rem' }}>
              <Typography variant="body2" sx={{ marginBottom: '0.5rem' }}>
                Password
              </Typography>
              <TextField
                fullWidth
                name="password"
                id="password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                variant="outlined"
                className="login-input"
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '6px'
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleTogglePasswordVisibility}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                autoComplete="current-password"
                required
              />            </div>
            
            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2" color="text.secondary">
                    Remember me
                  </Typography>
                }
              />
            </Box>
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              className="login-button"
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
