'use client';

import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
  Switch,
  FormControlLabel,
  Chip,
  Alert,
  Tooltip,
  IconButton,
  Divider
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  FitnessCenter as StrengthIcon,
  Info as InfoIcon,
  Assessment as TestIcon
} from '@mui/icons-material';

interface MuscleStrengthData {
  grade: number;
  notes: string;
  compensation: boolean;
}

interface MuscleStrengthTestProps {
  muscleStrength: { [muscle: string]: MuscleStrengthData };
  onChange: (muscleStrength: { [muscle: string]: MuscleStrengthData }) => void;
}

const MUSCLE_GROUPS = {
  'Cervical Spine': [
    'Cervical Flexors',
    'Cervical Extensors',
    'Left Lateral Flexors',
    'Right Lateral Flexors',
    'Left Rotators',
    'Right Rotators'
  ],
  'Shoulder': [
    'Deltoid (Anterior)',
    'Deltoid (Middle)',
    'Deltoid (Posterior)',
    'Rotator Cuff (Supraspinatus)',
    'Rotator Cuff (Infraspinatus)',
    'Rotator Cuff (Teres Minor)',
    'Rotator Cuff (Subscapularis)',
    'Pectoralis Major',
    'Latissimus Dorsi',
    'Rhomboids',
    'Serratus Anterior',
    'Trapezius (Upper)',
    'Trapezius (Middle)',
    'Trapezius (Lower)'
  ],
  'Elbow': [
    'Biceps Brachii',
    'Triceps Brachii',
    'Brachialis',
    'Brachioradialis'
  ],
  'Wrist & Hand': [
    'Wrist Flexors',
    'Wrist Extensors',
    'Finger Flexors',
    'Finger Extensors',
    'Thumb Flexors',
    'Thumb Extensors',
    'Intrinsic Hand Muscles'
  ],
  'Trunk': [
    'Rectus Abdominis',
    'External Obliques',
    'Internal Obliques',
    'Transverse Abdominis',
    'Erector Spinae',
    'Multifidus',
    'Quadratus Lumborum'
  ],
  'Hip': [
    'Hip Flexors (Iliopsoas)',
    'Hip Extensors (Gluteus Maximus)',
    'Hip Abductors (Gluteus Medius)',
    'Hip Adductors',
    'Hip Internal Rotators',
    'Hip External Rotators'
  ],
  'Knee': [
    'Quadriceps',
    'Hamstrings',
    'Gastrocnemius',
    'Soleus'
  ],
  'Ankle & Foot': [
    'Dorsiflexors (Tibialis Anterior)',
    'Plantarflexors (Gastrocnemius/Soleus)',
    'Invertors (Tibialis Posterior)',
    'Evertors (Peroneus Longus/Brevis)',
    'Intrinsic Foot Muscles'
  ]
};

const STRENGTH_GRADES = [
  { value: 0, label: '0/5', description: 'No Contraction', color: '#f44336' },
  { value: 1, label: '1/5', description: 'Trace Contraction', color: '#ff5722' },
  { value: 2, label: '2/5', description: 'Poor (Gravity Eliminated)', color: '#ff9800' },
  { value: 3, label: '3/5', description: 'Fair (Against Gravity)', color: '#ffc107' },
  { value: 4, label: '4/5', description: 'Good (Some Resistance)', color: '#8bc34a' },
  { value: 5, label: '5/5', description: 'Normal (Full Resistance)', color: '#4caf50' }
];

