'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Container,
  Fab,
  Card,
  CardContent,
  Stack
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  Visibility as VisibilityIcon,
  Home as AddressIcon,
  CalendarToday as CalendarIcon,
  Badge as BadgeIcon
} from '@mui/icons-material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import { useAuth } from '@/firebase/auth';
import { useUserProfile } from '@/components/context/UserContext';
import { UserProfile, UserRole, UserType, createUserWithFirestore, getAllUsers, updateUserProfile, deleteUser } from '@/firebase/firestore';

interface StaffFormData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  type: UserType;
  role: UserRole;
  gender: string;
  birthDate: string;
}

function StaffManagementPage() {
  const { user } = useAuth();
  const { userProfile } = useUserProfile();
  const [staffList, setStaffList] = useState<UserProfile[]>([]);  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<UserProfile | null>(null);
  const [viewStaff, setViewStaff] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const [formData, setFormData] = useState<StaffFormData>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    type: 'staff',
    role: 'Physiotherapist',
    gender: 'Male',
    birthDate: ''
  });

  // Check if current user is admin
  const isAdmin = userProfile?.type === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      return; // Don't load staff data if not admin
    }
    loadStaffData();
  }, [isAdmin]);

  const loadStaffData = async () => {
    try {
      setLoading(true);
      const users = await getAllUsers();
      // Filter out admin users, only show staff
      const staff = users.filter(user => user.type === 'staff');
      setStaffList(staff);
    } catch (error) {
      console.error('Error loading staff:', error);
      showAlert('error', 'Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'firstName' || name === 'lastName' ? {
        displayName: name === 'firstName' 
          ? `${value} ${prev.lastName}` 
          : `${prev.firstName} ${value}`
      } : {})
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: '',
      address: '',
      type: 'staff',
      role: 'Physiotherapist',
      gender: 'Male',
      birthDate: ''
    });
    setEditMode(false);
    setSelectedStaff(null);
  };

  const handleAddStaff = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleEditStaff = (staff: UserProfile) => {
    setFormData({
      email: staff.email,
      password: '', // Don't populate password for security
      firstName: staff.firstName || '',
      lastName: staff.lastName || '',
      phone: staff.phone || '',
      address: staff.address || '',
      type: staff.type,
      role: staff.role,
      gender: staff.gender || 'Male',
      birthDate: staff.birthDate || ''
    });
    setSelectedStaff(staff);
    setEditMode(true);    setDialogOpen(true);
  };

  const handleViewStaff = (staff: UserProfile) => {
    setViewStaff(staff);
    setViewDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.firstName || !formData.lastName) {
      showAlert('error', 'Please fill in all required fields');
      return;
    }

    if (!editMode && !formData.password) {
      showAlert('error', 'Password is required for new staff');
      return;
    }

    setSaving(true);
    try {
      if (editMode && selectedStaff) {
        // Update existing staff
        await updateUserProfile(selectedStaff.uid, {
          displayName: `${formData.firstName} ${formData.lastName}`,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          address: formData.address,
          type: formData.type,
          role: formData.role,
          gender: formData.gender,
          birthDate: formData.birthDate,
        });
        showAlert('success', 'Staff updated successfully');
      } else {
        // Create new staff
        await createUserWithFirestore({
          email: formData.email,
          password: formData.password,
          displayName: `${formData.firstName} ${formData.lastName}`,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          address: formData.address,
          type: formData.type,
          role: formData.role,
          gender: formData.gender,
          birthDate: formData.birthDate,
        });
        showAlert('success', 'Staff created successfully');
      }
      
      setDialogOpen(false);
      resetForm();
      await loadStaffData(); // Refresh the list
    } catch (error: any) {
      console.error('Error saving staff:', error);
      showAlert('error', error.message || 'Failed to save staff');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async (staff: UserProfile) => {
    if (!confirm(`Are you sure you want to delete ${staff.displayName}? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteUser(staff.uid);
      showAlert('success', 'Staff deleted successfully');
      await loadStaffData(); // Refresh the list
    } catch (error: any) {
      console.error('Error deleting staff:', error);
      showAlert('error', error.message || 'Failed to delete staff');
    }
  };

  // If not admin, show access denied
  if (!isAdmin) {
    return (
      <DashboardLayout title="Staff Management">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            Access Denied. Only administrators can access staff management.
          </Alert>
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Staff Management">
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {alert && (
          <Alert 
            severity={alert.type} 
            sx={{ mb: 3, borderRadius: 2 }}
            onClose={() => setAlert(null)}
          >
            {alert.message}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" fontWeight="bold">
            Staff Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddStaff}
            sx={{
              backgroundColor: '#125d60',
              '&:hover': { backgroundColor: '#0e4a4d' },
              borderRadius: 2,
              textTransform: 'none',
              px: 3
            }}
          >
            Add Staff
          </Button>
        </Box>

        <Paper elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={40} sx={{ color: '#125d60' }} />
            </Box>
          ) : staffList.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <PersonIcon sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No staff members found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Start by adding your first staff member
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddStaff}
                sx={{
                  backgroundColor: '#125d60',
                  '&:hover': { backgroundColor: '#0e4a4d' },
                  borderRadius: 2,
                  textTransform: 'none'
                }}
              >
                Add First Staff
              </Button>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Staff Member</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Contact</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {staffList.map((staff) => (
                    <TableRow key={staff.uid} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar
                            src={staff.photoURL}
                            sx={{ width: 40, height: 40 }}
                          >
                            {staff.displayName?.[0]?.toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="medium">
                              {staff.displayName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {staff.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {staff.phone || 'Not provided'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={staff.role}
                          size="small"
                          sx={{
                            backgroundColor: '#e3f2fd',
                            color: '#1565c0',
                            fontWeight: 'medium'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={staff.isActive !== false ? 'Active' : 'Inactive'}
                          size="small"
                          color={staff.isActive !== false ? 'success' : 'default'}
                        />
                      </TableCell>                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleViewStaff(staff)}
                            sx={{ color: '#125d60' }}
                            title="View Details"
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleEditStaff(staff)}
                            sx={{ color: '#125d60' }}
                            title="Edit Staff"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteStaff(staff)}
                            sx={{ color: '#d32f2f' }}
                            title="Delete Staff"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

        {/* Add/Edit Staff Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={() => setDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ pb: 1 }}>
            {editMode ? 'Edit Staff Member' : 'Add New Staff Member'}
          </DialogTitle>          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  name="firstName"
                  label="First Name *"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  name="lastName"
                  label="Last Name *"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  name="email"
                  label="Email Address *"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  variant="outlined"
                  disabled={editMode} // Don't allow email change in edit mode
                />
                <TextField
                  fullWidth
                  name="phone"
                  label="Phone Number"
                  value={formData.phone}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Box>
              {!editMode && (
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    fullWidth
                    name="password"
                    label="Password *"
                    type="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    variant="outlined"
                    helperText="Minimum 6 characters"
                  />
                  <Box sx={{ minWidth: '50%' }} /> {/* Spacer for layout alignment */}
                </Box>
              )}
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={formData.gender}
                    onChange={(e) => handleSelectChange('gender', e.target.value)}
                    label="Gender"
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth variant="outlined">
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={formData.role}
                    onChange={(e) => handleSelectChange('role', e.target.value as UserRole)}
                    label="Role"
                  >
                    <MenuItem value="Physiotherapist">Physiotherapist</MenuItem>
                    <MenuItem value="Senior Physiotherapist">Senior Physiotherapist</MenuItem>
                    <MenuItem value="Receptionist">Receptionist</MenuItem>
                    <MenuItem value="Assistant">Assistant</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  name="birthDate"
                  label="Date of Birth"
                  type="date"
                  value={formData.birthDate}
                  onChange={handleInputChange}
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                />
                <Box sx={{ minWidth: '50%' }} /> {/* Spacer for layout alignment */}
              </Box>
              <TextField
                fullWidth
                name="address"
                label="Address"
                value={formData.address}
                onChange={handleInputChange}
                variant="outlined"
                multiline
                rows={2}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 1 }}>
            <Button
              onClick={() => setDialogOpen(false)}
              sx={{ textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={saving}
              sx={{
                backgroundColor: '#125d60',
                '&:hover': { backgroundColor: '#0e4a4d' },
                textTransform: 'none',
                minWidth: 100
              }}
            >
              {saving ? <CircularProgress size={20} color="inherit" /> : (editMode ? 'Update' : 'Create')}
            </Button>          </DialogActions>
        </Dialog>

        {/* View Staff Details Dialog */}
        <Dialog 
          open={viewDialogOpen} 
          onClose={() => setViewDialogOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              minHeight: '60vh'
            }
          }}
        >
          <DialogTitle sx={{ 
            pb: 2, 
            px: 4, 
            pt: 3,
            background: 'linear-gradient(135deg, #125d60 0%, #0e4a4d 100%)',
            color: 'white',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar 
                src={viewStaff?.photoURL}
                sx={{ 
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  width: 48, 
                  height: 48 
                }}
              >
                {viewStaff?.displayName?.[0]?.toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  {viewStaff?.displayName}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                  {viewStaff?.role} • {viewStaff?.isActive !== false ? 'Active' : 'Inactive'}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ px: 4, pt: 3 }}>
            {viewStaff && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Personal Information Section */}
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <PersonIcon sx={{ color: '#125d60', fontSize: 24 }} />
                      <Typography variant="h6" fontWeight="bold" sx={{ color: '#125d60' }}>
                        Personal Information
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                      gap: 2 
                    }}>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Full Name</Typography>
                        <Typography variant="body1" fontWeight="medium">{viewStaff.displayName}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <EmailIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewStaff.email}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Phone</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PhoneIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewStaff.phone || 'Not provided'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Gender</Typography>
                        <Typography variant="body1">{viewStaff.gender || 'Not specified'}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Date of Birth</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CalendarIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewStaff.birthDate || 'Not provided'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">User Type</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <BadgeIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewStaff.type === 'admin' ? 'Administrator' : 'Staff Member'}
                        </Typography>
                      </Box>
                    </Box>
                    {viewStaff.address && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" color="text.secondary">Address</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AddressIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewStaff.address}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>

                {/* Professional Information Section */}
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <WorkIcon sx={{ color: '#125d60', fontSize: 24 }} />
                      <Typography variant="h6" fontWeight="bold" sx={{ color: '#125d60' }}>
                        Professional Information
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                      gap: 2 
                    }}>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Role</Typography>
                        <Chip
                          label={viewStaff.role}
                          size="small"
                          sx={{
                            backgroundColor: '#e3f2fd',
                            color: '#1565c0',
                            fontWeight: 'medium'
                          }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Account Status</Typography>
                        <Chip
                          label={viewStaff.isActive !== false ? 'Active' : 'Inactive'}
                          size="small"
                          color={viewStaff.isActive !== false ? 'success' : 'default'}
                        />
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">User ID</Typography>
                        <Typography variant="body1" sx={{ 
                          fontFamily: 'monospace', 
                          fontSize: '0.875rem',
                          backgroundColor: '#f5f5f5',
                          padding: '4px 8px',
                          borderRadius: 1,
                          display: 'inline-block'
                        }}>
                          {viewStaff.uid}
                        </Typography>
                      </Box>                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Created Date</Typography>
                        <Typography variant="body1">
                          {viewStaff.createdAt ? new Date(viewStaff.createdAt.seconds * 1000).toLocaleDateString() : 'Not available'}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>

                {/* Account Information Section */}
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <BadgeIcon sx={{ color: '#125d60', fontSize: 24 }} />
                      <Typography variant="h6" fontWeight="bold" sx={{ color: '#125d60' }}>
                        Account Information
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                      gap: 2 
                    }}>                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Email Verified</Typography>
                        <Chip
                          label={viewStaff.emailVerified ? 'Verified' : 'Not Verified'}
                          size="small"
                          color={viewStaff.emailVerified ? 'success' : 'warning'}
                        />
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Account Type</Typography>
                        <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                          {viewStaff.type}
                        </Typography>
                      </Box>                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Last Sign In</Typography>
                        <Typography variant="body1">
                          {viewStaff.lastLoginTime ? new Date(viewStaff.lastLoginTime.seconds * 1000).toLocaleDateString() : 'Never'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Profile Photo</Typography>
                        <Typography variant="body1">
                          {viewStaff.photoURL ? 'Uploaded' : 'Default'}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 4, pb: 3 }}>
            <Button 
              onClick={() => setViewDialogOpen(false)}
              sx={{ 
                borderRadius: 2,
                textTransform: 'none',
                px: 3
              }}
            >
              Close
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                setViewDialogOpen(false);
                if (viewStaff) {
                  handleEditStaff(viewStaff);
                }
              }}
              sx={{
                backgroundColor: '#125d60',
                '&:hover': { backgroundColor: '#0e4a4d' },
                borderRadius: 2,
                textTransform: 'none',
                px: 3
              }}
            >
              Edit Staff
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(StaffManagementPage);
