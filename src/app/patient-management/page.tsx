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
  Tabs,
  Tab,
  Card,
  CardContent,  Stack,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Assignment as AssignmentIcon,
  Search as SearchIcon,
  LocalHospital as MedicalIcon,
  ContactEmergency as EmergencyIcon,
  Work as WorkIcon,
  Bloodtype as BloodIcon,
  Home as AddressIcon,
  CalendarToday as CalendarIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import { useAuth } from '@/firebase/auth';
import { useUserProfile } from '@/components/context/UserContext';
import { 
  PatientProfile, 
  BloodGroup, 
  MaritalStatus, 
  PatientStatus,
  EmergencyContact,
  MedicalHistory,
  Insurance,
  getAllPatients,
  createPatient,
  updatePatientProfile,
  deletePatient,
  getAllUsers,
  UserProfile
} from '@/firebase/firestore';

interface PatientFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: BloodGroup;
  maritalStatus: MaritalStatus;
  occupation: string;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
  emergencyContactEmail: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  insuranceExpiryDate: string;
  insuranceCoverageAmount: string;
  primaryComplaint: string;
  referredBy: string;
  assignedPhysiotherapist: string;
  status: PatientStatus;
  notes: string;
}

function PatientManagementPage() {
  const { user } = useAuth();
  const { userProfile } = useUserProfile();
  const [patientsList, setPatientsList] = useState<PatientProfile[]>([]);
  const [staffList, setStaffList] = useState<UserProfile[]>([]);  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile | null>(null);
  const [viewPatient, setViewPatient] = useState<PatientProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState(0);
  
  const [formData, setFormData] = useState<PatientFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: 'Unknown',
    maritalStatus: 'Single',
    occupation: '',
    emergencyContactName: '',
    emergencyContactRelationship: '',
    emergencyContactPhone: '',
    emergencyContactEmail: '',
    insuranceProvider: '',
    insurancePolicyNumber: '',
    insuranceExpiryDate: '',
    insuranceCoverageAmount: '',
    primaryComplaint: '',
    referredBy: '',
    assignedPhysiotherapist: '',
    status: 'active',
    notes: ''
  });

  // Check if current user is admin
  const isAdmin = userProfile?.type === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      return; // Don't load data if not admin
    }
    loadData();
  }, [isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [patients, staff] = await Promise.all([
        getAllPatients(),
        getAllUsers()
      ]);
      
      setPatientsList(patients);
      // Filter staff for physiotherapists for assignment dropdown
      const physiotherapists = staff.filter(user => 
        user.type === 'staff' && 
        (user.role.includes('Physiotherapist') || user.role === 'Chief Physiotherapist')
      );
      setStaffList(physiotherapists);
    } catch (error) {
      console.error('Error loading data:', error);
      showAlert('error', 'Failed to load patient data');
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
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      dateOfBirth: '',
      gender: 'Male',
      bloodGroup: 'Unknown',
      maritalStatus: 'Single',
      occupation: '',
      emergencyContactName: '',
      emergencyContactRelationship: '',
      emergencyContactPhone: '',
      emergencyContactEmail: '',
      insuranceProvider: '',
      insurancePolicyNumber: '',
      insuranceExpiryDate: '',
      insuranceCoverageAmount: '',
      primaryComplaint: '',
      referredBy: '',
      assignedPhysiotherapist: '',
      status: 'active',
      notes: ''
    });
    setEditMode(false);
    setSelectedPatient(null);
    setCurrentTab(0);
  };

  const handleAddPatient = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleEditPatient = (patient: PatientProfile) => {
    setFormData({
      firstName: patient.firstName || '',
      lastName: patient.lastName || '',
      email: patient.email,
      phone: patient.phone,
      address: patient.address,
      dateOfBirth: patient.dateOfBirth,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      maritalStatus: patient.maritalStatus,
      occupation: patient.occupation || '',
      emergencyContactName: patient.emergencyContact?.name || '',
      emergencyContactRelationship: patient.emergencyContact?.relationship || '',
      emergencyContactPhone: patient.emergencyContact?.phone || '',
      emergencyContactEmail: patient.emergencyContact?.email || '',
      insuranceProvider: patient.insurance?.provider || '',
      insurancePolicyNumber: patient.insurance?.policyNumber || '',
      insuranceExpiryDate: patient.insurance?.expiryDate || '',
      insuranceCoverageAmount: patient.insurance?.coverageAmount || '',
      primaryComplaint: patient.primaryComplaint || '',
      referredBy: patient.referredBy || '',
      assignedPhysiotherapist: patient.assignedPhysiotherapist || '',
      status: patient.status,
      notes: patient.notes || ''
    });
    setSelectedPatient(patient);
    setEditMode(true);    setDialogOpen(true);
  };

  const handleViewPatient = (patient: PatientProfile) => {
    setViewPatient(patient);
    setViewDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.dateOfBirth) {
      showAlert('error', 'Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {      const emergencyContact: EmergencyContact = {
        name: formData.emergencyContactName,
        relationship: formData.emergencyContactRelationship,
        phone: formData.emergencyContactPhone,
        email: formData.emergencyContactEmail
      };

      const patientData: any = {
        displayName: `${formData.firstName} ${formData.lastName}`,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup as BloodGroup,
        maritalStatus: formData.maritalStatus as MaritalStatus,
        occupation: formData.occupation,
        emergencyContact,
        medicalHistory: [], // Initialize as empty, can be added later
        primaryComplaint: formData.primaryComplaint,
        referredBy: formData.referredBy,
        status: formData.status as PatientStatus,        notes: formData.notes,
        isActive: true
      };

      // Add optional fields only if they have values (to avoid undefined in Firestore)
      if (formData.insuranceProvider && formData.insuranceProvider.trim()) {
        patientData.insurance = {
          provider: formData.insuranceProvider,
          policyNumber: formData.insurancePolicyNumber || '',
          expiryDate: formData.insuranceExpiryDate || '',
          coverageAmount: formData.insuranceCoverageAmount || ''
        };
      }

      if (formData.assignedPhysiotherapist && formData.assignedPhysiotherapist.trim()) {
        patientData.assignedPhysiotherapist = formData.assignedPhysiotherapist;
      }

      if (editMode && selectedPatient) {
        // Update existing patient
        await updatePatientProfile(selectedPatient.uid, patientData);
        showAlert('success', 'Patient updated successfully');
      } else {
        // Create new patient
        await createPatient(patientData);
        showAlert('success', 'Patient created successfully');
      }
      
      setDialogOpen(false);
      resetForm();
      await loadData(); // Refresh the list
    } catch (error: any) {
      console.error('Error saving patient:', error);
      showAlert('error', error.message || 'Failed to save patient');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePatient = async (patient: PatientProfile) => {
    if (!confirm(`Are you sure you want to delete ${patient.displayName}? This action cannot be undone.`)) {
      return;
    }

    try {
      await deletePatient(patient.uid);
      showAlert('success', 'Patient deleted successfully');
      await loadData(); // Refresh the list
    } catch (error: any) {
      console.error('Error deleting patient:', error);
      showAlert('error', error.message || 'Failed to delete patient');
    }
  };

  // Filter patients based on search term
  const filteredPatients = patientsList.filter(patient =>
    patient.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm)
  );

  // If not admin, show access denied
  if (!isAdmin) {
    return (
      <DashboardLayout title="Patient Management">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            Access Denied. Only administrators can access patient management.
          </Alert>
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Patient Management">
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
            Patient Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddPatient}
            sx={{
              backgroundColor: '#125d60',
              '&:hover': { backgroundColor: '#0e4a4d' },
              borderRadius: 2,
              textTransform: 'none',
              px: 3
            }}
          >
            Add Patient
          </Button>
        </Box>

        {/* Search Bar */}
        <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SearchIcon sx={{ color: '#666' }} />
            <TextField
              fullWidth
              placeholder="Search patients by name, email, patient ID, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              variant="outlined"
              size="small"
            />
          </Box>
        </Paper>

        <Paper elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={40} sx={{ color: '#125d60' }} />
            </Box>
          ) : filteredPatients.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <PersonIcon sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                {searchTerm ? 'No patients found' : 'No patients registered'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {searchTerm ? 'Try adjusting your search terms' : 'Start by adding your first patient'}
              </Typography>
              {!searchTerm && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleAddPatient}
                  sx={{
                    backgroundColor: '#125d60',
                    '&:hover': { backgroundColor: '#0e4a4d' },
                    borderRadius: 2,
                    textTransform: 'none'
                  }}
                >
                  Add First Patient
                </Button>
              )}
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Patient</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Contact</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Details</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Assigned To</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPatients.map((patient) => (
                    <TableRow key={patient.uid} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar
                            src={patient.photoURL}
                            sx={{ width: 40, height: 40 }}
                          >
                            {patient.displayName?.[0]?.toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="medium">
                              {patient.displayName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ID: {patient.patientId}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <EmailIcon fontSize="small" sx={{ color: '#666' }} />
                            {patient.email}
                          </Typography>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PhoneIcon fontSize="small" sx={{ color: '#666' }} />
                            {patient.phone}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            Age: {patient.age || 'N/A'} • {patient.gender}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {patient.bloodGroup} • {patient.maritalStatus}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {patient.assignedPhysiotherapist ? (
                          <Typography variant="body2">
                            {staffList.find(s => s.uid === patient.assignedPhysiotherapist)?.displayName || 'Unknown'}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Not assigned
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={patient.status}
                          size="small"
                          color={
                            patient.status === 'active' ? 'success' : 
                            patient.status === 'inactive' ? 'default' : 'warning'
                          }
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleViewPatient(patient)}
                            sx={{ color: '#125d60' }}
                            title="View Details"
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleEditPatient(patient)}
                            sx={{ color: '#125d60' }}
                            title="Edit Patient"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeletePatient(patient)}
                            sx={{ color: '#d32f2f' }}
                            title="Delete Patient"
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

        {/* Add/Edit Patient Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={() => setDialogOpen(false)}
          maxWidth="lg"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              minHeight: '70vh'
            }
          }}
        >
          <DialogTitle sx={{ 
            pb: 2, 
            px: 4, 
            pt: 3,
            background: 'linear-gradient(135deg, #125d60 0%, #0e4a4d 100%)',
            color: 'white',
            position: 'relative'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ 
                bgcolor: 'rgba(255, 255, 255, 0.2)', 
                width: 48, 
                height: 48 
              }}>
                <PersonIcon sx={{ fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  {editMode ? 'Edit Patient Profile' : 'Add New Patient'}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                  {editMode ? 'Update patient information' : 'Complete all required fields to register a new patient'}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ px: 4, pt: 3 }}>
            <Box>
              <Tabs 
                value={currentTab} 
                onChange={(e, newValue) => setCurrentTab(newValue)}
                sx={{ 
                  borderBottom: 1, 
                  borderColor: 'divider', 
                  mb: 4,
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '1rem',
                    minWidth: 120,
                    '&.Mui-selected': {
                      color: '#125d60'
                    }
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: '#125d60',
                    height: 3,
                    borderRadius: '3px 3px 0 0'
                  }
                }}
              >
                <Tab 
                  icon={<PersonIcon />} 
                  label="Personal Info" 
                  iconPosition="start"
                  sx={{ gap: 1 }}
                />
                <Tab 
                  icon={<MedicalIcon />} 
                  label="Medical Info" 
                  iconPosition="start"
                  sx={{ gap: 1 }}
                />
                <Tab 
                  icon={<EmergencyIcon />} 
                  label="Emergency Contact" 
                  iconPosition="start"
                  sx={{ gap: 1 }}
                />
                <Tab 
                  icon={<WorkIcon />} 
                  label="Insurance" 
                  iconPosition="start"
                  sx={{ gap: 1 }}
                />
              </Tabs>              {/* Personal Information Tab */}
              {currentTab === 0 && (
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <Avatar sx={{ bgcolor: '#e3f2fd', color: '#1565c0' }}>
                        <PersonIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" color="#125d60">
                          Personal Information
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Basic demographic and contact details
                        </Typography>
                      </Box>
                    </Box>                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3 }}>
                      <TextField
                        fullWidth
                        name="firstName"
                        label="First Name"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        variant="outlined"
                        required
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="lastName"
                        label="Last Name"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        variant="outlined"
                        required
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="email"
                        label="Email Address"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        variant="outlined"
                        required
                        InputProps={{
                          startAdornment: (
                            <EmailIcon sx={{ color: '#666', mr: 1 }} />
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="phone"
                        label="Phone Number"
                        value={formData.phone}
                        onChange={handleInputChange}
                        variant="outlined"
                        required
                        InputProps={{
                          startAdornment: (
                            <PhoneIcon sx={{ color: '#666', mr: 1 }} />
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="dateOfBirth"
                        label="Date of Birth"
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                        variant="outlined"
                        required
                        InputLabelProps={{ shrink: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <FormControl fullWidth variant="outlined">
                        <InputLabel sx={{ color: '#666' }}>Gender</InputLabel>
                        <Select
                          value={formData.gender}
                          onChange={(e) => handleSelectChange('gender', e.target.value)}
                          label="Gender"
                          sx={{
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }}
                        >
                          <MenuItem value="Male">👨 Male</MenuItem>
                          <MenuItem value="Female">👩 Female</MenuItem>
                          <MenuItem value="Other">🧑 Other</MenuItem>
                        </Select>
                      </FormControl>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel sx={{ color: '#666' }}>Blood Group</InputLabel>
                        <Select
                          value={formData.bloodGroup}
                          onChange={(e) => handleSelectChange('bloodGroup', e.target.value)}
                          label="Blood Group"
                          sx={{
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }}
                        >
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map(bg => (
                            <MenuItem key={bg} value={bg}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <BloodIcon sx={{ fontSize: 18, color: '#d32f2f' }} />
                                {bg}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel sx={{ color: '#666' }}>Marital Status</InputLabel>
                        <Select
                          value={formData.maritalStatus}
                          onChange={(e) => handleSelectChange('maritalStatus', e.target.value)}
                          label="Marital Status"
                          sx={{
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }}
                        >
                          {[
                            { value: 'Single', emoji: '👤' },
                            { value: 'Married', emoji: '💑' },
                            { value: 'Divorced', emoji: '💔' },
                            { value: 'Widowed', emoji: '🖤' }
                          ].map(status => (
                            <MenuItem key={status.value} value={status.value}>
                              {status.emoji} {status.value}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <TextField
                        fullWidth
                        name="occupation"
                        label="Occupation"
                        value={formData.occupation}
                        onChange={handleInputChange}
                        variant="outlined"
                        InputProps={{
                          startAdornment: (
                            <WorkIcon sx={{ color: '#666', mr: 1 }} />
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <FormControl fullWidth variant="outlined">
                        <InputLabel sx={{ color: '#666' }}>Status</InputLabel>
                        <Select
                          value={formData.status}
                          onChange={(e) => handleSelectChange('status', e.target.value)}
                          label="Status"
                          sx={{
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }}
                        >
                          <MenuItem value="active">
                            <Chip label="Active" color="success" size="small" sx={{ mr: 1 }} />
                            Active
                          </MenuItem>
                          <MenuItem value="inactive">
                            <Chip label="Inactive" color="default" size="small" sx={{ mr: 1 }} />
                            Inactive
                          </MenuItem>
                          <MenuItem value="discharged">
                            <Chip label="Discharged" color="warning" size="small" sx={{ mr: 1 }} />
                            Discharged
                          </MenuItem>
                        </Select>
                      </FormControl>                    </Box>
                    <TextField
                      fullWidth
                      name="address"
                      label="Complete Address"
                      value={formData.address}
                      onChange={handleInputChange}
                      variant="outlined"
                      multiline
                      rows={3}
                      placeholder="Enter full address including street, city, state, and postal code"
                      sx={{
                        mt: 3,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#125d60'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#125d60'
                          }
                        }
                      }}
                    />
                  </CardContent>
                </Card>
              )}              {/* Medical Information Tab */}
              {currentTab === 1 && (
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <Avatar sx={{ bgcolor: '#ffebee', color: '#c62828' }}>
                        <MedicalIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" color="#125d60">
                          Medical Information
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Patient's medical history and treatment details
                        </Typography>
                      </Box>
                    </Box>                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3 }}>
                      <TextField
                        fullWidth
                        name="primaryComplaint"
                        label="Primary Complaint / Chief Concern"
                        value={formData.primaryComplaint}
                        onChange={handleInputChange}
                        variant="outlined"
                        multiline
                        rows={4}
                        placeholder="Describe the main health concern or symptoms that brought the patient to seek treatment..."
                        sx={{
                          gridColumn: '1 / -1',
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="referredBy"
                        label="Referred By"
                        value={formData.referredBy}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="Doctor's name or healthcare facility"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <FormControl fullWidth variant="outlined">
                        <InputLabel sx={{ color: '#666' }}>Assigned Physiotherapist</InputLabel>
                        <Select
                          value={formData.assignedPhysiotherapist}
                          onChange={(e) => handleSelectChange('assignedPhysiotherapist', e.target.value)}
                          label="Assigned Physiotherapist"
                          sx={{
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }}
                        >
                          <MenuItem value="">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, opacity: 0.7 }}>
                              <PersonIcon sx={{ fontSize: 18 }} />
                              Not Assigned
                            </Box>
                          </MenuItem>
                          {staffList.map(staff => (
                            <MenuItem key={staff.uid} value={staff.uid}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Avatar 
                                  src={staff.photoURL} 
                                  sx={{ width: 24, height: 24 }}
                                >
                                  {staff.displayName?.charAt(0)}
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" fontWeight="medium">
                                    {staff.displayName}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {staff.role}
                                  </Typography>
                                </Box>
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>                    </Box>
                    <TextField
                      fullWidth
                      name="notes"
                      label="Additional Notes & Observations"
                      value={formData.notes}
                      onChange={handleInputChange}
                      variant="outlined"
                      multiline
                      rows={4}
                      placeholder="Any additional medical history, allergies, medications, or special considerations..."
                      sx={{
                        mt: 3,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#125d60'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#125d60'
                          }
                        }
                      }}
                    />
                  </CardContent>
                </Card>
              )}              {/* Emergency Contact Tab */}
              {currentTab === 2 && (
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <Avatar sx={{ bgcolor: '#fff3e0', color: '#ef6c00' }}>
                        <EmergencyIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" color="#125d60">
                          Emergency Contact Information
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Primary contact person in case of emergency
                        </Typography>
                      </Box>
                    </Box>                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                      gap: 3 
                    }}>
                      <TextField
                        fullWidth
                        name="emergencyContactName"
                        label="Emergency Contact Name"
                        value={formData.emergencyContactName}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="Full name of emergency contact"
                        InputProps={{
                          startAdornment: (
                            <PersonIcon sx={{ color: '#666', mr: 1 }} />
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <FormControl fullWidth variant="outlined">
                        <InputLabel sx={{ color: '#666' }}>Relationship</InputLabel>
                        <Select
                          value={formData.emergencyContactRelationship}
                          onChange={(e) => handleSelectChange('emergencyContactRelationship', e.target.value)}
                          label="Relationship"
                          sx={{
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }}
                        >
                          {[
                            { value: 'Spouse', emoji: '💑' },
                            { value: 'Parent', emoji: '👨‍👩‍👧‍👦' },
                            { value: 'Child', emoji: '👶' },
                            { value: 'Sibling', emoji: '👫' },
                            { value: 'Friend', emoji: '👥' },
                            { value: 'Guardian', emoji: '🛡️' },
                            { value: 'Other', emoji: '👤' }
                          ].map(rel => (
                            <MenuItem key={rel.value} value={rel.value}>
                              {rel.emoji} {rel.value}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <TextField
                        fullWidth
                        name="emergencyContactPhone"
                        label="Emergency Contact Phone"
                        value={formData.emergencyContactPhone}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="Mobile or landline number"
                        InputProps={{
                          startAdornment: (
                            <PhoneIcon sx={{ color: '#666', mr: 1 }} />
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="emergencyContactEmail"
                        label="Emergency Contact Email"
                        type="email"
                        value={formData.emergencyContactEmail}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="Email address (optional)"
                        InputProps={{
                          startAdornment: (
                            <EmailIcon sx={{ color: '#666', mr: 1 }} />
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                    </Box>
                    <Box sx={{ 
                      mt: 3, 
                      p: 2, 
                      bgcolor: '#fff8e1', 
                      borderRadius: 2,
                      border: '1px solid #ffcc02'
                    }}>
                      <Typography variant="body2" color="#e65100" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EmergencyIcon sx={{ fontSize: 16 }} />
                        <strong>Important:</strong> This contact will be notified in case of medical emergencies or urgent situations.
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              )}              {/* Insurance Tab */}
              {currentTab === 3 && (
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <Avatar sx={{ bgcolor: '#e8f5e8', color: '#2e7d32' }}>
                        <WorkIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" color="#125d60">
                          Insurance Information
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Health insurance and coverage details
                        </Typography>
                      </Box>
                    </Box>                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                      gap: 3 
                    }}>
                      <TextField
                        fullWidth
                        name="insuranceProvider"
                        label="Insurance Provider / Company"
                        value={formData.insuranceProvider}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="e.g., Aetna, Blue Cross, etc."
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="insurancePolicyNumber"
                        label="Policy Number"
                        value={formData.insurancePolicyNumber}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="Insurance policy/member ID"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="insuranceExpiryDate"
                        label="Policy Expiry Date"
                        type="date"
                        value={formData.insuranceExpiryDate}
                        onChange={handleInputChange}
                        variant="outlined"
                        InputLabelProps={{ shrink: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                      <TextField
                        fullWidth
                        name="insuranceCoverageAmount"
                        label="Coverage Amount"
                        value={formData.insuranceCoverageAmount}
                        onChange={handleInputChange}
                        variant="outlined"
                        placeholder="e.g., $50,000 or ₹5,00,000"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#125d60'
                            }
                          }
                        }}
                      />
                    </Box>
                    <Box sx={{ 
                      mt: 3, 
                      p: 2, 
                      bgcolor: '#e3f2fd', 
                      borderRadius: 2,
                      border: '1px solid #2196f3'
                    }}>
                      <Typography variant="body2" color="#1565c0" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <WorkIcon sx={{ fontSize: 16 }} />
                        <strong>Note:</strong> Insurance information is optional but helps with billing and treatment coverage verification.
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              )}            </Box>
          </DialogContent>
          <DialogActions sx={{ 
            p: 4, 
            pt: 2, 
            gap: 2,
            borderTop: '1px solid #e0e0e0',
            backgroundColor: '#fafafa',
            flexDirection: 'column',
            alignItems: 'stretch'
          }}>            {/* Progress Indicator */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Form Completion
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {(() => {
                    const requiredFields = [
                      formData.firstName,
                      formData.lastName,
                      formData.email,
                      formData.phone,
                      formData.dateOfBirth,
                      formData.gender,
                      formData.address
                    ];
                    const optionalFields = [
                      formData.bloodGroup,
                      formData.maritalStatus,
                      formData.occupation,
                      formData.primaryComplaint,
                      formData.emergencyContactName,
                      formData.emergencyContactPhone
                    ];
                    
                    const requiredComplete = requiredFields.filter(field => field && field.trim()).length;
                    const optionalComplete = optionalFields.filter(field => field && field.trim()).length;
                    
                    // Required fields worth 70%, optional worth 30%
                    const requiredWeight = (requiredComplete / requiredFields.length) * 70;
                    const optionalWeight = (optionalComplete / optionalFields.length) * 30;
                    
                    return Math.round(requiredWeight + optionalWeight);
                  })()}%
                </Typography>
              </Box>
              <Box sx={{ 
                width: '100%', 
                height: 6, 
                backgroundColor: '#e0e0e0', 
                borderRadius: 3,
                overflow: 'hidden'
              }}>
                <Box sx={{
                  width: `${(() => {
                    const requiredFields = [
                      formData.firstName,
                      formData.lastName,
                      formData.email,
                      formData.phone,
                      formData.dateOfBirth,
                      formData.gender,
                      formData.address
                    ];
                    const optionalFields = [
                      formData.bloodGroup,
                      formData.maritalStatus,
                      formData.occupation,
                      formData.primaryComplaint,
                      formData.emergencyContactName,
                      formData.emergencyContactPhone
                    ];
                    
                    const requiredComplete = requiredFields.filter(field => field && field.trim()).length;
                    const optionalComplete = optionalFields.filter(field => field && field.trim()).length;
                    
                    const requiredWeight = (requiredComplete / requiredFields.length) * 70;
                    const optionalWeight = (optionalComplete / optionalFields.length) * 30;
                    
                    return Math.round(requiredWeight + optionalWeight);
                  })()}%`,
                  height: '100%',
                  backgroundColor: (() => {
                    const requiredFields = [
                      formData.firstName,
                      formData.lastName,
                      formData.email,
                      formData.phone,
                      formData.dateOfBirth,
                      formData.gender,
                      formData.address
                    ];
                    const requiredComplete = requiredFields.filter(field => field && field.trim()).length;
                    const percentage = (requiredComplete / requiredFields.length) * 100;
                    
                    if (percentage < 50) return '#f44336';
                    if (percentage < 80) return '#ff9800';
                    return '#125d60';
                  })(),
                  transition: 'width 0.3s ease, background-color 0.3s ease'
                }} />
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, width: '100%' }}>
              <Button
                onClick={() => setDialogOpen(false)}
                variant="outlined"
                sx={{ 
                  textTransform: 'none',
                  borderColor: '#ccc',
                  color: '#666',
                  borderRadius: 2,
                  px: 3,
                  '&:hover': {
                    borderColor: '#999',
                    backgroundColor: '#f5f5f5'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                variant="contained"
                disabled={saving}
                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
                sx={{
                  backgroundColor: '#125d60',
                  '&:hover': { backgroundColor: '#0e4a4d' },
                  textTransform: 'none',
                  minWidth: 120,
                  borderRadius: 2,
                  px: 4,
                  py: 1.2,
                  fontWeight: 600,
                  '&:disabled': {
                    backgroundColor: '#ccc'
                  }
                }}
              >
                {saving ? 'Saving...' : (editMode ? 'Update Patient' : 'Create Patient')}
              </Button>
            </Box>          </DialogActions>
        </Dialog>

        {/* View Patient Details Dialog */}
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
                src={viewPatient?.photoURL}
                sx={{ 
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  width: 48, 
                  height: 48 
                }}
              >
                {viewPatient?.displayName?.[0]?.toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  {viewPatient?.displayName}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                  Patient ID: {viewPatient?.patientId} • {viewPatient?.status}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ px: 4, pt: 3 }}>
            {viewPatient && (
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
                        <Typography variant="body1" fontWeight="medium">{viewPatient.displayName}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <EmailIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewPatient.email}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Phone</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PhoneIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewPatient.phone}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Date of Birth</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CalendarIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewPatient.dateOfBirth}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Gender</Typography>
                        <Typography variant="body1">{viewPatient.gender}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Blood Group</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <BloodIcon fontSize="small" sx={{ color: '#d32f2f' }} />
                          {viewPatient.bloodGroup}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Marital Status</Typography>
                        <Typography variant="body1">{viewPatient.maritalStatus}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Occupation</Typography>
                        <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <WorkIcon fontSize="small" sx={{ color: '#666' }} />
                          {viewPatient.occupation || 'Not specified'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary">Address</Typography>
                      <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AddressIcon fontSize="small" sx={{ color: '#666' }} />
                        {viewPatient.address}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                {/* Medical Information Section */}
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <MedicalIcon sx={{ color: '#125d60', fontSize: 24 }} />
                      <Typography variant="h6" fontWeight="bold" sx={{ color: '#125d60' }}>
                        Medical Information
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                      gap: 2 
                    }}>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Assigned Physiotherapist</Typography>
                        <Typography variant="body1">
                          {viewPatient.assignedPhysiotherapist 
                            ? staffList.find(s => s.uid === viewPatient.assignedPhysiotherapist)?.displayName || 'Unknown'
                            : 'Not assigned'
                          }
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Primary Complaint</Typography>
                        <Typography variant="body1">{viewPatient.primaryComplaint || 'Not specified'}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Referred By</Typography>
                        <Typography variant="body1">{viewPatient.referredBy || 'Not specified'}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                        <Chip
                          label={viewPatient.status}
                          size="small"
                          color={
                            viewPatient.status === 'active' ? 'success' : 
                            viewPatient.status === 'inactive' ? 'default' : 'warning'
                          }
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </Box>
                    </Box>
                    {viewPatient.notes && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" color="text.secondary">Notes</Typography>
                        <Typography variant="body1">{viewPatient.notes}</Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>

                {/* Emergency Contact Section */}
                {viewPatient.emergencyContact && (
                  <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <EmergencyIcon sx={{ color: '#125d60', fontSize: 24 }} />
                        <Typography variant="h6" fontWeight="bold" sx={{ color: '#125d60' }}>
                          Emergency Contact
                        </Typography>
                      </Box>
                      <Box sx={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                        gap: 2 
                      }}>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                          <Typography variant="body1">{viewPatient.emergencyContact.name}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Relationship</Typography>
                          <Typography variant="body1">{viewPatient.emergencyContact.relationship}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Phone</Typography>
                          <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PhoneIcon fontSize="small" sx={{ color: '#666' }} />
                            {viewPatient.emergencyContact.phone}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                          <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <EmailIcon fontSize="small" sx={{ color: '#666' }} />
                            {viewPatient.emergencyContact.email || 'Not provided'}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                )}

                {/* Insurance Information Section */}
                {viewPatient.insurance && (
                  <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <WorkIcon sx={{ color: '#125d60', fontSize: 24 }} />
                        <Typography variant="h6" fontWeight="bold" sx={{ color: '#125d60' }}>
                          Insurance Information
                        </Typography>
                      </Box>
                      <Box sx={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                        gap: 2 
                      }}>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Provider</Typography>
                          <Typography variant="body1">{viewPatient.insurance.provider}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Policy Number</Typography>
                          <Typography variant="body1">{viewPatient.insurance.policyNumber || 'Not provided'}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Expiry Date</Typography>
                          <Typography variant="body1">{viewPatient.insurance.expiryDate || 'Not provided'}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">Coverage Amount</Typography>
                          <Typography variant="body1">{viewPatient.insurance.coverageAmount || 'Not provided'}</Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                )}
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
                if (viewPatient) {
                  handleEditPatient(viewPatient);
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
              Edit Patient
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(PatientManagementPage);
