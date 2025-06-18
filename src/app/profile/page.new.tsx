'use client';

import { useState, useEffect } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Avatar, 
  Grid,
  Stack,
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import { useAuth } from '@/firebase/auth';
import { getUserProfile, updateUserProfile, uploadProfilePicture, deleteProfilePicture, UserRole } from '@/firebase/firestore';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';

function ProfilePage() {
  const { user } = useAuth();  const [profile, setProfile] = useState({
    displayName: '',
    email: '',
    phone: '',
    address: '',
    photoURL: '',
    role: '' as UserRole | ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({
    type: null,
    message: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        try {
          const userProfile = await getUserProfile(user.uid);
          if (userProfile) {
            setProfile({
              displayName: userProfile.displayName || '',
              email: userProfile.email || '',
              phone: userProfile.phone || '',
              address: userProfile.address || '',
              photoURL: userProfile.photoURL || '',
              role: userProfile.role || ''
            });
          }
        } catch (error) {
          console.error('Error fetching profile:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchProfile();
  }, [user]);
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleSaveProfile = async () => {
    if (!user) return;
    
    setSaveStatus({ type: null, message: '' });
    setLoading(true);
    
    try {      // Update profile
      const updateData: any = { ...profile };
      if (updateData.role === '') {
        delete updateData.role;
      }
      await updateUserProfile(user.uid, updateData);
      
      setSaveStatus({ 
        type: 'success', 
        message: 'Profile updated successfully!' 
      });
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      setSaveStatus({ 
        type: 'error', 
        message: 'Failed to update profile. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="My Profile">
      <Box sx={{ maxWidth: '1100px', mx: 'auto' }}>
        {saveStatus.type && (
          <Alert 
            severity={saveStatus.type} 
            sx={{ mb: 3, borderRadius: 2, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}
            onClose={() => setSaveStatus({ type: null, message: '' })}
          >
            {saveStatus.message}
          </Alert>
        )}
        
        <Paper 
          elevation={1} 
          sx={{ 
            p: { xs: 3, md: 5 }, 
            borderRadius: 4,
            height: '100%',
            background: 'linear-gradient(145deg, #ffffff 0%, #f5f9fa 100%)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.07)',
            overflow: 'hidden',
            border: '1px solid rgba(18, 93, 96, 0.08)'
          }}
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
              <CircularProgress size={60} thickness={4} sx={{ color: '#125d60' }} />
            </Box>
          ) : (
            <Box>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, mb: 4 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    mr: { xs: 0, md: 8 },
                    mb: { xs: 6, md: 0 } 
                  }}
                >                  <Box 
                    sx={{
                      position: 'relative',
                      mb: 3
                    }}
                  >
                    <Avatar 
                      src={profile.photoURL} 
                      sx={{ 
                        width: 180, 
                        height: 180, 
                        border: '5px solid white',
                        boxShadow: '0 8px 24px rgba(18, 93, 96, 0.15)'
                      }} 
                    />
                  </Box>
                </Box>

                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 3 }}>
                    <Box sx={{ mb: { xs: 3, sm: 0 } }}>
                      <Typography 
                        variant="h3" 
                        fontWeight="bold"
                        sx={{ 
                          mb: 0.5,
                          background: 'linear-gradient(90deg, #125d60 0%, #3a787b 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent'
                        }}
                      >
                        {profile.displayName || 'User Profile'}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography 
                          variant="subtitle1" 
                          sx={{ 
                            color: 'primary.main', 
                            fontWeight: 500,
                            px: 1.5,
                            py: 0.5,
                            bgcolor: 'rgba(18, 93, 96, 0.08)',
                            borderRadius: 2,
                            fontSize: '0.875rem'
                          }}
                        >
                          {profile.role}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Button
                      variant="contained"
                      color={editing ? "success" : "primary"}
                      startIcon={editing ? <SaveIcon /> : <EditIcon />}
                      onClick={editing ? handleSaveProfile : () => setEditing(true)}
                      disabled={loading}
                      sx={{ 
                        px: 3, 
                        py: 1.2, 
                        borderRadius: 2,
                        boxShadow: editing ? '0 4px 12px rgba(76, 175, 80, 0.25)' : '0 4px 12px rgba(18, 93, 96, 0.25)',
                        textTransform: 'none',
                        fontSize: '1rem'
                      }}
                    >
                      {editing ? 'Save Changes' : 'Edit Profile'}
                    </Button>
                  </Box>

                  <Divider sx={{ mb: 5, opacity: 0.6 }} />

                  <Typography 
                    variant="h6" 
                    sx={{ 
                      mb: 4, 
                      color: '#125d60',
                      fontWeight: 600,
                      position: 'relative',
                      display: 'inline-block',
                      '&:after': {
                        content: '""',
                        position: 'absolute',
                        bottom: -8,
                        left: 0,
                        width: '40%',
                        height: 3,
                        backgroundColor: '#125d60',
                        borderRadius: 10
                      }
                    }}
                  >
                    Personal Information
                  </Typography>
                  
                  <Grid container spacing={4}>
                    {editing ? (
                      // Edit mode
                      <>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Full Name"
                            name="displayName"
                            value={profile.displayName}
                            onChange={handleInputChange}
                            variant="outlined"
                            InputProps={{
                              startAdornment: <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />,
                              sx: { 
                                borderRadius: 2,
                                '& .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'rgba(18, 93, 96, 0.2)',
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.light',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderWidth: 1,
                                },
                                py: 0.8
                              }
                            }}
                            sx={{ 
                              '& .MuiInputLabel-root': {
                                color: 'text.secondary',
                                fontWeight: 500
                              }
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Email"
                            name="email"
                            value={profile.email}
                            onChange={handleInputChange}
                            variant="outlined"
                            disabled
                            InputProps={{
                              startAdornment: <EmailIcon sx={{ mr: 1, color: 'primary.main' }} />,
                              sx: { 
                                borderRadius: 2,
                                bgcolor: 'rgba(18, 93, 96, 0.04)',
                                '& .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'rgba(18, 93, 96, 0.2)',
                                },
                                py: 0.8
                              }
                            }}
                            sx={{ 
                              '& .MuiInputLabel-root': {
                                color: 'text.secondary',
                                fontWeight: 500
                              }
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Phone Number"
                            name="phone"
                            value={profile.phone}
                            onChange={handleInputChange}
                            variant="outlined"
                            InputProps={{
                              startAdornment: <PhoneIcon sx={{ mr: 1, color: 'primary.main' }} />,
                              sx: { 
                                borderRadius: 2,
                                '& .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'rgba(18, 93, 96, 0.2)',
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.light',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderWidth: 1,
                                },
                                py: 0.8
                              }
                            }}
                            sx={{ 
                              '& .MuiInputLabel-root': {
                                color: 'text.secondary',
                                fontWeight: 500
                              }
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Address"
                            name="address"
                            value={profile.address}
                            onChange={handleInputChange}
                            variant="outlined"
                            multiline
                            rows={2}
                            InputProps={{
                              startAdornment: <HomeIcon sx={{ mr: 1, color: 'primary.main', alignSelf: 'flex-start', mt: 1 }} />,
                              sx: { 
                                borderRadius: 2,
                                '& .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'rgba(18, 93, 96, 0.2)',
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.light',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderWidth: 1,
                                }
                              }
                            }}
                            sx={{ 
                              '& .MuiInputLabel-root': {
                                color: 'text.secondary',
                                fontWeight: 500
                              }
                            }}
                          />
                        </Grid>
                      </>
                    ) : (
                      // View mode
                      <>
                        <Grid item xs={12} md={6}>
                          <Paper
                            elevation={0}
                            sx={{ 
                              p: 3, 
                              borderRadius: 3,
                              border: '1px solid',
                              borderColor: 'rgba(18, 93, 96, 0.12)',
                              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                              '&:hover': {
                                boxShadow: '0 8px 20px rgba(18, 93, 96, 0.1)',
                                transform: 'translateY(-4px)'
                              }
                            }}
                          >
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar 
                                sx={{ 
                                  bgcolor: 'rgba(18, 93, 96, 0.08)', 
                                  color: '#125d60',
                                  width: 48,
                                  height: 48
                                }}
                              >
                                <PersonIcon fontSize="medium" />
                              </Avatar>
                              <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ fontSize: '0.75rem', letterSpacing: '0.4px' }}>
                                  Full Name
                                </Typography>
                                <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                                  {profile.displayName || 'Not set'}
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Paper
                            elevation={0}
                            sx={{ 
                              p: 3, 
                              borderRadius: 3,
                              border: '1px solid',
                              borderColor: 'rgba(18, 93, 96, 0.12)',
                              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                              '&:hover': {
                                boxShadow: '0 8px 20px rgba(18, 93, 96, 0.1)',
                                transform: 'translateY(-4px)'
                              }
                            }}
                          >
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar 
                                sx={{ 
                                  bgcolor: 'rgba(18, 93, 96, 0.08)', 
                                  color: '#125d60',
                                  width: 48,
                                  height: 48
                                }}
                              >
                                <EmailIcon fontSize="medium" />
                              </Avatar>
                              <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ fontSize: '0.75rem', letterSpacing: '0.4px' }}>
                                  Email
                                </Typography>
                                <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                                  {profile.email}
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Paper
                            elevation={0}
                            sx={{ 
                              p: 3, 
                              borderRadius: 3,
                              border: '1px solid',
                              borderColor: 'rgba(18, 93, 96, 0.12)',
                              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                              '&:hover': {
                                boxShadow: '0 8px 20px rgba(18, 93, 96, 0.1)',
                                transform: 'translateY(-4px)'
                              }
                            }}
                          >
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar 
                                sx={{ 
                                  bgcolor: 'rgba(18, 93, 96, 0.08)', 
                                  color: '#125d60',
                                  width: 48,
                                  height: 48
                                }}
                              >
                                <PhoneIcon fontSize="medium" />
                              </Avatar>
                              <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ fontSize: '0.75rem', letterSpacing: '0.4px' }}>
                                  Phone
                                </Typography>
                                <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                                  {profile.phone || 'Not set'}
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Paper
                            elevation={0}
                            sx={{ 
                              p: 3, 
                              borderRadius: 3,
                              border: '1px solid',
                              borderColor: 'rgba(18, 93, 96, 0.12)',
                              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                              '&:hover': {
                                boxShadow: '0 8px 20px rgba(18, 93, 96, 0.1)',
                                transform: 'translateY(-4px)'
                              }
                            }}
                          >
                            <Stack direction="row" spacing={2} alignItems="flex-start">
                              <Avatar 
                                sx={{ 
                                  bgcolor: 'rgba(18, 93, 96, 0.08)', 
                                  color: '#125d60',
                                  width: 48,
                                  height: 48
                                }}
                              >
                                <HomeIcon fontSize="medium" />
                              </Avatar>
                              <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ fontSize: '0.75rem', letterSpacing: '0.4px' }}>
                                  Address
                                </Typography>
                                <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                                  {profile.address || 'Not set'}
                                </Typography>
                              </Box>
                            </Stack>
                          </Paper>
                        </Grid>
                      </>
                    )}
                  </Grid>

                  {editing && (
                    <Box sx={{ 
                      mt: 5, 
                      display: 'flex', 
                      justifyContent: 'flex-end',
                      pt: 3,
                      borderTop: '1px solid',
                      borderColor: 'rgba(18, 93, 96, 0.12)'
                    }}>
                      <Button 
                        variant="outlined" 
                        color="inherit" 
                        onClick={() => setEditing(false)}
                        sx={{ 
                          mr: 2, 
                          px: 4, 
                          py: 1.2,
                          borderRadius: 2,
                          borderColor: 'rgba(0, 0, 0, 0.2)',
                          '&:hover': {
                            borderColor: 'rgba(0, 0, 0, 0.4)',
                            backgroundColor: 'rgba(0, 0, 0, 0.04)'
                          },
                          textTransform: 'none',
                          fontSize: '0.95rem'
                        }}
                      >
                        Cancel
                      </Button>
                      <Button 
                        variant="contained" 
                        color="primary"
                        onClick={handleSaveProfile}
                        disabled={loading}
                        sx={{ 
                          px: 4, 
                          py: 1.2,
                          borderRadius: 2,
                          boxShadow: '0 4px 12px rgba(18, 93, 96, 0.25)',
                          '&:hover': {
                            boxShadow: '0 6px 16px rgba(18, 93, 96, 0.35)',
                          },
                          textTransform: 'none',
                          fontSize: '0.95rem'
                        }}
                        startIcon={<SaveIcon />}
                      >
                        Save Changes
                      </Button>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    </DashboardLayout>
  );
}

export default withAuth(ProfilePage);