export default function MuscleStrengthTest({ muscleStrength, onChange }: MuscleStrengthTestProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('');

  const addMuscleTest = () => {
    if (!selectedMuscle || muscleStrength[selectedMuscle]) return;

    onChange({
      ...muscleStrength,
      [selectedMuscle]: {
        grade: 5,
        notes: '',
        compensation: false
      }
    });

    setSelectedMuscle('');
  };

  const updateMuscleData = (muscle: string, field: string, value: any) => {
    onChange({
      ...muscleStrength,
      [muscle]: {
        ...muscleStrength[muscle],
        [field]: value
      }
    });
  };

  const removeMuscleTest = (muscle: string) => {
    const updated = { ...muscleStrength };
    delete updated[muscle];
    onChange(updated);
  };

  const getStrengthInfo = (grade: number) => {
    return STRENGTH_GRADES.find(g => g.value === grade) || STRENGTH_GRADES[5];
  };

  const getAverageStrength = () => {
    const grades = Object.values(muscleStrength).map(data => data.grade);
    if (grades.length === 0) return 0;
    return grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
  };

  const getWeaknessCount = () => {
    return Object.values(muscleStrength).filter(data => data.grade < 4).length;
  };

  const getCompensationCount = () => {
    return Object.values(muscleStrength).filter(data => data.compensation).length;
  };

  return (
    <Box>
      {/* Add New Muscle Test */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon sx={{ color: '#125d60' }} />
          Add Muscle Strength Test
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Select Muscle Group</InputLabel>
              <Select
                value={selectedGroup}
                onChange={(e) => {
                  setSelectedGroup(e.target.value);
                  setSelectedMuscle('');
                }}
              >
                {Object.keys(MUSCLE_GROUPS).map((group) => (
                  <MenuItem key={group} value={group}>
                    {group}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <FormControl fullWidth disabled={!selectedGroup}>
              <InputLabel>Select Muscle</InputLabel>
              <Select
                value={selectedMuscle}
                onChange={(e) => setSelectedMuscle(e.target.value)}
              >
                {selectedGroup && MUSCLE_GROUPS[selectedGroup as keyof typeof MUSCLE_GROUPS].map((muscle) => (
                  <MenuItem key={muscle} value={muscle} disabled={!!muscleStrength[muscle]}>
                    {muscle} {muscleStrength[muscle] && '(Already tested)'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Button
              variant="contained"
              onClick={addMuscleTest}
              disabled={!selectedMuscle || !!muscleStrength[selectedMuscle]}
              sx={{ bgcolor: '#125d60', '&:hover': { bgcolor: '#0e4a4d' }, height: '56px' }}
              fullWidth
            >
              Add Test
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Manual Muscle Testing Scale Reference */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#f8f9fa' }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InfoIcon sx={{ color: '#125d60' }} />
          Manual Muscle Testing Scale (0-5)
        </Typography>
        
        <Grid container spacing={1}>
          {STRENGTH_GRADES.map((grade) => (
            <Grid item xs={12} sm={6} md={4} lg={2} key={grade.value}>
              <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', textAlign: 'center' }}>
                <Chip
                  label={grade.label}
                  sx={{
                    bgcolor: grade.color,
                    color: 'white',
                    fontWeight: 'bold',
                    mb: 1
                  }}
                />
                <Typography variant="caption" display="block">
                  {grade.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Muscle Tests */}
      {Object.keys(muscleStrength).length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No muscle strength tests added yet. Select a muscle above to begin testing.
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Object.entries(muscleStrength).map(([muscle, data]) => {
            const strengthInfo = getStrengthInfo(data.grade);
            
            return (
              <Accordion key={muscle} defaultExpanded sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{
                    bgcolor: '#f8f9fa',
                    '&:hover': { bgcolor: '#e9ecef' }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', mr: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <StrengthIcon sx={{ color: '#125d60' }} />
                      <Typography variant="h6" fontWeight="bold">
                        {muscle}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Chip
                        label={strengthInfo.label}
                        sx={{
                          bgcolor: strengthInfo.color,
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                      />
                      
                      {data.compensation && (
                        <Tooltip title="Compensation noted">
                          <Chip
                            label="COMP"
                            size="small"
                            sx={{
                              bgcolor: '#ff9800',
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                        </Tooltip>
                      )}
                      
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeMuscleTest(muscle);
                        }}
                        sx={{ color: '#f44336' }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </AccordionSummary>
                
                <AccordionDetails sx={{ p: 3 }}>
                  <Grid container spacing={3}>
                    {/* Strength Grade */}
                    <Grid item xs={12} md={6}>
                      <Typography variant="body1" fontWeight="bold" gutterBottom>
                        Muscle Strength Grade
                      </Typography>
                      
                      <Box sx={{ mb: 2 }}>
                        <Rating
                          value={data.grade}
                          onChange={(e, value) => updateMuscleData(muscle, 'grade', value || 0)}
                          max={5}
                          size="large"
                          sx={{
                            '& .MuiRating-iconFilled': {
                              color: strengthInfo.color
                            }
                          }}
                        />
                        <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                          {strengthInfo.description}
                        </Typography>
                      </Box>
                      
                      {/* Alternative Grade Selection */}
                      <FormControl fullWidth size="small">
                        <InputLabel>Select Grade</InputLabel>
                        <Select
                          value={data.grade}
                          onChange={(e) => updateMuscleData(muscle, 'grade', e.target.value)}
                        >
                          {STRENGTH_GRADES.map((grade) => (
                            <MenuItem key={grade.value} value={grade.value}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Chip
                                  label={grade.label}
                                  size="small"
                                  sx={{
                                    bgcolor: grade.color,
                                    color: 'white',
                                    fontWeight: 'bold'
                                  }}
                                />
                                <Typography variant="body2">
                                  {grade.description}
                                </Typography>
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Additional Parameters */}
                    <Grid item xs={12} md={6}>
                      <Typography variant="body1" fontWeight="bold" gutterBottom>
                        Test Observations
                      </Typography>
                      
                      <FormControlLabel
                        control={
                          <Switch
                            checked={data.compensation}
                            onChange={(e) => updateMuscleData(muscle, 'compensation', e.target.checked)}
                          />
                        }
                        label="Compensation Present"
                        sx={{ mb: 2 }}
                      />
                      
                      {data.compensation && (
                        <Alert severity="warning" sx={{ mb: 2, borderRadius: 1 }}>
                          Compensatory movement patterns detected during testing
                        </Alert>
                      )}
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Common compensations to watch for:
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        • Substitution by other muscles
                        • Body positioning changes
                        • Use of momentum
                        • Abnormal movement patterns
                      </Typography>
                    </Grid>

                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                    </Grid>

                    {/* Notes */}
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Test Notes & Observations"
                        value={data.notes}
                        onChange={(e) => updateMuscleData(muscle, 'notes', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Document test position, patient cooperation, pain during test, compensations, or other relevant findings..."
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      )}

      {/* Summary Statistics */}
      {Object.keys(muscleStrength).length > 0 && (
        <Paper elevation={0} sx={{ p: 3, mt: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#f8f9fa' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TestIcon sx={{ color: '#125d60' }} />
            Strength Assessment Summary
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#125d60', fontWeight: 'bold' }}>
                  {Object.keys(muscleStrength).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Muscles Tested
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                  {getAverageStrength().toFixed(1)}/5
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Average Strength
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                  {getWeaknessCount()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Weak Muscles (&lt;4/5)
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                  {getCompensationCount()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Compensations
                </Typography>
              </Box>
            </Grid>
          </Grid>
          
          {/* Strength Distribution Chart */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="body1" fontWeight="bold" gutterBottom>
              Strength Grade Distribution
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, height: 40, alignItems: 'end' }}>
              {STRENGTH_GRADES.map((grade) => {
                const count = Object.values(muscleStrength).filter(data => data.grade === grade.value).length;
                const percentage = Object.keys(muscleStrength).length > 0 ? (count / Object.keys(muscleStrength).length) * 100 : 0;
                
                return (
                  <Tooltip key={grade.value} title={`${grade.label}: ${count} muscles (${percentage.toFixed(1)}%)`}>
                    <Box
                      sx={{
                        flex: 1,
                        height: `${Math.max(percentage, 5)}%`,
                        bgcolor: grade.color,
                        borderRadius: '4px 4px 0 0',
                        display: 'flex',
                        alignItems: 'end',
                        justifyContent: 'center',
                        pb: 1,
                        cursor: 'pointer'
                      }}
                    >
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold' }}>
                        {count > 0 ? count : ''}
                      </Typography>
                    </Box>
                  </Tooltip>
                );
              })}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              {STRENGTH_GRADES.map((grade) => (
                <Box key={grade.value} sx={{ flex: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    {grade.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Paper>
      )}
    </Box>
  );
}
