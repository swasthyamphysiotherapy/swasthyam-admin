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
  Slider,
  Switch,
  FormControlLabel,
  Chip,
  Alert,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Straighten as RulerIcon,
  Timeline as GraphIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from '@mui/icons-material';

interface ROMData {
  active: { [movement: string]: number };
  passive: { [movement: string]: number };
  painOnMovement: boolean;
  endFeel: string;
  notes: string;
}

interface ROMAssessmentProps {
  rangeOfMotion: { [joint: string]: ROMData };
  onChange: (rangeOfMotion: { [joint: string]: ROMData }) => void;
}

const JOINTS_AND_MOVEMENTS = {
  'Cervical Spine': {
    movements: ['Flexion', 'Extension', 'Left Lateral Flexion', 'Right Lateral Flexion', 'Left Rotation', 'Right Rotation'],
    normalRanges: { 'Flexion': 50, 'Extension': 60, 'Left Lateral Flexion': 45, 'Right Lateral Flexion': 45, 'Left Rotation': 80, 'Right Rotation': 80 }
  },
  'Lumbar Spine': {
    movements: ['Flexion', 'Extension', 'Left Lateral Flexion', 'Right Lateral Flexion'],
    normalRanges: { 'Flexion': 60, 'Extension': 25, 'Left Lateral Flexion': 25, 'Right Lateral Flexion': 25 }
  },
  'Shoulder': {
    movements: ['Flexion', 'Extension', 'Abduction', 'Adduction', 'Internal Rotation', 'External Rotation'],
    normalRanges: { 'Flexion': 180, 'Extension': 60, 'Abduction': 180, 'Adduction': 30, 'Internal Rotation': 70, 'External Rotation': 90 }
  },
  'Elbow': {
    movements: ['Flexion', 'Extension'],
    normalRanges: { 'Flexion': 150, 'Extension': 0 }
  },
  'Wrist': {
    movements: ['Flexion', 'Extension', 'Radial Deviation', 'Ulnar Deviation'],
    normalRanges: { 'Flexion': 80, 'Extension': 70, 'Radial Deviation': 20, 'Ulnar Deviation': 30 }
  },
  'Hip': {
    movements: ['Flexion', 'Extension', 'Abduction', 'Adduction', 'Internal Rotation', 'External Rotation'],
    normalRanges: { 'Flexion': 120, 'Extension': 30, 'Abduction': 45, 'Adduction': 30, 'Internal Rotation': 45, 'External Rotation': 45 }
  },
  'Knee': {
    movements: ['Flexion', 'Extension'],
    normalRanges: { 'Flexion': 135, 'Extension': 0 }
  },
  'Ankle': {
    movements: ['Dorsiflexion', 'Plantarflexion', 'Inversion', 'Eversion'],
    normalRanges: { 'Dorsiflexion': 20, 'Plantarflexion': 50, 'Inversion': 35, 'Eversion': 15 }
  }
};

const END_FEEL_OPTIONS = [
  'Soft',
  'Firm',
  'Hard',
  'Empty',
  'Spasm',
  'Springy Block'
];

