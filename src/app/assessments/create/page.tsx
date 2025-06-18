'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  Chip,
  Alert,
  LinearProgress,
  Slider,
  Rating,
  Switch,
  FormControlLabel,
  RadioGroup,
  Radio,
  Checkbox,
  FormGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import MuscleStrengthTestComponent from '@/components/assessment/MuscleStrengthTest';
import SpecialTestsPanelComponent from '@/components/assessment/SpecialTestsPanel';
import FunctionalAssessmentComponent from '@/components/assessment/FunctionalAssessment';
import PosturalAssessmentComponent from '@/components/assessment/PosturalAssessment';
import GaitAnalysisComponent from '@/components/assessment/GaitAnalysis';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Assessment as AssessmentIcon,
  Accessibility as AccessibilityIcon,
  Timeline as TimelineIcon,
  Healing as HealingIcon,
  Psychology as PsychologyIcon,
  DirectionsWalk as WalkIcon,
  FitnessCenter as FitnessIcon,
  Straighten as MeasureIcon,
  TouchApp as TouchIcon,
  Visibility as EyeIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { createAssessment, getAllPatients, getAllStaff } from '@/firebase/firestore';
import { useAuth } from '@/firebase/auth';
import BodyDiagram from '@/components/assessment/BodyDiagram';
// Temporarily commented out until components are available
// import ROMAssessment from '@/components/assessment/ROMAssessment';
// import MuscleStrengthTest from '@/components/assessment/MuscleStrengthTest';
// import SpecialTestsPanel from '@/components/assessment/SpecialTestsPanel';
// import FunctionalAssessment from '@/components/assessment/FunctionalAssessment';
// import PosturalAssessment from '@/components/assessment/PosturalAssessment';
// import GaitAnalysis from '@/components/assessment/GaitAnalysis';
// import TreatmentGoals from '@/components/assessment/TreatmentGoals';

interface PatientAssessmentForm {
  patientId: string;
  patientName: string;
  assessmentType: string;
  primaryComplaint: string;
  historyOfPresentIllness: string;
  painAssessment: {
    intensity: number;
    character: string;
    location: string[];
    aggravatingFactors: string[];
    relievingFactors: string[];
    onsetDate: string;
    duration: string;
    frequency: string;
  };
  observationalAssessment: {
    generalAppearance: string;
    posture: string;
    gait: string;
    assistiveDevices: string[];
    mood: string;
    cooperation: string;
  };
  bodyRegions: {
    [key: string]: {
      painLevel: number;
      symptoms: string[];
      notes: string;
    };
  };
  rangeOfMotion: {
    [joint: string]: {
      active: { flexion: number; extension: number; abduction?: number; adduction?: number; rotation?: number; };
      passive: { flexion: number; extension: number; abduction?: number; adduction?: number; rotation?: number; };
      painOnMovement: boolean;
      endFeel: string;
      notes: string;
    };
  };
  muscleStrength: {
    [muscle: string]: {
      grade: number;
      notes: string;
      compensation: boolean;
    };
  };
  specialTests: {
    [test: string]: {
      result: 'positive' | 'negative' | 'inconclusive';
      notes: string;
      painLevel: number;
    };
  };
  functionalAssessment: {
    adl: {
      [activity: string]: {
        independence: 'independent' | 'modified-independent' | 'supervised' | 'minimal-assist' | 'moderate-assist' | 'maximal-assist' | 'dependent';
        notes: string;
      };
    };
    mobility: {
      bedMobility: string;
      transfers: string;
      ambulation: string;
      balance: string;
      endurance: string;
    };
  };
  posturalAssessment: {
    static: {
      anteriorView: {
        headPosition: string;
        shoulderLevel: string;
        armPosition: string;
        chestSymmetry: string;
        ribcagePosition: string;
        pelvisLevel: string;
        hipLevel: string;
        kneePosition: string;
        anklePosition: string;
        footPosition: string;
        notes: string;
      };
      posteriorView: {
        headPosition: string;
        neckCurvature: string;
        shoulderLevel: string;
        scapulaPosition: string;
        spinalAlignment: string;
        pelvisLevel: string;
        glutealFolds: string;
        legAlignment: string;
        calfSymmetry: string;
        heelPosition: string;
        notes: string;
      };
      lateralView: {
        headForwardPosture: string;
        cervicalLordosis: string;
        thoracicKyphosis: string;
        lumbarLordosis: string;
        pelvisPosition: string;
        kneePosition: string;
        anklePosition: string;
        overallAlignment: string;
        notes: string;
      };
    };
    dynamic: {
      forwardBending: string;
      backwardBending: string;
      sideBending: string;
      rotation: string;
      squatting: string;
      oneFootStanding: string;
      reachingOverhead: string;
      notes: string;
    };
    deviations: Array<{
      region: string;
      deviation: string;
      severity: 'mild' | 'moderate' | 'severe';
      compensations: string[];
      functionalImpact: string;
    }>;
    photoDocumentation: Array<{
      view: string;
      description: string;
      findings: string;
    }>;
  };
  gaitAnalysis: {
    observational: {
      assistiveDevices: string[];
      gaitPattern: string;
      cadence: number;
      velocity: string;
      stepLength: {
        left: number;
        right: number;
        symmetry: string;
      };
      strideLength: {
        left: number;
        right: number;
        symmetry: string;
      };
      baseOfSupport: string;
      armSwing: {
        left: string;
        right: string;
        symmetry: string;
      };
    };
    stancePhase: {
      initialContact: { left: string; right: string; notes: string; };
      loadingResponse: { left: string; right: string; notes: string; };
      midStance: { left: string; right: string; notes: string; };
      terminalStance: { left: string; right: string; notes: string; };
      preSwing: { left: string; right: string; notes: string; };
    };
    swingPhase: {
      initialSwing: { left: string; right: string; notes: string; };
      midSwing: { left: string; right: string; notes: string; };
      terminalSwing: { left: string; right: string; notes: string; };
    };
    deviations: Array<{
      phase: string;
      deviation: string;
      bodySegment: string;
      severity: 'mild' | 'moderate' | 'severe';
      compensations: string[];
      possibleCauses: string[];
    }>;
    functionalTests: {
      tenMeterWalk: { time: number; assistiveDevice: string; observations: string; };
      tugTest: { time: number; observations: string; riskLevel: string; };
      dynamicBalance: { walkingWhileTalking: string; obstacleNavigation: string; directionChanges: string; };
      endurance: {
        sixMinuteWalk: {
          distance: number;
          heartRate: { resting: number; peak: number; recovery: number; };
          breathlessness: number;
          fatigue: number;
          observations: string;
        };
      };
    };
    environmentalFactors: { surfaces: string[]; lighting: string; distractions: string; weather: string; footwear: string; };
    recommendations: {
      assistiveDevices: string[];
      gaitTraining: string[];
      strengthening: string[];
      balanceTraining: string[];
      environmentalModifications: string[];
    };
  };
  neurologicalAssessment: {
    reflexes: { [reflex: string]: string };
    sensation: { [area: string]: string };
    coordination: string;
    balance: string;
    cognition: string;
  };
  cardiovascularAssessment: {
    restingVitals: {
      heartRate: number;
      bloodPressure: string;
      respiratoryRate: number;
      oxygenSaturation: number;
    };
    exerciseResponse: string;
    endurance: string;
  };  treatmentGoals: {
    shortTermGoals: Array<{
      goal: string;
      timeframe: string;
      measurable: string;
      priority: 'high' | 'medium' | 'low';
      category: string;
      status: 'not-started' | 'in-progress' | 'achieved' | 'modified';
    }>;
    longTermGoals: Array<{
      goal: string;
      timeframe: string;
      measurable: string;
      priority: 'high' | 'medium' | 'low';
      category: string;
      status: 'not-started' | 'in-progress' | 'achieved' | 'modified';
    }>;
  };  treatmentPlan: {
    interventions: Array<{
      intervention: string;
      frequency: string;
      duration: string;
      rationale: string;
      progressIndicators: string[];
    }>;
    frequency: string;
    duration: string;
    precautions: string[];
    contraindications: string[];
    homeExerciseProgram: Array<{
      exercise: string;
      sets: number;
      reps: string;
      frequency: string;
      instructions: string;
      progressions: string[];
    }>;
  };
  diagnosis: {
    primary: string;
    secondary: string[];
    icdCodes: string[];
    bodyStructures: string[];
    bodyFunctions: string[];
    activityLimitations: string[];
    participationRestrictions: string[];
  };
  prognosis: {
    overall: string;
    timeframe: string;
    factors: {
      positive: string[];
      negative: string[];
    };
    expectedOutcomes: string[];
  };
  dischargeCriteria: string[];
  followUpPlan: string;
  nextAppointment: string;
  assessorId: string;
  assessorName: string;
}

