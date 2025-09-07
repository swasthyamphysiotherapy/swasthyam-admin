'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Alert,
  CircularProgress,
  Divider,
  IconButton
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Assessment as AssessmentIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { 
  getAssessmentById, 
  updateAssessment, 
  getAllPatients, 
  getAllStaff,
  PatientAssessment 
} from '@/firebase/firestore';
import { useAuth } from '@/firebase/auth';
import { withAuth } from '@/components/auth/withAuth';

interface EditAssessmentForm {
  patientId: string;
  patientName: string;
  assessmentType: string;
  assessmentDate: string;
  primaryComplaint: string;
  diagnosis: string[];
  status: 'draft' | 'completed' | 'reviewed';
  therapistId: string;
  therapistName: string;
  chiefComplaint: string;
  historyOfPresentIllness: string;
  clinicalImpression: string;
  prognosis: string;
  expectedOutcomes: string;
  nextAssessmentDate: string;
}

function EditAssessmentPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const assessmentId = params?.uid as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assessment, setAssessment] = useState<PatientAssessment | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [currentTab, setCurrentTab] = useState(0);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; message: string } | null>(null);

  const [formData, setFormData] = useState<EditAssessmentForm>({
    patientId: '',
    patientName: '',
    assessmentType: 'initial',
    assessmentDate: '',
    primaryComplaint: '',
    diagnosis: [],
    status: 'draft',
    therapistId: '',
    therapistName: '',
    chiefComplaint: '',
    historyOfPresentIllness: '',
    clinicalImpression: '',
    prognosis: '',
    expectedOutcomes: '',
    nextAssessmentDate: ''
  });

  useEffect(() => {
    if (assessmentId) {
      loadAssessmentData();
    }
  }, [assessmentId]);

  const loadAssessmentData = async () => {
    try {
      setLoading(true);
      const [assessmentData, patientsData, staffData] = await Promise.all([
        getAssessmentById(assessmentId),
        getAllPatients(),
        getAllStaff()
      ]);

      if (!assessmentData) {
        showAlert('error', 'Assessment not found');
        router.push('/assessments');
        return;
      }

      setAssessment(assessmentData);
      setPatients(patientsData);
      setStaff(staffData);

      // Populate form with existing data
      const patient = patientsData.find(p => p.patientId === assessmentData.patientId);
      
      setFormData({
        patientId: assessmentData.patientId,
        patientName: patient?.displayName || 'Unknown Patient',
        assessmentType: assessmentData.assessmentType,
        assessmentDate: assessmentData.assessmentDate,
        primaryComplaint: assessmentData.chiefComplaint || '',
        diagnosis: assessmentData.diagnosis || [],
        status: assessmentData.status,
        therapistId: assessmentData.therapistId,
        therapistName: assessmentData.therapistName,
        chiefComplaint: assessmentData.chiefComplaint || '',
        historyOfPresentIllness: assessmentData.historyOfPresentIllness || '',
        clinicalImpression: assessmentData.clinicalImpression || '',
        prognosis: assessmentData.prognosis || '',
        expectedOutcomes: assessmentData.expectedOutcomes || '',
        nextAssessmentDate: assessmentData.nextAssessmentDate || ''
      });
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

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!assessment) return;

    setSaving(true);
    try {
      const updateData: Partial<PatientAssessment> = {
        assessmentType: formData.assessmentType as any,
        assessmentDate: formData.assessmentDate,
        chiefComplaint: formData.chiefComplaint,
        historyOfPresentIllness: formData.historyOfPresentIllness,
        diagnosis: formData.diagnosis,
        status: formData.status,
        clinicalImpression: formData.clinicalImpression,
        prognosis: formData.prognosis,
        expectedOutcomes: formData.expectedOutcomes,
        nextAssessmentDate: formData.nextAssessmentDate,
        therapistId: formData.therapistId,
        therapistName: formData.therapistName
      };

      await updateAssessment(assessment.uid, updateData);
      showAlert('success', 'Assessment updated successfully!');
      
      setTimeout(() => {
        router.push('/assessments');
      }, 2000);
    } catch (error) {
      console.error('Error updating assessment:', error);
      showAlert('error', 'Failed to update assessment');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push('/assessments');
  };

  const tabs = [
    { label: 'Basic Info', icon: <PersonIcon /> },
    { label: 'Assessment', icon: <AssessmentIcon /> },
    { label: 'Diagnosis & Plan', icon: <EditIcon /> }
  ];

  if (loading) {
    return (
      <DashboardLayout title="Edit Assessment">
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
      <DashboardLayout title="Edit Assessment">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Alert severity="error">Assessment not found</Alert>
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Edit Assessment">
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <IconButton 
            onClick={handleCancel}
            sx={{ color: '#125d60' }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <EditIcon sx={{ fontSize: 36, color: '#125d60' }} />
              Edit Assessment
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Update assessment for {formData.patientName}
            </Typography>
          </Box>
        </Box>

        <Paper elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {/* Tabs */}
          <Tabs 
            value={currentTab} 
            onChange={(e, newValue) => setCurrentTab(newValue)}
            sx={{ 
              borderBottom: 1, 
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                minWidth: 140,
                '&.Mui-selected': {
                  color: '#125d60'
                }
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#125d60',
                height: 3
              }
            }}
          >
            {tabs.map((tab, index) => (
              <Tab 
                key={index}
                icon={tab.icon} 
                label={tab.label} 
                iconPosition="start"
                sx={{ gap: 1 }}
              />
            ))}
          </Tabs>

          {/* Tab Content */}
          <Box sx={{ p: 4 }}>
            {/* Basic Info Tab */}
            {currentTab === 0 && (
              <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 3 }}>
                    Basic Information
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Patient Name"
                        value={formData.patientName}
                        InputProps={{ readOnly: true }}
                        variant="outlined"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: '#f5f5f5'
                          }
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel>Assessment Type</InputLabel>
                        <Select
                          value={formData.assessmentType}
                          onChange={(e) => handleInputChange('assessmentType', e.target.value)}
                          label="Assessment Type"
                        >
                          <MenuItem value="initial">Initial Assessment</MenuItem>
                          <MenuItem value="followup">Follow-up Assessment</MenuItem>
                          <MenuItem value="progress">Progress Assessment</MenuItem>
                          <MenuItem value="discharge">Discharge Assessment</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Assessment Date"
                        type="date"
                        value={formData.assessmentDate}
                        onChange={(e) => handleInputChange('assessmentDate', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth variant="outlined">
                        <InputLabel>Status</InputLabel>
                        <Select
                          value={formData.status}
                          onChange={(e) => handleInputChange('status', e.target.value)}
                          label="Status"
                        >
                          <MenuItem value="draft">Draft</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                          <MenuItem value="reviewed">Reviewed</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Chief Complaint"
                        value={formData.chiefComplaint}
                        onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Primary complaint or chief concern..."
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}

            {/* Assessment Tab */}
            {currentTab === 1 && (
              <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 3 }}>
                    Assessment Details
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="History of Present Illness"
                        value={formData.historyOfPresentIllness}
                        onChange={(e) => handleInputChange('historyOfPresentIllness', e.target.value)}
                        multiline
                        rows={4}
                        placeholder="Detailed history of the current condition..."
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Clinical Impression"
                        value={formData.clinicalImpression}
                        onChange={(e) => handleInputChange('clinicalImpression', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Clinical findings and impressions..."
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Diagnosis (comma-separated)"
                        value={formData.diagnosis.join(', ')}
                        onChange={(e) => handleInputChange('diagnosis', e.target.value.split(',').map(d => d.trim()).filter(d => d))}
                        placeholder="Enter diagnoses separated by commas..."
                        helperText="Separate multiple diagnoses with commas"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}

            {/* Diagnosis & Plan Tab */}
            {currentTab === 2 && (
              <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" fontWeight="bold" color="#125d60" sx={{ mb: 3 }}>
                    Diagnosis & Treatment Plan
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Prognosis"
                        value={formData.prognosis}
                        onChange={(e) => handleInputChange('prognosis', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Patient prognosis and outlook..."
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Expected Outcomes"
                        value={formData.expectedOutcomes}
                        onChange={(e) => handleInputChange('expectedOutcomes', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Expected treatment outcomes and goals..."
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Next Assessment Date"
                        type="date"
                        value={formData.nextAssessmentDate}
                        onChange={(e) => handleInputChange('nextAssessmentDate', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, p: 3, borderTop: '1px solid #e0e0e0' }}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              startIcon={<CancelIcon />}
              sx={{
                borderColor: '#666',
                color: '#666',
                '&:hover': {
                  borderColor: '#444',
                  backgroundColor: 'rgba(0, 0, 0, 0.04)'
                }
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              sx={{
                backgroundColor: '#125d60',
                '&:hover': { backgroundColor: '#0e4a4d' },
                borderRadius: 2,
                textTransform: 'none',
                px: 3
              }}
            >
              {saving ? 'Updating...' : 'Update Assessment'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </DashboardLayout>
  );
}

export default withAuth(EditAssessmentPage);