export default function ROMAssessment({ rangeOfMotion, onChange }: ROMAssessmentProps) {
  const [selectedJoint, setSelectedJoint] = useState<string>('');

  const addJointAssessment = () => {
    if (!selectedJoint || rangeOfMotion[selectedJoint]) return;

    const jointData = JOINTS_AND_MOVEMENTS[selectedJoint as keyof typeof JOINTS_AND_MOVEMENTS];
    const newROMData: ROMData = {
      active: {},
      passive: {},
      painOnMovement: false,
      endFeel: '',
      notes: ''
    };

    // Initialize movements with 0 values
    jointData.movements.forEach(movement => {
      newROMData.active[movement] = 0;
      newROMData.passive[movement] = 0;
    });

    onChange({
      ...rangeOfMotion,
      [selectedJoint]: newROMData
    });

    setSelectedJoint('');
  };

  const updateJointData = (joint: string, field: string, value: any) => {
    onChange({
      ...rangeOfMotion,
      [joint]: {
        ...rangeOfMotion[joint],
        [field]: value
      }
    });
  };

  const updateMovementRange = (joint: string, type: 'active' | 'passive', movement: string, value: number) => {
    onChange({
      ...rangeOfMotion,
      [joint]: {
        ...rangeOfMotion[joint],
        [type]: {
          ...rangeOfMotion[joint][type],
          [movement]: value
        }
      }
    });
  };

  const removeJointAssessment = (joint: string) => {
    const updated = { ...rangeOfMotion };
    delete updated[joint];
    onChange(updated);
  };

  const getColorForRange = (actual: number, normal: number) => {
    const percentage = (actual / normal) * 100;
    if (percentage >= 90) return '#4caf50'; // Green - Normal
    if (percentage >= 70) return '#ff9800'; // Orange - Mild limitation
    if (percentage >= 50) return '#f44336'; // Red - Moderate limitation
    return '#9e9e9e'; // Grey - Severe limitation
  };

  return (
    <Box>
      {/* Add New Joint Assessment */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon sx={{ color: '#125d60' }} />
          Add Joint Assessment
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Select Joint</InputLabel>
            <Select
              value={selectedJoint}
              onChange={(e) => setSelectedJoint(e.target.value)}
            >
              {Object.keys(JOINTS_AND_MOVEMENTS).map((joint) => (
                <MenuItem key={joint} value={joint} disabled={!!rangeOfMotion[joint]}>
                  {joint} {rangeOfMotion[joint] && '(Already assessed)'}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Button
            variant="contained"
            onClick={addJointAssessment}
            disabled={!selectedJoint || !!rangeOfMotion[selectedJoint]}
            sx={{ bgcolor: '#125d60', '&:hover': { bgcolor: '#0e4a4d' } }}
          >
            Add Assessment
          </Button>
        </Box>
      </Paper>

      {/* Joint Assessments */}
      {Object.keys(rangeOfMotion).length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No joint assessments added yet. Select a joint above to begin ROM testing.
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Object.entries(rangeOfMotion).map(([joint, data]) => {
            const jointInfo = JOINTS_AND_MOVEMENTS[joint as keyof typeof JOINTS_AND_MOVEMENTS];
            
            return (
              <Accordion key={joint} defaultExpanded sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{
                    bgcolor: '#f8f9fa',
                    '&:hover': { bgcolor: '#e9ecef' }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', mr: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <RulerIcon sx={{ color: '#125d60' }} />
                      <Typography variant="h6" fontWeight="bold">
                        {joint}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {/* Progress indicators */}
                      <Box sx={{ display: 'flex', gap: 1 }}>                        {jointInfo.movements.map((movement) => {
                          const activeRange = data.active[movement] || 0;
                          const normalRange = (jointInfo.normalRanges as any)[movement] || 100;
                          const color = getColorForRange(activeRange, normalRange);
                          
                          return (
                            <Tooltip key={movement} title={`${movement}: ${activeRange}°/${normalRange}°`}>
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  bgcolor: color,
                                  border: '1px solid #ccc'
                                }}
                              />
                            </Tooltip>
                          );
                        })}
                      </Box>
                      
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeJointAssessment(joint);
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
                    {/* Range of Motion Measurements */}
                    <Grid item xs={12}>
                      <Typography variant="h6" gutterBottom sx={{ color: '#125d60', fontWeight: 'bold' }}>
                        Range of Motion (degrees)
                      </Typography>
                      
                      <Grid container spacing={2}>                        {jointInfo.movements.map((movement) => {
                          const normalRange = (jointInfo.normalRanges as any)[movement];
                          const activeRange = data.active[movement] || 0;
                          const passiveRange = data.passive[movement] || 0;
                          
                          return (
                            <Grid item xs={12} sm={6} md={4} key={movement}>
                              <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                                <Typography variant="body1" fontWeight="bold" gutterBottom>
                                  {movement}
                                  <Chip
                                    size="small"
                                    label={`Normal: ${normalRange}°`}
                                    sx={{ ml: 1, bgcolor: '#e3f2fd' }}
                                  />
                                </Typography>
                                
                                {/* Active ROM */}
                                <Box sx={{ mb: 2 }}>
                                  <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Active ROM
                                  </Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Slider
                                      value={activeRange}
                                      onChange={(e, value) => updateMovementRange(joint, 'active', movement, value as number)}
                                      min={0}
                                      max={Math.max(normalRange * 1.2, 180)}
                                      step={5}
                                      valueLabelDisplay="auto"
                                      sx={{
                                        '& .MuiSlider-track': {
                                          backgroundColor: getColorForRange(activeRange, normalRange)
                                        },
                                        '& .MuiSlider-thumb': {
                                          backgroundColor: getColorForRange(activeRange, normalRange)
                                        }
                                      }}
                                    />
                                    <TextField
                                      size="small"
                                      value={activeRange}
                                      onChange={(e) => updateMovementRange(joint, 'active', movement, parseInt(e.target.value) || 0)}
                                      sx={{ width: 70 }}
                                      InputProps={{ endAdornment: '°' }}
                                    />
                                  </Box>
                                </Box>
                                
                                {/* Passive ROM */}
                                <Box>
                                  <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Passive ROM
                                  </Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Slider
                                      value={passiveRange}
                                      onChange={(e, value) => updateMovementRange(joint, 'passive', movement, value as number)}
                                      min={0}
                                      max={Math.max(normalRange * 1.2, 180)}
                                      step={5}
                                      valueLabelDisplay="auto"
                                      sx={{
                                        '& .MuiSlider-track': {
                                          backgroundColor: getColorForRange(passiveRange, normalRange)
                                        },
                                        '& .MuiSlider-thumb': {
                                          backgroundColor: getColorForRange(passiveRange, normalRange)
                                        }
                                      }}
                                    />
                                    <TextField
                                      size="small"
                                      value={passiveRange}
                                      onChange={(e) => updateMovementRange(joint, 'passive', movement, parseInt(e.target.value) || 0)}
                                      sx={{ width: 70 }}
                                      InputProps={{ endAdornment: '°' }}
                                    />
                                  </Box>
                                </Box>
                                
                                {/* Range Status */}
                                <Box sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <Typography variant="caption" color="text.secondary">
                                    {Math.round((activeRange / normalRange) * 100)}% of normal
                                  </Typography>
                                  {activeRange >= normalRange * 0.9 ? (
                                    <CheckIcon sx={{ color: '#4caf50', fontSize: 16 }} />
                                  ) : (
                                    <CloseIcon sx={{ color: '#f44336', fontSize: 16 }} />
                                  )}
                                </Box>
                              </Paper>
                            </Grid>
                          );
                        })}
                      </Grid>
                    </Grid>

                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                    </Grid>

                    {/* Additional Assessment Parameters */}
                    <Grid item xs={12} md={6}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={data.painOnMovement}
                            onChange={(e) => updateJointData(joint, 'painOnMovement', e.target.checked)}
                          />
                        }
                        label="Pain on Movement"
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>End Feel</InputLabel>
                        <Select
                          value={data.endFeel}
                          onChange={(e) => updateJointData(joint, 'endFeel', e.target.value)}
                        >
                          {END_FEEL_OPTIONS.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Assessment Notes"
                        value={data.notes}
                        onChange={(e) => updateJointData(joint, 'notes', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Document any limitations, compensatory movements, or relevant findings..."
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
      {Object.keys(rangeOfMotion).length > 0 && (
        <Paper elevation={0} sx={{ p: 3, mt: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#f8f9fa' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GraphIcon sx={{ color: '#125d60' }} />
            Assessment Summary
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#125d60', fontWeight: 'bold' }}>
                  {Object.keys(rangeOfMotion).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Joints Assessed
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                  {Object.values(rangeOfMotion).filter(data => data.painOnMovement).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Painful Movements
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                  {Object.values(rangeOfMotion).reduce((acc, data) => {
                    return acc + Object.keys(data.active).length;
                  }, 0)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Movements
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                  {Object.values(rangeOfMotion).filter(data => data.endFeel).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  End Feel Documented
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Box>
  );
}
