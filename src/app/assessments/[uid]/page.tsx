'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  IconButton,
  Avatar
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Assessment as AssessmentIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as MedicalIcon
} from '@mui/icons-material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { 
  getAssessmentById, 
  getAllPatients,
  PatientAssessment 
} from '@/firebase/firestore';
import { withAuth } from '@/components/auth/withAuth';

function ViewAssessmentPage() {
  const router = useRouter();
  const params = useParams();
  const assessmentId = params?.uid as string;
  
  const [loading, setLoading] = useState(true);
  const [assessment, setAssessment] = useState<PatientAssessment | null>(null);
  const [patient, setPatient] = useState<any>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; message: string } | null>(null);

  useEffect(() => {
    if (assessmentId) {
      loadAssessmentData();
    }
  }, [assessmentId]);

  const loadAssessmentData = async () => {
    try {
      setLoading(true);
      const [assessmentData, patientsData] = await Promise.all([
        getAssessmentById(assessmentId),
        getAllPatients()
      ]);

      if (!assessmentData) {
        showAlert('error', 'Assessment not found');
        router.push('/assessments');
        return;
      }

      setAssessment(assessmentData);
      const foundPatient = patientsData.find(p => p.patientId === assessmentData.patientId);
      setPatient(foundPatient);
    } catch (error) {
      console.error('Error loading assessment:', error);
      showAlert('error', 'Failed to load assessment data');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleEdit = () => {
    router.push(`/assessments/${assessmentId}/edit`);
  };

  const handleBack = () => {
    router.push('/assessments');
  };

  if (loading) {
    return (
      <DashboardLayout title="View Assessment">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <CircularProgress size={60} sx={{ color: '#125d60' }} />
          </Box>
        </Container>
      </DashboardLayout>
    );
  }

  if (!assessment) {
    return (
      <DashboardLayout title="View Assessment">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Alert severity="error">Assessment not found</Alert>
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="View Assessment">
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

        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton 
              onClick={handleBack}
              sx={{ color: '#125d60' }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box>
              <Typography variant="h4" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <VisibilityIcon sx={{ fontSize: 36, color: '#125d60' }} />
                Assessment Details
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {patient?.displayName || 'Unknown Patient'}
              </Typography>
            </Box>
          </Box>
          
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={handleEdit}
            sx={{
              backgroundColor: '#125d60',
              '&:hover': { backgroundColor: '#0e4a4d' },
              borderRadius: 2,
              textTransform: 'none',
              px: 3
            }}
          >
            Edit Assessment
          </Button>
        </Box>

        <Grid container spacing={3}>
          {/* Patient Information */}
          <Grid item xs={12} md={6}>
            <Card elevation={1} sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar sx={{ bgcolor: '#e3f2fd', color: '#1565c0' }}>
                    <PersonIcon />
                  </Avatar>
                  <Typography variant="h6" fontWeight="bold" color="#125d60">
                    Patient Information
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar
                    src={patient?.photoURL}
                    sx={{ width: 50, height: 50 }}
                  >
                    {patient?.displayName?.[0]?.toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight="medium">
                      {patient?.displayName || 'Unknown Patient'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ID: {assessment.patientId}
                    </Typography>
                  </Box>
                </Box>
                
                {patient && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Email:</strong> {patient.email}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Phone:</strong> {patient.phone}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Age:</strong> {patient.age || 'N/A'} • <strong>Gender:</strong> {patient.gender}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Assessment Overview */}
          <Grid item xs={12} md={6}>
            <Card elevation={1} sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar sx={{ bgcolor: '#fff3e0', color: '#f57c00' }}>
                    <AssessmentIcon />
                  </Avatar>
                  <Typography variant="h6" fontWeight="bold" color="#125d60">
                    Assessment Overview
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <CalendarIcon sx={{ fontSize: 18, color: '#666' }} />
                  <Typography variant="body2">
                    <strong>Date:</strong> {new Date(assessment.assessmentDate).toLocaleDateString()}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Type:</strong> {assessment.assessmentType.charAt(0).toUpperCase() + assessment.assessmentType.slice(1)} Assessment
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">
                      <strong>Status:</strong>
                    </Typography>
                    <Chip
                      label={assessment.status}
                      size="small"
                      color={
                        assessment.status === 'completed' ? 'success' : 
                        assessment.status === 'reviewed' ? 'primary' : 'default'
                      }
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </Box>
                </Box>
                
                <Typography variant="body2">
                  <strong>Therapist:</strong> {assessment.therapistName || 'Not assigned'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Chief Complaint */}
          <Grid item xs={12}>
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 2 }}>
                  Chief Complaint
                </Typography>
                <Typography variant="body1">
                  {assessment.chiefComplaint || 'No chief complaint recorded'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* History */}
          {assessment.historyOfPresentIllness && (
            <Grid item xs={12}>
              <Card elevation={1} sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 2 }}>
                    History of Present Illness
                  </Typography>
                  <Typography variant="body1">
                    {assessment.historyOfPresentIllness}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Diagnosis */}
          <Grid item xs={12} md={6}>
            <Card elevation={1} sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ bgcolor: '#ffebee', color: '#c62828' }}>
                    <MedicalIcon />
                  </Avatar>
                  <Typography variant="h6" fontWeight="bold" color="#125d60">
                    Diagnosis
                  </Typography>
                </Box>
                
                {assessment.diagnosis && assessment.diagnosis.length > 0 ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {assessment.diagnosis.map((diag, index) => (
                      <Chip
                        key={index}
                        label={diag}
                        size="small"
                        sx={{
                          backgroundColor: '#e3f2fd',
                          color: '#1565c0'
                        }}
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No diagnosis recorded
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Clinical Impression */}
          {assessment.clinicalImpression && (
            <Grid item xs={12} md={6}>
              <Card elevation={1} sx={{ borderRadius: 2, height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 2 }}>
                    Clinical Impression
                  </Typography>
                  <Typography variant="body1">
                    {assessment.clinicalImpression}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Prognosis */}
          {assessment.prognosis && (
            <Grid item xs={12}>
              <Card elevation={1} sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 2 }}>
                    Prognosis
                  </Typography>
                  <Typography variant="body1">
                    {assessment.prognosis}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Expected Outcomes */}
          {assessment.expectedOutcomes && (
            <Grid item xs={12}>
              <Card elevation={1} sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 2 }}>
                    Expected Outcomes
                  </Typography>
                  <Typography variant="body1">
                    {assessment.expectedOutcomes}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Next Assessment */}
          {assessment.nextAssessmentDate && (
            <Grid item xs={12}>
              <Card elevation={1} sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 2 }}>
                    Next Assessment
                  </Typography>
                  <Typography variant="body1">
                    Scheduled for: {new Date(assessment.nextAssessmentDate).toLocaleDateString()}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(ViewAssessmentPage);