export default function CreateAssessmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState(0);
  const [patients, setPatients] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; message: string } | null>(null);

  const [formData, setFormData] = useState<PatientAssessmentForm>({
    patientId: searchParams?.get('patientId') || '',
    patientName: '',
    assessmentType: 'initial',
    primaryComplaint: '',
    historyOfPresentIllness: '',
    painAssessment: {
      intensity: 0,
      character: '',
      location: [],
      aggravatingFactors: [],
      relievingFactors: [],
      onsetDate: '',
      duration: '',
      frequency: ''
    },
    observationalAssessment: {
      generalAppearance: '',
      posture: '',
      gait: '',
      assistiveDevices: [],
      mood: '',
      cooperation: ''
    },
    bodyRegions: {},
    rangeOfMotion: {},
    muscleStrength: {},
    specialTests: {},    functionalAssessment: {
      adl: {},
      mobility: {
        bedMobility: '',
        transfers: '',
        ambulation: '',
        balance: '',
        endurance: ''
      }
    },
    posturalAssessment: {
      static: {
        anteriorView: {
          headPosition: '',
          shoulderLevel: '',
          armPosition: '',
          chestSymmetry: '',
          ribcagePosition: '',
          pelvisLevel: '',
          hipLevel: '',
          kneePosition: '',
          anklePosition: '',
          footPosition: '',
          notes: ''
        },
        posteriorView: {
          headPosition: '',
          neckCurvature: '',
          shoulderLevel: '',
          scapulaPosition: '',
          spinalAlignment: '',
          pelvisLevel: '',
          glutealFolds: '',
          legAlignment: '',
          calfSymmetry: '',
          heelPosition: '',
          notes: ''
        },
        lateralView: {
          headForwardPosture: '',
          cervicalLordosis: '',
          thoracicKyphosis: '',
          lumbarLordosis: '',
          pelvisPosition: '',
          kneePosition: '',
          anklePosition: '',
          overallAlignment: '',
          notes: ''
        }
      },
      dynamic: {
        forwardBending: '',
        backwardBending: '',
        sideBending: '',
        rotation: '',
        squatting: '',
        oneFootStanding: '',
        reachingOverhead: '',
        notes: ''
      },
      deviations: [],
      photoDocumentation: []
    },
    gaitAnalysis: {
      observational: {
        assistiveDevices: [],
        gaitPattern: '',
        cadence: 0,
        velocity: '',
        stepLength: { left: 0, right: 0, symmetry: '' },
        strideLength: { left: 0, right: 0, symmetry: '' },
        baseOfSupport: '',
        armSwing: { left: '', right: '', symmetry: '' }
      },
      stancePhase: {
        initialContact: { left: '', right: '', notes: '' },
        loadingResponse: { left: '', right: '', notes: '' },
        midStance: { left: '', right: '', notes: '' },
        terminalStance: { left: '', right: '', notes: '' },
        preSwing: { left: '', right: '', notes: '' }
      },
      swingPhase: {
        initialSwing: { left: '', right: '', notes: '' },
        midSwing: { left: '', right: '', notes: '' },
        terminalSwing: { left: '', right: '', notes: '' }
      },
      deviations: [],
      functionalTests: {
        tenMeterWalk: { time: 0, assistiveDevice: '', observations: '' },
        tugTest: { time: 0, observations: '', riskLevel: '' },
        dynamicBalance: { walkingWhileTalking: '', obstacleNavigation: '', directionChanges: '' },
        endurance: {
          sixMinuteWalk: {
            distance: 0,
            heartRate: { resting: 0, peak: 0, recovery: 0 },
            breathlessness: 0,
            fatigue: 0,
            observations: ''
          }
        }
      },
      environmentalFactors: { surfaces: [], lighting: '', distractions: '', weather: '', footwear: '' },
      recommendations: {
        assistiveDevices: [],
        gaitTraining: [],
        strengthening: [],
        balanceTraining: [],
        environmentalModifications: []
      }
    },
    neurologicalAssessment: {
      reflexes: {},
      sensation: {},
      coordination: '',
      balance: '',
      cognition: ''
    },
    cardiovascularAssessment: {
      restingVitals: {
        heartRate: 0,
        bloodPressure: '',
        respiratoryRate: 0,
        oxygenSaturation: 0
      },
      exerciseResponse: '',
      endurance: ''
    },    treatmentGoals: {
      shortTermGoals: [],
      longTermGoals: []
    },
    treatmentPlan: {
      interventions: [],
      frequency: '',
      duration: '',
      precautions: [],
      contraindications: [],
      homeExerciseProgram: []
    },
    diagnosis: {
      primary: '',
      secondary: [],
      icdCodes: [],
      bodyStructures: [],
      bodyFunctions: [],
      activityLimitations: [],
      participationRestrictions: []
    },
    prognosis: {
      overall: '',
      timeframe: '',
      factors: {
        positive: [],
        negative: []
      },
      expectedOutcomes: []
    },
    dischargeCriteria: [],
    followUpPlan: '',
    nextAppointment: '',
    assessorId: user?.uid || '',
    assessorName: user?.displayName || ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);
  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [patientsData, staffData] = await Promise.all([
        getAllPatients(),
        getAllStaff()
      ]);
      setPatients(patientsData);
      setStaff(staffData);

      if (searchParams?.get('patientId')) {
        const selectedPatient = patientsData.find((p: any) => p.patientId === searchParams.get('patientId'));
        if (selectedPatient) {
          setFormData(prev => ({
            ...prev,
            patientName: selectedPatient.displayName
          }));
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setAlert({ type: 'error', message: 'Failed to load initial data' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };
  const handleNestedInputChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev[section as keyof PatientAssessmentForm] as any || {}),
        [field]: value
      }
    }));
  };

  const handleSubmit = async () => {
    if (!formData.patientId || !formData.primaryComplaint) {
      setAlert({ type: 'error', message: 'Please fill in required fields' });
      return;
    }    setSaving(true);
    try {
      // Temporary simplified submission until form data structure is aligned with PatientAssessment interface
      await createAssessment({
        patientId: formData.patientId,
        assessmentDate: new Date().toISOString().split('T')[0],
        assessmentType: formData.assessmentType as any,
        therapistId: user?.uid || '',
        therapistName: formData.assessorName || user?.displayName || '',
        chiefComplaint: formData.primaryComplaint,
        historyOfPresentIllness: formData.historyOfPresentIllness,
        painAssessment: {
          currentPain: formData.painAssessment.intensity,
          worstPain: formData.painAssessment.intensity,
          leastPain: formData.painAssessment.intensity,
          painRegions: [],
          painBehavior: formData.painAssessment.character,
          aggravatingFactors: formData.painAssessment.aggravatingFactors,
          relievingFactors: formData.painAssessment.relievingFactors,
          painPattern: 'constant'
        },
        functionalLimitations: [],
        previousTreatments: '',
        socialHistory: '',
        vitalSigns: {
          bloodPressure: '',
          heartRate: '',
          temperature: '',
          respiratoryRate: ''
        },
        observation: {
          general: formData.observationalAssessment.generalAppearance,
          posture: [],
          gait: {} as any,
          skinCondition: '',
          assistiveDevices: formData.observationalAssessment.assistiveDevices
        },
        palpation: {
          tenderness: [],
          swelling: [],
          temperature: [],
          muscle_tone: [],
          trigger_points: []
        },
        rangeOfMotion: [],
        muscleStrength: [],
        specialTests: [],
        functionalTests: [],
        neurologicalTests: {
          sensation: '',
          reflexes: '',
          coordination: '',
          balance: ''
        },
        clinicalImpression: '',
        diagnosis: [formData.diagnosis.primary || ''],
        problemList: [],
        treatmentGoals: [],
        treatmentPlan: {
          frequency: '',
          duration: '',
          techniques: [],
          modalities: [],
          exercises: [],
          homeProgram: [],
          precautions: []
        },
        prognosis: '',
        expectedOutcomes: '',
        nextAssessmentDate: '',
        status: 'draft'
      } as any);
      
      setAlert({ type: 'success', message: 'Assessment created successfully!' });
      setTimeout(() => {
        router.push('/assessments');
      }, 2000);
    } catch (error) {
      console.error('Error saving assessment:', error);
      setAlert({ type: 'error', message: 'Failed to save assessment' });
    } finally {
      setSaving(false);
    }
  };

  const calculateProgress = () => {
    let totalFields = 0;
    let completedFields = 0;

    // Basic info
    totalFields += 4;
    if (formData.patientId) completedFields++;
    if (formData.assessmentType) completedFields++;
    if (formData.primaryComplaint) completedFields++;
    if (formData.historyOfPresentIllness) completedFields++;

    // Pain assessment
    totalFields += 3;
    if (formData.painAssessment.intensity > 0) completedFields++;
    if (formData.painAssessment.character) completedFields++;
    if (formData.painAssessment.location.length > 0) completedFields++;

    // Body regions
    totalFields += 1;
    if (Object.keys(formData.bodyRegions).length > 0) completedFields++;

    // Assessment sections
    totalFields += 6;
    if (Object.keys(formData.rangeOfMotion).length > 0) completedFields++;
    if (Object.keys(formData.muscleStrength).length > 0) completedFields++;
    if (Object.keys(formData.specialTests).length > 0) completedFields++;    if (Object.keys(formData.functionalAssessment.adl).length > 0) completedFields++;
    if (formData.diagnosis.primary) completedFields++;
    if (formData.treatmentGoals.shortTermGoals.length > 0) completedFields++;

    return Math.round((completedFields / totalFields) * 100);
  };
  const tabs = [
    { label: 'Patient Info', icon: <PersonIcon /> },
    { label: 'Pain Assessment', icon: <TouchIcon /> },
    { label: 'Body Diagram', icon: <AccessibilityIcon /> },
    { label: 'Range of Motion', icon: <MeasureIcon /> },
    { label: 'Muscle Strength', icon: <FitnessIcon /> },
    { label: 'Special Tests', icon: <AssessmentIcon /> },
    { label: 'Functional Assessment', icon: <WalkIcon /> },
    { label: 'Postural Assessment', icon: <AccessibilityIcon /> },
    { label: 'Gait Analysis', icon: <WalkIcon /> },
    { label: 'Neurological', icon: <PsychologyIcon /> },
    { label: 'Cardiovascular', icon: <HealingIcon /> },
    { label: 'Diagnosis', icon: <EyeIcon /> },
    { label: 'Treatment Goals', icon: <TimelineIcon /> }
  ];

  if (loading) {
    return (
      <DashboardLayout title="Create Assessment">
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <LinearProgress />
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Create Assessment">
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
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton 
            onClick={() => router.back()} 
            sx={{ mr: 2, bgcolor: '#f5f5f5', '&:hover': { bgcolor: '#e0e0e0' } }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#125d60' }}>
              Comprehensive Physiotherapy Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create a detailed assessment for comprehensive patient evaluation
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" color="text.secondary">
                Completion Progress
              </Typography>
              <Typography variant="h6" sx={{ color: '#125d60', fontWeight: 'bold' }}>
                {calculateProgress()}%
              </Typography>
            </Box>
            <Box sx={{ width: 100 }}>
              <LinearProgress 
                variant="determinate" 
                value={calculateProgress()} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  backgroundColor: '#e0e0e0',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: calculateProgress() < 50 ? '#f44336' : 
                                   calculateProgress() < 80 ? '#ff9800' : '#125d60'
                  }
                }}
              />
            </Box>
          </Box>
        </Box>

        <Paper elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {/* Tab Navigation */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
            <Tabs 
              value={currentTab} 
              onChange={(e, newValue) => setCurrentTab(newValue)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 500,
                  minWidth: 140,
                  '&.Mui-selected': {
                    color: '#125d60',
                    fontWeight: 600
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
          </Box>

          {/* Tab Content */}
          <Box sx={{ p: 4 }}>            {/* Patient Information Tab */}
            {currentTab === 0 && (
              <PatientInfoTab 
                formData={formData}
                patients={patients}
                onInputChange={handleInputChange}
                onNestedInputChange={handleNestedInputChange}
              />
            )}

            {/* Pain Assessment Tab */}
            {currentTab === 1 && (
              <PainAssessmentTab
                formData={formData}
                onInputChange={handleInputChange}
                onNestedInputChange={handleNestedInputChange}
              />
            )}

            {/* Body Diagram Tab */}
            {currentTab === 2 && (
              <BodyDiagramTab
                formData={formData}
                onInputChange={handleInputChange}
              />
            )}

            {/* Range of Motion Tab */}
            {currentTab === 3 && (
              <RangeOfMotionTab
                formData={formData}
                onInputChange={handleInputChange}
              />
            )}

            {/* Muscle Strength Tab */}
            {currentTab === 4 && (
              <MuscleStrengthTab
                formData={formData}
                onInputChange={handleInputChange}
              />
            )}

            {/* Special Tests Tab */}
            {currentTab === 5 && (
              <SpecialTestsTab
                formData={formData}
                onInputChange={handleInputChange}
              />
            )}

            {/* Functional Assessment Tab */}
            {currentTab === 6 && (
              <FunctionalAssessmentTab
                formData={formData}
                onInputChange={handleInputChange}
                onNestedInputChange={handleNestedInputChange}              />
            )}

            {/* Postural Assessment Tab */}
            {currentTab === 7 && (
              <PosturalAssessmentTab
                formData={formData}
                onInputChange={handleInputChange}
              />
            )}

            {/* Gait Analysis Tab */}
            {currentTab === 8 && (
              <GaitAnalysisTab
                formData={formData}
                onInputChange={handleInputChange}
              />
            )}

            {/* Neurological Assessment Tab */}
            {currentTab === 9 && (
              <NeurologicalAssessmentTab
                formData={formData}
                onNestedInputChange={handleNestedInputChange}
              />
            )}

            {/* Cardiovascular Assessment Tab */}
            {currentTab === 10 && (
              <CardiovascularAssessmentTab
                formData={formData}
                onNestedInputChange={handleNestedInputChange}
              />
            )}            {/* Diagnosis Tab */}
            {currentTab === 11 && (
              <DiagnosisTab
                formData={formData}
                onInputChange={handleInputChange}
                onNestedInputChange={handleNestedInputChange}
              />
            )}

            {/* Treatment Goals Tab */}
            {currentTab === 12 && (
              <TreatmentGoalsTab
                formData={formData}
                onInputChange={handleInputChange}
                onNestedInputChange={handleNestedInputChange}
              />
            )}
          </Box>

          {/* Action Buttons */}
          <Box sx={{ 
            p: 4, 
            pt: 2, 
            borderTop: '1px solid #e0e0e0',
            bgcolor: '#fafafa',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                disabled={currentTab === 0}
                onClick={() => setCurrentTab(currentTab - 1)}
                variant="outlined"
                sx={{ textTransform: 'none' }}
              >
                Previous
              </Button>
              <Button
                disabled={currentTab === tabs.length - 1}
                onClick={() => setCurrentTab(currentTab + 1)}
                variant="outlined"
                sx={{ textTransform: 'none' }}
              >
                Next
              </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                onClick={() => router.back()}
                variant="outlined"
                startIcon={<CancelIcon />}
                sx={{ textTransform: 'none' }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                variant="contained"
                disabled={saving}
                startIcon={saving ? null : <SaveIcon />}
                sx={{
                  backgroundColor: '#125d60',
                  '&:hover': { backgroundColor: '#0e4a4d' },
                  textTransform: 'none',
                  minWidth: 120
                }}
              >
                {saving ? 'Saving...' : 'Save Assessment'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </DashboardLayout>
  );
}

// Patient Information Tab Component
function PatientInfoTab({ formData, patients, onInputChange, onNestedInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          👤 Patient Information
        </Typography>
        
        <Grid container spacing={3}>
          {/* Patient Selection */}
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Select Patient</InputLabel>
              <Select
                value={formData.patientId}
                onChange={(e) => onInputChange('patientId', e.target.value)}
                label="Select Patient"
              >
                {patients.map((patient: any) => (
                  <MenuItem key={patient.patientId} value={patient.patientId}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar src={patient.photoURL} sx={{ width: 32, height: 32 }}>
                        {patient.displayName?.[0]?.toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body1">{patient.displayName}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID: {patient.patientId} • Age: {patient.age || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Assessment Type */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Assessment Type</InputLabel>
              <Select
                value={formData.assessmentType}
                onChange={(e) => onInputChange('assessmentType', e.target.value)}
                label="Assessment Type"
              >
                <MenuItem value="initial">Initial Assessment</MenuItem>
                <MenuItem value="progress">Progress Assessment</MenuItem>
                <MenuItem value="discharge">Discharge Assessment</MenuItem>
                <MenuItem value="re-evaluation">Re-evaluation</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Assessment Date */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Assessment Date"
              type="date"
              value={formData.assessmentDate}
              onChange={(e) => onInputChange('assessmentDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Primary Complaint */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Primary Complaint / Chief Concern"
              value={formData.primaryComplaint}
              onChange={(e) => onInputChange('primaryComplaint', e.target.value)}
              multiline
              rows={3}
              placeholder="Describe the main reason for the assessment..."
            />
          </Grid>

          {/* History of Present Illness */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="History of Present Illness"
              value={formData.historyOfPresentIllness}
              onChange={(e) => onInputChange('historyOfPresentIllness', e.target.value)}
              multiline
              rows={4}
              placeholder="Onset, duration, progression, aggravating/relieving factors..."
            />
          </Grid>

          {/* Goals and Expectations */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Patient Goals and Expectations"
              value={formData.patientGoals}
              onChange={(e) => onInputChange('patientGoals', e.target.value)}
              multiline
              rows={3}
              placeholder="What does the patient hope to achieve through treatment?"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

// Pain Assessment Tab Component
function PainAssessmentTab({ formData, onInputChange, onNestedInputChange }: any) {
  const painCharacteristics = [
    'Sharp', 'Dull', 'Aching', 'Burning', 'Stabbing', 'Throbbing', 
    'Cramping', 'Shooting', 'Tingling', 'Numbness'
  ];

  const commonAggravatingFactors = [
    'Movement', 'Sitting', 'Standing', 'Walking', 'Lifting', 'Bending',
    'Coughing', 'Sneezing', 'Morning stiffness', 'Cold weather', 'Stress'
  ];

  const commonRelievingFactors = [
    'Rest', 'Heat', 'Ice', 'Medication', 'Gentle movement', 'Massage',
    'Stretching', 'Position change', 'Sleep', 'Physical therapy'
  ];

  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <TouchIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Pain Assessment
            </Typography>            <Typography variant="body2" color="text.secondary">
              Comprehensive pain evaluation using standardized scales
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={4}>
          {/* Pain Intensity Scale */}
          <Grid item xs={12}>
            <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 2, p: 3, bgcolor: '#fafafa' }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Rating value={Math.min(formData.painAssessment.intensity / 2, 5)} readOnly />
                Pain Intensity Scale (0-10)
              </Typography>
              <Box sx={{ px: 2, py: 1 }}>
                <Slider
                  value={formData.painAssessment.intensity}
                  onChange={(e, value) => onNestedInputChange('painAssessment', 'intensity', value)}
                  min={0}
                  max={10}
                  step={1}
                  marks={[
                    { value: 0, label: '0\nNo Pain' },
                    { value: 2, label: '2\nMild' },
                    { value: 4, label: '4\nModerate' },
                    { value: 6, label: '6\nSevere' },
                    { value: 8, label: '8\nVery Severe' },
                    { value: 10, label: '10\nWorst Possible' }
                  ]}
                  valueLabelDisplay="on"
                  sx={{
                    '& .MuiSlider-track': {
                      background: formData.painAssessment.intensity <= 3 ? '#4caf50' :
                                 formData.painAssessment.intensity <= 6 ? '#ff9800' : '#f44336'
                    },
                    '& .MuiSlider-thumb': {
                      backgroundColor: formData.painAssessment.intensity <= 3 ? '#4caf50' :
                                      formData.painAssessment.intensity <= 6 ? '#ff9800' : '#f44336'
                    }
                  }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                Current Pain Level: <strong>{formData.painAssessment.intensity}/10</strong>
                {formData.painAssessment.intensity === 0 && ' - No Pain'}
                {formData.painAssessment.intensity > 0 && formData.painAssessment.intensity <= 3 && ' - Mild Pain'}
                {formData.painAssessment.intensity > 3 && formData.painAssessment.intensity <= 6 && ' - Moderate Pain'}
                {formData.painAssessment.intensity > 6 && ' - Severe Pain'}
              </Typography>
            </Box>
          </Grid>

          {/* Pain Characteristics */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Pain Character</Typography>
            <FormGroup>
              {painCharacteristics.map((char) => (
                <FormControlLabel
                  key={char}
                  control={
                    <Checkbox
                      checked={formData.painAssessment.character.includes(char)}
                      onChange={(e) => {
                        const current = formData.painAssessment.character.split(',').filter(Boolean);
                        if (e.target.checked) {
                          current.push(char);
                        } else {
                          const index = current.indexOf(char);
                          if (index > -1) current.splice(index, 1);
                        }
                        onNestedInputChange('painAssessment', 'character', current.join(', '));
                      }}
                    />
                  }
                  label={char}
                />
              ))}
            </FormGroup>
          </Grid>          {/* Pain Timeline */}
          <Grid item xs={12} md={6}>            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Date of Onset"
                  type="date"
                  value={formData.painAssessment.onsetDate}
                  onChange={(e) => onNestedInputChange('painAssessment', 'onsetDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Duration</InputLabel>
                  <Select
                    value={formData.painAssessment.duration}
                    onChange={(e) => onNestedInputChange('painAssessment', 'duration', e.target.value)}
                  >
                    <MenuItem value="acute">Acute (&lt; 6 weeks)</MenuItem>
                    <MenuItem value="subacute">Subacute (6-12 weeks)</MenuItem>
                    <MenuItem value="chronic">Chronic (&gt; 12 weeks)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Frequency</InputLabel>
                  <Select
                    value={formData.painAssessment.frequency}
                    onChange={(e) => onNestedInputChange('painAssessment', 'frequency', e.target.value)}
                  >
                    <MenuItem value="constant">Constant</MenuItem>
                    <MenuItem value="intermittent">Intermittent</MenuItem>
                    <MenuItem value="episodic">Episodic</MenuItem>
                    <MenuItem value="activity-related">Activity Related</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Grid>

          {/* Aggravating Factors */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Aggravating Factors</Typography>
            <FormGroup>
              {commonAggravatingFactors.map((factor) => (
                <FormControlLabel
                  key={factor}
                  control={
                    <Checkbox
                      checked={formData.painAssessment.aggravatingFactors.includes(factor)}
                      onChange={(e) => {
                        const current = [...formData.painAssessment.aggravatingFactors];
                        if (e.target.checked) {
                          current.push(factor);
                        } else {
                          const index = current.indexOf(factor);
                          if (index > -1) current.splice(index, 1);
                        }
                        onNestedInputChange('painAssessment', 'aggravatingFactors', current);
                      }}
                    />
                  }
                  label={factor}
                />
              ))}
            </FormGroup>
          </Grid>

          {/* Relieving Factors */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Relieving Factors</Typography>
            <FormGroup>
              {commonRelievingFactors.map((factor) => (
                <FormControlLabel
                  key={factor}
                  control={
                    <Checkbox
                      checked={formData.painAssessment.relievingFactors.includes(factor)}
                      onChange={(e) => {
                        const current = [...formData.painAssessment.relievingFactors];
                        if (e.target.checked) {
                          current.push(factor);
                        } else {
                          const index = current.indexOf(factor);
                          if (index > -1) current.splice(index, 1);
                        }
                        onNestedInputChange('painAssessment', 'relievingFactors', current);
                      }}
                    />
                  }
                  label={factor}
                />
              ))}
            </FormGroup>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

// Body Diagram Tab Component  
function BodyDiagramTab({ formData, onInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <AccessibilityIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Body Diagram & Pain Mapping
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Click on body regions to mark pain locations and intensity
            </Typography>
          </Box>
        </Box>

        <BodyDiagram
          bodyRegions={formData.bodyRegions}
          onChange={(regions) => onInputChange('bodyRegions', regions)}
        />
      </CardContent>
    </Card>
  );
}

// Range of Motion Tab Component
function RangeOfMotionTab({ formData, onInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <MeasureIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Range of Motion Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Measure active and passive range of motion for affected joints
            </Typography>
          </Box>
        </Box>

        <ROMAssessment
          rangeOfMotion={formData.rangeOfMotion}
          onChange={(rom: any) => onInputChange('rangeOfMotion', rom)}
        />
      </CardContent>
    </Card>
  );
}

// Muscle Strength Tab Component
function MuscleStrengthTab({ formData, onInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <FitnessIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Muscle Strength Testing
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manual muscle testing using 0-5 grading scale
            </Typography>
          </Box>
        </Box>        <MuscleStrengthTestComponent
          muscleStrength={formData.muscleStrength}
          onChange={(strength: any) => onInputChange('muscleStrength', strength)}
        />
      </CardContent>
    </Card>
  );
}

// Special Tests Tab Component
function SpecialTestsTab({ formData, onInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <AssessmentIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Special Tests & Examinations
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Perform specific orthopedic and neurological tests
            </Typography>
          </Box>
        </Box>        <SpecialTestsPanelComponent
          specialTests={formData.specialTests}
          onChange={(tests: any) => onInputChange('specialTests', tests)}
        />
      </CardContent>
    </Card>
  );
}

// Functional Assessment Tab Component
function FunctionalAssessmentTab({ formData, onInputChange, onNestedInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <WalkIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Functional Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Evaluate activities of daily living and functional mobility
            </Typography>
          </Box>
        </Box>        <FunctionalAssessmentComponent
          functionalAssessment={formData.functionalAssessment}
          onChange={(assessment: any) => onInputChange('functionalAssessment', assessment)}
        />
      </CardContent>
    </Card>
  );
}

// Postural Assessment Tab Component
function PosturalAssessmentTab({ formData, onInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 0 }}>        <PosturalAssessmentComponent
          data={formData.posturalAssessment || {
            static: {
              anteriorView: {
                headPosition: '', shoulderLevel: '', armPosition: '', chestSymmetry: '',
                ribcagePosition: '', pelvisLevel: '', hipLevel: '', kneePosition: '',
                anklePosition: '', footPosition: '', notes: ''
              },
              posteriorView: {
                headPosition: '', neckCurvature: '', shoulderLevel: '', scapulaPosition: '',
                spinalAlignment: '', pelvisLevel: '', glutealFolds: '', legAlignment: '',
                calfSymmetry: '', heelPosition: '', notes: ''
              },
              lateralView: {
                headForwardPosture: '', cervicalLordosis: '', thoracicKyphosis: '',
                lumbarLordosis: '', pelvisPosition: '', kneePosition: '', anklePosition: '',
                overallAlignment: '', notes: ''
              }
            },
            dynamic: {
              forwardBending: '', backwardBending: '', sideBending: '', rotation: '',
              squatting: '', oneFootStanding: '', reachingOverhead: '', notes: ''
            },
            deviations: [],
            photoDocumentation: []
          }}
          onChange={(data: any) => onInputChange('posturalAssessment', data)}
        />
      </CardContent>
    </Card>
  );
}

// Gait Analysis Tab Component
function GaitAnalysisTab({ formData, onInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 0 }}>        <GaitAnalysisComponent
          data={formData.gaitAnalysis || {
            observational: {
              assistiveDevices: [], gaitPattern: '', cadence: 0, velocity: '',
              stepLength: { left: 0, right: 0, symmetry: '' },
              strideLength: { left: 0, right: 0, symmetry: '' },
              baseOfSupport: '', armSwing: { left: '', right: '', symmetry: '' }
            },
            stancePhase: {
              initialContact: { left: '', right: '', notes: '' },
              loadingResponse: { left: '', right: '', notes: '' },
              midStance: { left: '', right: '', notes: '' },
              terminalStance: { left: '', right: '', notes: '' },
              preSwing: { left: '', right: '', notes: '' }
            },
            swingPhase: {
              initialSwing: { left: '', right: '', notes: '' },
              midSwing: { left: '', right: '', notes: '' },
              terminalSwing: { left: '', right: '', notes: '' }
            },
            deviations: [],
            functionalTests: {
              tenMeterWalk: { time: 0, assistiveDevice: '', observations: '' },
              tugTest: { time: 0, observations: '', riskLevel: '' },
              dynamicBalance: { walkingWhileTalking: '', obstacleNavigation: '', directionChanges: '' },
              endurance: {
                sixMinuteWalk: {
                  distance: 0, heartRate: { resting: 0, peak: 0, recovery: 0 },
                  breathlessness: 0, fatigue: 0, observations: ''
                }
              }
            },
            environmentalFactors: { surfaces: [], lighting: '', distractions: '', weather: '', footwear: '' },
            recommendations: {
              assistiveDevices: [], gaitTraining: [], strengthening: [],
              balanceTraining: [], environmentalModifications: []
            }
          }}
          onChange={(data: any) => onInputChange('gaitAnalysis', data)}
        />
      </CardContent>
    </Card>
  );
}

// Neurological Assessment Tab Component
function NeurologicalAssessmentTab({ formData, onNestedInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <PsychologyIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Neurological Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Evaluate reflexes, sensation, coordination, balance, and cognition
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  🔄 Reflexes
                </Typography>
                <Grid container spacing={2}>
                  {['Biceps', 'Triceps', 'Brachioradialis', 'Patellar', 'Achilles', 'Babinski'].map((reflex) => (
                    <Grid item xs={6} key={reflex}>
                      <TextField
                        fullWidth
                        size="small"
                        label={reflex}
                        value={formData.neurologicalAssessment?.reflexes?.[reflex] || ''}
                        onChange={(e) => onNestedInputChange('neurologicalAssessment', 'reflexes', reflex, e.target.value)}
                        placeholder="0-4+/Normal/Absent"
                      />
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  👋 Sensation
                </Typography>
                <Grid container spacing={2}>
                  {['Light Touch', 'Sharp/Dull', 'Vibration', 'Proprioception', 'Temperature'].map((sensation) => (
                    <Grid item xs={12} key={sensation}>
                      <TextField
                        fullWidth
                        size="small"
                        label={sensation}
                        value={formData.neurologicalAssessment?.sensation?.[sensation] || ''}
                        onChange={(e) => onNestedInputChange('neurologicalAssessment', 'sensation', sensation, e.target.value)}
                        placeholder="Intact/Impaired/Absent - specify areas"
                      />
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  🎯 Higher Level Functions
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Coordination"
                      value={formData.neurologicalAssessment?.coordination || ''}
                      onChange={(e) => onNestedInputChange('neurologicalAssessment', null, 'coordination', e.target.value)}
                      placeholder="Finger-to-nose, heel-to-shin, rapid alternating movements"
                      multiline
                      rows={3}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Balance"
                      value={formData.neurologicalAssessment?.balance || ''}
                      onChange={(e) => onNestedInputChange('neurologicalAssessment', null, 'balance', e.target.value)}
                      placeholder="Static and dynamic balance assessment"
                      multiline
                      rows={3}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Cognition"
                      value={formData.neurologicalAssessment?.cognition || ''}
                      onChange={(e) => onNestedInputChange('neurologicalAssessment', null, 'cognition', e.target.value)}
                      placeholder="Orientation, memory, attention, executive function"
                      multiline
                      rows={3}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

// Cardiovascular Assessment Tab Component
function CardiovascularAssessmentTab({ formData, onNestedInputChange }: any) {
  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <HealingIcon sx={{ color: '#125d60', fontSize: 28 }} />
          <Box>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#125d60' }}>
              Cardiovascular Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Evaluate cardiovascular response and endurance
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  📊 Resting Vital Signs
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Heart Rate (bpm)"
                      value={formData.cardiovascularAssessment?.restingVitals?.heartRate || ''}
                      onChange={(e) => onNestedInputChange('cardiovascularAssessment', 'restingVitals', 'heartRate', parseInt(e.target.value))}
                      inputProps={{ min: 40, max: 200 }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Blood Pressure"
                      value={formData.cardiovascularAssessment?.restingVitals?.bloodPressure || ''}
                      onChange={(e) => onNestedInputChange('cardiovascularAssessment', 'restingVitals', 'bloodPressure', e.target.value)}
                      placeholder="120/80 mmHg"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Respiratory Rate"
                      value={formData.cardiovascularAssessment?.restingVitals?.respiratoryRate || ''}
                      onChange={(e) => onNestedInputChange('cardiovascularAssessment', 'restingVitals', 'respiratoryRate', parseInt(e.target.value))}
                      inputProps={{ min: 8, max: 40 }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Oxygen Saturation (%)"
                      value={formData.cardiovascularAssessment?.restingVitals?.oxygenSaturation || ''}
                      onChange={(e) => onNestedInputChange('cardiovascularAssessment', 'restingVitals', 'oxygenSaturation', parseInt(e.target.value))}
                      inputProps={{ min: 80, max: 100 }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  🏃 Exercise Response
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Exercise Response"
                      value={formData.cardiovascularAssessment?.exerciseResponse || ''}
                      onChange={(e) => onNestedInputChange('cardiovascularAssessment', null, 'exerciseResponse', e.target.value)}
                      placeholder="Describe response to physical activity"
                      multiline
                      rows={3}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Endurance Assessment"
                      value={formData.cardiovascularAssessment?.endurance || ''}
                      onChange={(e) => onNestedInputChange('cardiovascularAssessment', null, 'endurance', e.target.value)}
                      placeholder="Describe endurance capacity and limitations"
                      multiline
                      rows={3}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

// Diagnosis Tab Component
function DiagnosisTab({ formData, onInputChange, onNestedInputChange }: any) {
  const addDiagnosisItem = (field: string) => {
    const currentArray = formData.diagnosis?.[field] || [];
    onNestedInputChange('diagnosis', field, [...currentArray, '']);
  };

  const removeDiagnosisItem = (field: string, index: number) => {
    const currentArray = formData.diagnosis?.[field] || [];
    const newArray = currentArray.filter((_: any, i: number) => i !== index);
    onNestedInputChange('diagnosis', field, newArray);
  };

  const updateDiagnosisItem = (field: string, index: number, value: string) => {
    const currentArray = formData.diagnosis?.[field] || [];
    const newArray = [...currentArray];
    newArray[index] = value;
    onNestedInputChange('diagnosis', field, newArray);
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Avatar sx={{ bgcolor: '#e3f2fd', color: '#1565c0' }}>
            <EyeIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight="bold" color="#125d60">
              Clinical Diagnosis
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Assessment findings and diagnostic conclusions
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gap: 4 }}>
          {/* Primary Diagnosis */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, color: '#125d60' }}>
              Primary Diagnosis
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              value={formData.diagnosis?.primary || ''}
              onChange={(e) => onNestedInputChange('diagnosis', 'primary', e.target.value)}
              placeholder="Enter the primary physiotherapy diagnosis based on assessment findings..."
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />
          </Box>

          {/* Secondary Diagnoses */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, color: '#125d60' }}>
              Secondary Diagnoses
            </Typography>
            {(formData.diagnosis?.secondary || []).map((item: string, index: number) => (
              <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  value={item}
                  onChange={(e) => updateDiagnosisItem('secondary', index, e.target.value)}
                  placeholder="Secondary diagnosis..."
                  variant="outlined"
                  size="small"
                />
                <IconButton
                  color="error"
                  onClick={() => removeDiagnosisItem('secondary', index)}
                  size="small"
                >
                  <RemoveIcon />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() => addDiagnosisItem('secondary')}
              variant="outlined"
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Add Secondary Diagnosis
            </Button>
          </Box>

          {/* ICD Codes */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, color: '#125d60' }}>
              ICD-10 Codes
            </Typography>
            {(formData.diagnosis?.icdCodes || []).map((item: string, index: number) => (
              <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  value={item}
                  onChange={(e) => updateDiagnosisItem('icdCodes', index, e.target.value)}
                  placeholder="ICD-10 code (e.g., M54.5)..."
                  variant="outlined"
                  size="small"
                />
                <IconButton
                  color="error"
                  onClick={() => removeDiagnosisItem('icdCodes', index)}
                  size="small"
                >
                  <RemoveIcon />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() => addDiagnosisItem('icdCodes')}
              variant="outlined"
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Add ICD Code
            </Button>
          </Box>

          {/* ICF Framework */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: '#125d60' }}>
              ICF (International Classification of Functioning) Framework
            </Typography>
            
            <Grid container spacing={3}>
              {/* Body Structures */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }}>
                  Body Structures Affected
                </Typography>
                {(formData.diagnosis?.bodyStructures || []).map((item: string, index: number) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      fullWidth
                      value={item}
                      onChange={(e) => updateDiagnosisItem('bodyStructures', index, e.target.value)}
                      placeholder="Body structure (e.g., lumbar vertebrae)..."
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeDiagnosisItem('bodyStructures', index)}
                      size="small"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => addDiagnosisItem('bodyStructures')}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none', mt: 1 }}
                >
                  Add Structure
                </Button>
              </Grid>

              {/* Body Functions */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }}>
                  Body Functions Impaired
                </Typography>
                {(formData.diagnosis?.bodyFunctions || []).map((item: string, index: number) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      fullWidth
                      value={item}
                      onChange={(e) => updateDiagnosisItem('bodyFunctions', index, e.target.value)}
                      placeholder="Body function (e.g., mobility of spine)..."
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeDiagnosisItem('bodyFunctions', index)}
                      size="small"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => addDiagnosisItem('bodyFunctions')}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none', mt: 1 }}
                >
                  Add Function
                </Button>
              </Grid>

              {/* Activity Limitations */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }}>
                  Activity Limitations
                </Typography>
                {(formData.diagnosis?.activityLimitations || []).map((item: string, index: number) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      fullWidth
                      value={item}
                      onChange={(e) => updateDiagnosisItem('activityLimitations', index, e.target.value)}
                      placeholder="Activity limitation (e.g., difficulty walking)..."
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeDiagnosisItem('activityLimitations', index)}
                      size="small"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => addDiagnosisItem('activityLimitations')}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none', mt: 1 }}
                >
                  Add Limitation
                </Button>
              </Grid>

              {/* Participation Restrictions */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }}>
                  Participation Restrictions
                </Typography>
                {(formData.diagnosis?.participationRestrictions || []).map((item: string, index: number) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      fullWidth
                      value={item}
                      onChange={(e) => updateDiagnosisItem('participationRestrictions', index, e.target.value)}
                      placeholder="Participation restriction (e.g., unable to work)..."
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeDiagnosisItem('participationRestrictions', index)}
                      size="small"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => addDiagnosisItem('participationRestrictions')}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none', mt: 1 }}
                >
                  Add Restriction
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Prognosis */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: '#125d60' }}>
              Prognosis
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Overall Prognosis"
                  value={formData.prognosis?.overall || ''}
                  onChange={(e) => onNestedInputChange('prognosis', 'overall', e.target.value)}
                  multiline
                  rows={3}
                  variant="outlined"
                  placeholder="Overall prognosis and expected recovery..."
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Expected Timeframe"
                  value={formData.prognosis?.timeframe || ''}
                  onChange={(e) => onNestedInputChange('prognosis', 'timeframe', e.target.value)}
                  variant="outlined"
                  placeholder="e.g., 6-8 weeks, 3-6 months..."
                />
              </Grid>
            </Grid>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// Treatment Goals Tab Component
function TreatmentGoalsTab({ formData, onInputChange, onNestedInputChange }: any) {
  const addGoal = (type: 'shortTerm' | 'longTerm') => {
    const field = type === 'shortTerm' ? 'shortTermGoals' : 'longTermGoals';
    const currentGoals = formData.treatmentGoals?.[field] || [];
    onNestedInputChange('treatmentGoals', field, [...currentGoals, {
      goal: '',
      timeframe: '',
      measurableOutcome: '',
      interventions: []
    }]);
  };

  const removeGoal = (type: 'shortTerm' | 'longTerm', index: number) => {
    const field = type === 'shortTerm' ? 'shortTermGoals' : 'longTermGoals';
    const currentGoals = formData.treatmentGoals?.[field] || [];
    const newGoals = currentGoals.filter((_: any, i: number) => i !== index);
    onNestedInputChange('treatmentGoals', field, newGoals);
  };

  const updateGoal = (type: 'shortTerm' | 'longTerm', index: number, field: string, value: any) => {
    const goalField = type === 'shortTerm' ? 'shortTermGoals' : 'longTermGoals';
    const currentGoals = formData.treatmentGoals?.[goalField] || [];
    const newGoals = [...currentGoals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    onNestedInputChange('treatmentGoals', goalField, newGoals);
  };

  const addTreatmentPlanItem = (field: string) => {
    const currentArray = formData.treatmentPlan?.[field] || [];
    onNestedInputChange('treatmentPlan', field, [...currentArray, '']);
  };

  const removeTreatmentPlanItem = (field: string, index: number) => {
    const currentArray = formData.treatmentPlan?.[field] || [];
    const newArray = currentArray.filter((_: any, i: number) => i !== index);
    onNestedInputChange('treatmentPlan', field, newArray);
  };

  const updateTreatmentPlanItem = (field: string, index: number, value: string) => {
    const currentArray = formData.treatmentPlan?.[field] || [];
    const newArray = [...currentArray];
    newArray[index] = value;
    onNestedInputChange('treatmentPlan', field, newArray);
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Avatar sx={{ bgcolor: '#e8f5e8', color: '#2e7d32' }}>
            <TimelineIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight="bold" color="#125d60">
              Treatment Goals & Plan
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Define measurable goals and treatment interventions
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gap: 4 }}>
          {/* Short-term Goals */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: '#125d60' }}>
              Short-term Goals (1-4 weeks)
            </Typography>
            {(formData.treatmentGoals?.shortTermGoals || []).map((goal: any, index: number) => (
              <Accordion key={index} sx={{ mb: 2, border: '1px solid #e0e0e0' }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle2">
                    Goal {index + 1}: {goal.goal || 'New Goal'}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Goal Description"
                        value={goal.goal || ''}
                        onChange={(e) => updateGoal('shortTerm', index, 'goal', e.target.value)}
                        multiline
                        rows={2}
                        placeholder="Describe the specific goal..."
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Timeframe"
                        value={goal.timeframe || ''}
                        onChange={(e) => updateGoal('shortTerm', index, 'timeframe', e.target.value)}
                        placeholder="e.g., 2 weeks, by end of phase 1..."
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Measurable Outcome"
                        value={goal.measurableOutcome || ''}
                        onChange={(e) => updateGoal('shortTerm', index, 'measurableOutcome', e.target.value)}
                        placeholder="e.g., increase ROM by 20 degrees..."
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          color="error"
                          onClick={() => removeGoal('shortTerm', index)}
                          startIcon={<RemoveIcon />}
                          size="small"
                        >
                          Remove Goal
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() => addGoal('shortTerm')}
              variant="outlined"
              sx={{ textTransform: 'none' }}
            >
              Add Short-term Goal
            </Button>
          </Box>

          {/* Long-term Goals */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: '#125d60' }}>
              Long-term Goals (1-6 months)
            </Typography>
            {(formData.treatmentGoals?.longTermGoals || []).map((goal: any, index: number) => (
              <Accordion key={index} sx={{ mb: 2, border: '1px solid #e0e0e0' }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle2">
                    Goal {index + 1}: {goal.goal || 'New Goal'}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Goal Description"
                        value={goal.goal || ''}
                        onChange={(e) => updateGoal('longTerm', index, 'goal', e.target.value)}
                        multiline
                        rows={2}
                        placeholder="Describe the specific goal..."
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Timeframe"
                        value={goal.timeframe || ''}
                        onChange={(e) => updateGoal('longTerm', index, 'timeframe', e.target.value)}
                        placeholder="e.g., 3 months, full recovery..."
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Measurable Outcome"
                        value={goal.measurableOutcome || ''}
                        onChange={(e) => updateGoal('longTerm', index, 'measurableOutcome', e.target.value)}
                        placeholder="e.g., return to previous activity level..."
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          color="error"
                          onClick={() => removeGoal('longTerm', index)}
                          startIcon={<RemoveIcon />}
                          size="small"
                        >
                          Remove Goal
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() => addGoal('longTerm')}
              variant="outlined"
              sx={{ textTransform: 'none' }}
            >
              Add Long-term Goal
            </Button>
          </Box>

          {/* Treatment Plan */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: '#125d60' }}>
              Treatment Plan
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Treatment Frequency"
                  value={formData.treatmentPlan?.frequency || ''}
                  onChange={(e) => onNestedInputChange('treatmentPlan', 'frequency', e.target.value)}
                  placeholder="e.g., 3x per week, daily..."
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Treatment Duration"
                  value={formData.treatmentPlan?.duration || ''}
                  onChange={(e) => onNestedInputChange('treatmentPlan', 'duration', e.target.value)}
                  placeholder="e.g., 6-8 weeks, 45 minutes per session..."
                />
              </Grid>
            </Grid>

            {/* Interventions */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                Treatment Interventions
              </Typography>
              {(formData.treatmentPlan?.interventions || []).map((item: string, index: number) => (
                <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    value={item}
                    onChange={(e) => updateTreatmentPlanItem('interventions', index, e.target.value)}
                    placeholder="Treatment intervention (e.g., manual therapy, exercise therapy)..."
                    variant="outlined"
                    size="small"
                  />
                  <IconButton
                    color="error"
                    onClick={() => removeTreatmentPlanItem('interventions', index)}
                    size="small"
                  >
                    <RemoveIcon />
                  </IconButton>
                </Box>
              ))}
              <Button
                startIcon={<AddIcon />}
                onClick={() => addTreatmentPlanItem('interventions')}
                variant="outlined"
                size="small"
                sx={{ textTransform: 'none' }}
              >
                Add Intervention
              </Button>
            </Box>

            {/* Home Exercise Program */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                Home Exercise Program
              </Typography>
              {(formData.treatmentPlan?.homeExerciseProgram || []).map((item: string, index: number) => (
                <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    value={item}
                    onChange={(e) => updateTreatmentPlanItem('homeExerciseProgram', index, e.target.value)}
                    placeholder="Home exercise (e.g., 10 reps, 3 sets, 2x daily)..."
                    variant="outlined"
                    size="small"
                  />
                  <IconButton
                    color="error"
                    onClick={() => removeTreatmentPlanItem('homeExerciseProgram', index)}
                    size="small"
                  >
                    <RemoveIcon />
                  </IconButton>
                </Box>
              ))}
              <Button
                startIcon={<AddIcon />}
                onClick={() => addTreatmentPlanItem('homeExerciseProgram')}
                variant="outlined"
                size="small"
                sx={{ textTransform: 'none' }}
              >
                Add Exercise
              </Button>
            </Box>

            {/* Precautions and Contraindications */}
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                  Precautions
                </Typography>
                {(formData.treatmentPlan?.precautions || []).map((item: string, index: number) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      fullWidth
                      value={item}
                      onChange={(e) => updateTreatmentPlanItem('precautions', index, e.target.value)}
                      placeholder="Precaution..."
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeTreatmentPlanItem('precautions', index)}
                      size="small"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => addTreatmentPlanItem('precautions')}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none' }}
                >
                  Add Precaution
                </Button>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                  Contraindications
                </Typography>
                {(formData.treatmentPlan?.contraindications || []).map((item: string, index: number) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      fullWidth
                      value={item}
                      onChange={(e) => updateTreatmentPlanItem('contraindications', index, e.target.value)}
                      placeholder="Contraindication..."
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeTreatmentPlanItem('contraindications', index)}
                      size="small"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => addTreatmentPlanItem('contraindications')}
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none' }}
                >
                  Add Contraindication
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Discharge Criteria */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, color: '#125d60' }}>
              Discharge Criteria
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              value={formData.dischargeCriteria || ''}
              onChange={(e) => onInputChange('dischargeCriteria', e.target.value)}
              placeholder="Criteria for discharge from physiotherapy services..."
              variant="outlined"
            />
          </Box>

          {/* Follow-up Plan */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, color: '#125d60' }}>
              Follow-up Plan
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={2}
              value={formData.followUpPlan || ''}
              onChange={(e) => onInputChange('followUpPlan', e.target.value)}
              placeholder="Plan for follow-up appointments and re-assessment..."
              variant="outlined"
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// Temporary component stubs until components are properly implemented
// Range of Motion Assessment Component
const ROMAssessment = ({ rangeOfMotion, onChange }: any) => {
  const bodyRegions = [
    'Cervical Spine', 'Thoracic Spine', 'Lumbar Spine', 'Shoulder (R)', 'Shoulder (L)',
    'Elbow (R)', 'Elbow (L)', 'Wrist (R)', 'Wrist (L)', 'Hip (R)', 'Hip (L)',
    'Knee (R)', 'Knee (L)', 'Ankle (R)', 'Ankle (L)'
  ];

  const movements = {
    'Cervical Spine': ['Flexion', 'Extension', 'Left Lateral Flexion', 'Right Lateral Flexion', 'Left Rotation', 'Right Rotation'],
    'Thoracic Spine': ['Flexion', 'Extension', 'Left Lateral Flexion', 'Right Lateral Flexion', 'Left Rotation', 'Right Rotation'],
    'Lumbar Spine': ['Flexion', 'Extension', 'Left Lateral Flexion', 'Right Lateral Flexion'],
    'Shoulder (R)': ['Flexion', 'Extension', 'Abduction', 'Adduction', 'Internal Rotation', 'External Rotation'],
    'Shoulder (L)': ['Flexion', 'Extension', 'Abduction', 'Adduction', 'Internal Rotation', 'External Rotation'],
    'Elbow (R)': ['Flexion', 'Extension', 'Pronation', 'Supination'],
    'Elbow (L)': ['Flexion', 'Extension', 'Pronation', 'Supination'],
    'Wrist (R)': ['Flexion', 'Extension', 'Ulnar Deviation', 'Radial Deviation'],
    'Wrist (L)': ['Flexion', 'Extension', 'Ulnar Deviation', 'Radial Deviation'],
    'Hip (R)': ['Flexion', 'Extension', 'Abduction', 'Adduction', 'Internal Rotation', 'External Rotation'],
    'Hip (L)': ['Flexion', 'Extension', 'Abduction', 'Adduction', 'Internal Rotation', 'External Rotation'],
    'Knee (R)': ['Flexion', 'Extension'],
    'Knee (L)': ['Flexion', 'Extension'],
    'Ankle (R)': ['Dorsiflexion', 'Plantarflexion', 'Inversion', 'Eversion'],
    'Ankle (L)': ['Dorsiflexion', 'Plantarflexion', 'Inversion', 'Eversion']
  };

  const updateROM = (region: string, movement: string, type: 'active' | 'passive', value: string) => {
    const updated = { ...rangeOfMotion };
    if (!updated[region]) updated[region] = {};
    if (!updated[region][movement]) updated[region][movement] = {};
    updated[region][movement][type] = value;
    onChange(updated);
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Avatar sx={{ bgcolor: '#fff3e0', color: '#f57c00' }}>
            <MeasureIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight="bold" color="#125d60">
              Range of Motion Assessment
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active and passive range of motion measurements
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gap: 4 }}>
          {bodyRegions.map((region) => (
            <Accordion key={region} sx={{ border: '1px solid #e0e0e0' }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1" fontWeight="bold">
                  {region}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  {movements[region as keyof typeof movements].map((movement) => (
                    <Grid item xs={12} md={6} lg={4} key={movement}>
                      <Box sx={{ border: '1px solid #f0f0f0', borderRadius: 1, p: 2 }}>
                        <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }}>
                          {movement}
                        </Typography>
                        <Grid container spacing={1}>
                          <Grid item xs={6}>
                            <TextField
                              size="small"
                              label="Active (°)"
                              type="number"
                              value={rangeOfMotion?.[region]?.[movement]?.active || ''}
                              onChange={(e) => updateROM(region, movement, 'active', e.target.value)}
                              InputProps={{ inputProps: { min: 0, max: 360 } }}
                            />
                          </Grid>
                          <Grid item xs={6}>
                            <TextField
                              size="small"
                              label="Passive (°)"
                              type="number"
                              value={rangeOfMotion?.[region]?.[movement]?.passive || ''}
                              onChange={(e) => updateROM(region, movement, 'passive', e.target.value)}
                              InputProps={{ inputProps: { min: 0, max: 360 } }}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};


