'use client';

import { useState, useEffect } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Avatar, 
  Stack,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  InputAdornment,
  Card,
  Chip,
  Container,
  Grid
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import { useAuth } from '@/firebase/auth';
import { useUserProfile } from '@/components/context/UserContext';
import { updateUserProfile, UserRole, UserType, uploadProfilePicture, deleteProfilePicture } from '@/firebase/firestore';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import FacebookIcon from '@mui/icons-material/Facebook';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';

function ProfilePage() {
  const { user } = useAuth();
  const { userProfile, loading: profileLoading, refreshUserProfile, updateUserProfile: updateProfileContext } = useUserProfile();  const [profile, setProfile] = useState({
    displayName: '',
    email: '',
    phone: '',
    address: '',
    photoURL: '',
    type: 'admin' as UserType, // Default to admin since there's only one admin user
    role: 'Chief Physiotherapist' as UserRole, // Admin user is always Chief Physiotherapist
    firstName: '',
    lastName: '',
    gender: 'Male',
    birthDate: ''
  });
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [originalPhotoURL, setOriginalPhotoURL] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(true); // Set to true by default to show editing mode initially
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({
    type: null,
    message: ''
  });

  // Initialize profile from UserContext
  useEffect(() => {
    if (userProfile) {
      setProfile({
        displayName: userProfile.displayName,
        email: userProfile.email,
        phone: userProfile.phone,
        address: userProfile.address,
        photoURL: userProfile.photoURL,
        type: userProfile.type,
        role: userProfile.role,
        firstName: userProfile.firstName,
        lastName: userProfile.lastName,
        gender: userProfile.gender,
        birthDate: userProfile.birthDate
      });

      // Set the image preview to show existing photo
      if (userProfile.photoURL) {
        setImagePreview(userProfile.photoURL);
        setOriginalPhotoURL(userProfile.photoURL);
      }
      
      // Set the selected date for the date picker
      if (userProfile.birthDate) {
        setSelectedDate(dayjs(userProfile.birthDate));
      }
    }
  }, [userProfile]);
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'firstName' || name === 'lastName' ? {
        displayName: name === 'firstName' 
          ? `${value} ${prev.lastName}` 
          : `${prev.firstName} ${value}`
      } : {})
    }));
  };
  
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setSaveStatus({ 
          type: 'error', 
          message: 'Please select a valid image file.' 
        });
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setSaveStatus({ 
          type: 'error', 
          message: 'Image size should be less than 5MB.' 
        });
        return;
      }
      
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setProfile(prev => ({ ...prev, photoURL: '' }));
  };

  const handleDateChange = (date: Dayjs | null) => {
    setSelectedDate(date);
    setProfile(prev => ({
      ...prev,
      birthDate: date ? date.format('YYYY-MM-DD') : ''
    }));
  };  const handleSaveProfile = async () => {
    if (!user) return;
    
    setSaveStatus({ type: null, message: '' });
    setLoading(true);
    
    try {
      let updatedProfile = { ...profile };
      
      // Handle photo changes
      if (imageFile) {
        // User selected a new photo
        try {
          // Delete old photo if exists
          if (originalPhotoURL) {
            await deleteProfilePicture(originalPhotoURL);
          }
          
          // Upload new photo
          const photoURL = await uploadProfilePicture(user.uid, imageFile);
          updatedProfile.photoURL = photoURL;
          
          // Reset image states
          setImageFile(null);
          setImagePreview(photoURL);
          setOriginalPhotoURL(photoURL);
        } catch (uploadError) {
          console.error('Error uploading image:', uploadError);
          setSaveStatus({ 
            type: 'error', 
            message: 'Failed to upload image. Please try again.' 
          });
          setLoading(false);
          return;
        }
      } else if (originalPhotoURL && !profile.photoURL) {
        // User removed their existing photo
        try {
          await deleteProfilePicture(originalPhotoURL);
          setOriginalPhotoURL('');
        } catch (deleteError) {
          console.error('Error deleting image:', deleteError);
          // Continue with save even if delete fails
        }
      }

      // Update profile in Firestore
      await updateUserProfile(user.uid, {
        ...updatedProfile,
        type: updatedProfile.type,
        role: updatedProfile.role as UserRole
      });
      
      // Update UserContext with the new data
      updateProfileContext(updatedProfile);
      
      // Update local state with new photo URL
      setProfile(updatedProfile);
      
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

  const copyProfileLink = () => {
    // Simulating a copy function
    setSaveStatus({ 
      type: 'success', 
      message: 'Profile link copied to clipboard!' 
    });
    setTimeout(() => {
      setSaveStatus({ type: null, message: '' });
    }, 3000);
  };

  return (
    <DashboardLayout title="My Profile">
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {saveStatus.type && (
          <Alert 
            severity={saveStatus.type} 
            sx={{ mb: 3, borderRadius: 2, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}
            onClose={() => setSaveStatus({ type: null, message: '' })}
          >
            {saveStatus.message}
          </Alert>
        )}
        
        <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
          Personal details
        </Typography>
        
        <Paper
          elevation={1}
          sx={{
            borderRadius: 3,
            overflow: 'hidden',
            p: 4,
            mb: 4
          }}
        >          {(loading || profileLoading) ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
              <CircularProgress size={60} thickness={4} sx={{ color: '#125d60' }} />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
              {/* Left side - Form fields */}              <Box sx={{ flex: { xs: 1, md: 2 } }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
                    <TextField
                      fullWidth
                      name="firstName"
                      label="First name"
                      value={profile.firstName}
                      onChange={handleInputChange}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    />
                    <TextField
                      fullWidth
                      name="lastName"
                      label="Last name"
                      value={profile.lastName}
                      onChange={handleInputChange}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    />                  <TextField
                      fullWidth
                      name="email"
                      label="Email"
                      type="email"
                      value={profile.email}
                      onChange={handleInputChange}
                      variant="outlined"
                      disabled
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    />
                    <TextField
                      fullWidth
                      name="gender"
                      label="Gender"
                      select
                      SelectProps={{
                        native: true,
                      }}
                      value={profile.gender}
                      onChange={handleInputChange}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </TextField>                    <DatePicker
                      label="Date of birth"
                      value={selectedDate}
                      onChange={handleDateChange}
                      maxDate={dayjs()}
                      views={['year', 'month', 'day']}
                      format="DD/MM/YYYY"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    />                    <TextField
                      fullWidth
                      name="phone"
                      label="Phone Number"
                      value={profile.phone}
                      onChange={handleInputChange}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    />
                    
                    {/* User Type and Role dropdowns are hidden - admin user is always 'Chief Physiotherapist' */}<TextField
                      fullWidth                      name="address"
                      label="Address"
                      value={profile.address}
                      onChange={handleInputChange}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5
                        }
                      }}
                    />
                  </Box>
                  
                  {/* Profile Picture Upload Section */}
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Profile Picture
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar
                        src={imagePreview || profile.photoURL}
                        sx={{ 
                          width: 80, 
                          height: 80,
                          border: '2px solid #e0e0e0'
                        }}
                      />
                      <Box sx={{ flex: 1 }}>
                        <Button
                          variant="outlined"
                          component="label"
                          startIcon={<CloudUploadIcon />}
                          sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                            mb: 1,
                            mr: 1
                          }}
                        >
                          Choose Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            hidden
                          />
                        </Button>
                        {(imagePreview || profile.photoURL) && (
                          <Button
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={handleRemoveImage}
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              mb: 1
                            }}
                          >
                            Remove
                          </Button>
                        )}
                        <Typography variant="caption" display="block" color="text.secondary">
                          Recommended: 400x400px, max 5MB (JPG, PNG)
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </LocalizationProvider>
                
                {/* Buttons at the bottom of form */}
                <Box sx={{ 
                  mt: 4, 
                  display: 'flex', 
                  justifyContent: 'flex-start',
                  gap: 2
                }}>
                  <Button 
                    variant="outlined" 
                    onClick={() => setEditing(false)}
                    sx={{
                      borderRadius: 10,
                      px: 4,
                      py: 1,
                      textTransform: 'none',
                      fontWeight: 500,
                      fontSize: '0.95rem'
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary"
                    onClick={handleSaveProfile}
                    sx={{
                      borderRadius: 10,
                      px: 4,
                      py: 1,
                      textTransform: 'none',
                      fontWeight: 500,
                      fontSize: '0.95rem',
                      backgroundColor: '#0070f3',
                      '&:hover': {
                        backgroundColor: '#0060d0'
                      }
                    }}
                  >
                    Save
                  </Button>
                </Box>
              </Box>
              
              {/* Right side - Profile preview */}
              <Box sx={{ flex: { xs: 1, md: 1 } }}>
                <Box>                  <Card 
                    sx={{ 
                      borderRadius: 3,
                      backgroundColor: '#125d60', // Using theme primary color (deep teal green)
                      color: 'white',
                      p: 3,
                      position: 'relative',
                      overflow: 'visible',
                      height: 'fit-content',
                      minHeight: 300
                    }}
                  >                    <Box sx={{ 
                      mt: 2, 
                      mb: 6,
                      display: 'flex',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <Box sx={{ position: 'relative' }}>
                        <Avatar
                          src={imagePreview || profile.photoURL}
                          sx={{ 
                            width: 120, 
                            height: 120, 
                            border: '2px solid white',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                          }}
                        />
                        
                        {/* Upload overlay */}
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: 0,
                            transition: 'opacity 0.3s',
                            cursor: 'pointer',
                            '&:hover': {
                              opacity: 1
                            }
                          }}
                          onClick={() => document.getElementById('profile-image-input')?.click()}                        >
                          <CloudUploadIcon sx={{ color: 'white', fontSize: 32 }} />
                        </Box>
                      </Box>
                      
                      {/* Hidden file input */}
                      <input
                        id="profile-image-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                      />
                    </Box>
                    
                    <Typography variant="h5" align="center" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                      {profile.displayName || 'Your Name'}
                    </Typography>                    <Typography variant="body2" align="center" sx={{ mb: 3, opacity: 0.7 }}>
                      {profile.gender}, {selectedDate ? selectedDate.format('DD-MMM-YYYY').replace(/([A-Z]{3})/, (match) => match.toLowerCase()) : 'Date not set'}
                    </Typography>
                      <Stack direction="row" spacing={1} sx={{ justifyContent: 'center', mb: 3 }}>
                      <Chip
                        label={profile.role || 'User'}
                        sx={{
                          backgroundColor: 'rgba(183, 235, 43, 0.9)',
                          color: 'black',
                          fontWeight: 'bold',
                          borderRadius: 10
                        }}
                        size="small"
                      />
                    </Stack>
                      <Stack spacing={2} sx={{ mb: 3 }}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        p: 1.5,
                        borderRadius: 1
                      }}>
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>
                          Location
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {profile.address || 'Not set'}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        p: 1.5,
                        borderRadius: 1
                      }}>
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>
                          Contact
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {profile.phone || 'Not set'}
                        </Typography>
                      </Box>
                    </Stack>
                  </Card>
                </Box>
              </Box>            </Box>
          )}
        </Paper>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(ProfilePage);