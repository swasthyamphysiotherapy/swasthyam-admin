'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Container,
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
  TextField,
  Avatar,
  Card,
  CardContent,
  Grid,
  Fab
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Assessment as AssessmentIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { withAuth } from '@/components/auth/withAuth';
import { useAuth } from '@/firebase/auth';
import { useUserProfile } from '@/components/context/UserContext';
import { 
  PatientAssessment, 
  PatientProfile,
  UserProfile,
  getAllPatients,
  getRecentAssessments,
  getPatientAssessments,
  deleteAssessment,
  getAllUsers,
  updateAssessment
} from '@/firebase/firestore';

function AssessmentsPage() {
  const { user } = useAuth();
  const { userProfile } = useUserProfile();
  const router = useRouter();
  
  const [assessments, setAssessments] = useState<PatientAssessment[]>([]);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [staffList, setStaffList] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Check if current user is admin or staff
  const isAuthorized = userProfile?.type === 'admin' || userProfile?.type === 'staff';

  useEffect(() => {
    if (!isAuthorized) {
      return;
    }
    loadData();
  }, [isAuthorized]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assessmentsData, patientsData, allStaff] = await Promise.all([
        getRecentAssessments(50), // Get recent 50 assessments
        getAllPatients(),
        getAllUsers()
      ]);
      console.log('assessmentsData:', assessmentsData);
      console.log('patientsData:', patientsData);
      
      // Filter staff for physiotherapists (same pattern as Patient Management)
      const physiotherapists = allStaff.filter(user => 
        user.type === 'staff' && 
        (user.role.includes('Physiotherapist') || user.role === 'Chief Physiotherapist')
      );
      
      setAssessments(assessmentsData);
      setPatients(patientsData);
      setStaffList(physiotherapists);
    } catch (error) {
      console.error('Error loading data:', error);
      showAlert('error', 'Failed to load assessments data');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleStatusChange = async (assessment: PatientAssessment) => {
    const statusOptions: ('draft' | 'completed' | 'reviewed')[] = ['draft', 'completed', 'reviewed'];
    const currentIndex = statusOptions.indexOf(assessment.status);
    const nextStatus = statusOptions[(currentIndex + 1) % statusOptions.length];
    
    try {
      await updateAssessment(assessment.uid, { status: nextStatus });
      showAlert('success', `Assessment status updated to ${nextStatus}`);
      await loadData(); // Refresh the list
    } catch (error: any) {
      console.error('Error updating assessment status:', error);
      showAlert('error', error.message || 'Failed to update assessment status');
    }
  };

  const handleDeleteAssessment = async (assessment: PatientAssessment) => {
    if (!confirm(`Are you sure you want to delete this assessment from ${assessment.assessmentDate}?`)) {
      return;
    }

    try {
      await deleteAssessment(assessment.uid);
      showAlert('success', 'Assessment deleted successfully');
      await loadData(); // Refresh the list
    } catch (error: any) {
      console.error('Error deleting assessment:', error);
      showAlert('error', error.message || 'Failed to delete assessment');
    }
  };

  const getPatientName = (patientId: string) => {
    console.log('Getting name for patientId:', patientId);

    const patient = patients.find(p => p.patientId === patientId);
    console.log('Patient:', patient);

    return patient?.displayName || 'Unknown Patient';
  };

  const getPatientAvatar = (patientId: string) => {
    const patient = patients.find(p => p.patientId === patientId);
    return patient?.photoURL;
  };

  const getPatientAssignedTherapist = (patientId: string) => {
    const patient = patients.find(p => p.patientId === patientId);
    if (patient?.assignedPhysiotherapist) {
      // Use the same pattern as Patient Management: staffList.find(s => s.uid === assignedPhysiotherapist)?.displayName
      return staffList.find(s => s.uid === patient.assignedPhysiotherapist)?.displayName || 'Unknown';
    }
    return 'Not assigned';
  };

  // Filter assessments based on search term
  const filteredAssessments = assessments.filter(assessment =>
    getPatientName(assessment.patientId).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getPatientAssignedTherapist(assessment.patientId).toLowerCase().includes(searchTerm.toLowerCase()) ||
    assessment.diagnosis.some(d => d.toLowerCase().includes(searchTerm.toLowerCase())) ||
    assessment.assessmentType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // If not authorized, show access denied
  if (!isAuthorized) {
    return (
      <DashboardLayout title="Patient Assessments">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            Access Denied. Only administrators and staff can access patient assessments.
          </Alert>
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Patient Assessments">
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

        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AssessmentIcon sx={{ fontSize: 36, color: '#125d60' }} />
              Patient Assessments
            </Typography>            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              Comprehensive physiotherapy assessments and progress tracking
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => router.push('/assessments/create')}
            sx={{
              backgroundColor: '#125d60',
              '&:hover': { backgroundColor: '#0e4a4d' },
              borderRadius: 2,
              textTransform: 'none',
              px: 3,
              py: 1.5
            }}
          >
            New Assessment
          </Button>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Total Assessments
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {assessments.length}
                    </Typography>
                  </Box>
                  <AssessmentIcon sx={{ fontSize: 40, color: '#125d60', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      This Month
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {assessments.filter(a => {
                        const assessmentDate = new Date(a.assessmentDate);
                        const now = new Date();
                        return assessmentDate.getMonth() === now.getMonth() && 
                               assessmentDate.getFullYear() === now.getFullYear();
                      }).length}
                    </Typography>
                  </Box>
                  <ScheduleIcon sx={{ fontSize: 40, color: '#2196f3', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Initial Assessments
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {assessments.filter(a => a.assessmentType === 'initial').length}
                    </Typography>
                  </Box>
                  <PersonIcon sx={{ fontSize: 40, color: '#4caf50', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Progress Reviews
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {assessments.filter(a => a.assessmentType === 'followup' || a.assessmentType === 'progress').length}
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, color: '#ff9800', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Search Bar */}
        <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SearchIcon sx={{ color: '#666' }} />
            <TextField
              fullWidth
              placeholder="Search assessments by patient name, assigned therapist, diagnosis, or assessment type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              variant="outlined"
              size="small"
            />
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              sx={{ 
                borderColor: '#125d60', 
                color: '#125d60',
                textTransform: 'none',
                minWidth: 100
              }}
            >
              Filter
            </Button>
          </Box>
        </Paper>

        {/* Assessments Table */}
        <Paper elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={40} sx={{ color: '#125d60' }} />
            </Box>
          ) : filteredAssessments.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <AssessmentIcon sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                {searchTerm ? 'No assessments found' : 'No assessments available'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {searchTerm ? 'Try adjusting your search terms' : 'Start by creating your first patient assessment'}
              </Typography>              {!searchTerm && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => router.push('/assessments/create')}
                  sx={{
                    backgroundColor: '#125d60',
                    '&:hover': { backgroundColor: '#0e4a4d' },
                    borderRadius: 2,
                    textTransform: 'none'
                  }}
                >
                  Create First Assessment
                </Button>
              )}
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Patient</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Assessment</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Assigned To</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Diagnosis</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAssessments.map((assessment) => (
                    <TableRow key={assessment.uid} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar
                            src={getPatientAvatar(assessment.patientId)}
                            sx={{ width: 40, height: 40 }}
                          >
                            {getPatientName(assessment.patientId)[0]?.toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="medium">
                              {getPatientName(assessment.patientId)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Patient ID: {assessment.patientId.slice(-8)}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {assessment.assessmentType.charAt(0).toUpperCase() + assessment.assessmentType.slice(1)} Assessment
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(assessment.assessmentDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" 
                          color={getPatientAssignedTherapist(assessment.patientId) === 'Not assigned' ? 'text.secondary' : 'text.primary'}
                        >
                          {getPatientAssignedTherapist(assessment.patientId)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          {assessment.diagnosis && assessment.diagnosis.length > 0 && 
                           assessment.diagnosis.some(diag => diag && diag.trim() && diag.trim().length > 0) ? (
                            <>
                              {assessment.diagnosis
                                .filter(diag => diag && diag.trim() && diag.trim().length > 0)
                                .slice(0, 2)
                                .map((diag, index) => (
                                <Chip
                                  key={index}
                                  label={diag}
                                  size="small"
                                  sx={{
                                    backgroundColor: '#e3f2fd',
                                    color: '#1565c0',
                                    fontSize: '0.75rem',
                                    mb: 0.5,
                                    mr: 0.5
                                  }}
                                />
                              ))}
                              {assessment.diagnosis.filter(diag => diag && diag.trim() && diag.trim().length > 0).length > 2 && (
                                <Typography variant="caption" color="text.secondary">
                                  +{assessment.diagnosis.filter(diag => diag && diag.trim() && diag.trim().length > 0).length - 2} more
                                </Typography>
                              )}
                            </>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              N/A
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={assessment.status}
                          size="small"
                          color={
                            assessment.status === 'completed' ? 'success' : 
                            assessment.status === 'reviewed' ? 'primary' : 'default'
                          }
                          onClick={() => handleStatusChange(assessment)}
                          sx={{ 
                            textTransform: 'capitalize',
                            cursor: 'pointer',
                            '&:hover': {
                              opacity: 0.8
                            }
                          }}
                          title="Click to change status: draft → completed → reviewed → draft"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => router.push(`/assessments/${assessment.uid}`)}
                            sx={{ color: '#125d60' }}
                            title="View Assessment"
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => router.push(`/assessments/${assessment.uid}/edit`)}
                            sx={{ color: '#125d60' }}
                            title="Edit Assessment"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteAssessment(assessment)}
                            sx={{ color: '#d32f2f' }}
                            title="Delete Assessment"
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

        {/* Floating Action Button for Mobile */}        <Fab
          color="primary"
          aria-label="add assessment"
          onClick={() => router.push('/assessments/create')}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            backgroundColor: '#125d60',
            '&:hover': { backgroundColor: '#0e4a4d' },
            display: { xs: 'flex', sm: 'none' }
          }}
        >
          <AddIcon />
        </Fab>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(AssessmentsPage);
