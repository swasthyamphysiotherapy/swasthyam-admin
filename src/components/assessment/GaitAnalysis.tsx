'use client';

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
  Avatar,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  FormControlLabel,
  Checkbox,
  Radio,
  RadioGroup,
  Slider,
  Paper,
  Divider,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  DirectionsWalk as WalkIcon,
  Timer as TimerIcon,
  Speed as SpeedIcon,
  Straighten as MeasureIcon,
  Assessment as AssessmentIcon,
  Videocam as VideoIcon,
  Add as AddIcon,
  PlayArrow as PlayIcon
} from '@mui/icons-material';

interface GaitAnalysisProps {
  data: {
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
      initialContact: {
        left: string;
        right: string;
        notes: string;
      };
      loadingResponse: {
        left: string;
        right: string;
        notes: string;
      };
      midStance: {
        left: string;
        right: string;
        notes: string;
      };
      terminalStance: {
        left: string;
        right: string;
        notes: string;
      };
      preSwing: {
        left: string;
        right: string;
        notes: string;
      };
    };
    swingPhase: {
      initialSwing: {
        left: string;
        right: string;
        notes: string;
      };
      midSwing: {
        left: string;
        right: string;
        notes: string;
      };
      terminalSwing: {
        left: string;
        right: string;
        notes: string;
      };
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
      tenMeterWalk: {
        time: number;
        assistiveDevice: string;
        observations: string;
      };
      tugTest: {
        time: number;
        observations: string;
        riskLevel: string;
      };
      dynamicBalance: {
        walkingWhileTalking: string;
        obstacleNavigation: string;
        directionChanges: string;
      };
      endurance: {
        sixMinuteWalk: {
          distance: number;
          heartRate: {
            resting: number;
            peak: number;
            recovery: number;
          };
          breathlessness: number;
          fatigue: number;
          observations: string;
        };
      };
    };
    environmentalFactors: {
      surfaces: string[];
      lighting: string;
      distractions: string;
      weather: string;
      footwear: string;
    };
    recommendations: {
      assistiveDevices: string[];
      gaitTraining: string[];
      strengthening: string[];
      balanceTraining: string[];
      environmentalModifications: string[];
    };
  };
  onChange: (data: any) => void;
}

export default function GaitAnalysis({ data, onChange }: GaitAnalysisProps) {
  const [activeAccordion, setActiveAccordion] = useState<string | false>('observational');

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setActiveAccordion(isExpanded ? panel : false);
  };

  const updateObservational = (field: string, value: any) => {
    const newData = {
      ...data,
      observational: {
        ...data.observational,
        [field]: value
      }
    };
    onChange(newData);
  };

  const updatePhaseAssessment = (phase: string, subPhase: string, side: string, value: string) => {
    const newData = {
      ...data,
      [phase]: {
        ...data[phase as keyof typeof data],
        [subPhase]: {
          ...(data[phase as keyof typeof data] as any)[subPhase],
          [side]: value
        }
      }
    };
    onChange(newData);
  };

  const updateFunctionalTest = (category: string, field: string, value: any) => {
    const newData = {
      ...data,
      functionalTests: {
        ...data.functionalTests,
        [category]: {
          ...data.functionalTests[category as keyof typeof data.functionalTests],
          [field]: value
        }
      }
    };
    onChange(newData);
  };

  const addGaitDeviation = () => {
    const newDeviation = {
      phase: '',
      deviation: '',
      bodySegment: '',
      severity: 'mild' as const,
      compensations: [],
      possibleCauses: []
    };
    const newData = {
      ...data,
      deviations: [...data.deviations, newDeviation]
    };
    onChange(newData);
  };

  const updateGaitDeviation = (index: number, field: string, value: any) => {
    const newDeviations = [...data.deviations];
    newDeviations[index] = { ...newDeviations[index], [field]: value };
    const newData = { ...data, deviations: newDeviations };
    onChange(newData);
  };

  const assistiveDevices = [
    'None', 'Single Point Cane', 'Quad Cane', 'Forearm Crutches', 
    'Axillary Crutches', 'Walker', 'Rollator', 'Wheelchair'
  ];

  const gaitPhases = [
    'Initial Contact', 'Loading Response', 'Mid Stance', 'Terminal Stance', 
    'Pre Swing', 'Initial Swing', 'Mid Swing', 'Terminal Swing'
  ];

  const bodySegments = [
    'Head/Trunk', 'Pelvis', 'Hip', 'Knee', 'Ankle', 'Foot', 'Upper Extremity'
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Avatar sx={{ bgcolor: 'info.main' }}>
          <WalkIcon />
        </Avatar>
        Gait Analysis
        <Chip label="Biomechanical Assessment" color="info" variant="outlined" />
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Gait Analysis Protocol:</strong> Observe patient walking at self-selected speed over level surface for multiple passes. 
          Analyze from anterior, posterior, and lateral views. Document temporal-spatial parameters and qualitative deviations.
        </Typography>
      </Alert>

      {/* Observational Gait Analysis */}
      <Accordion 
        expanded={activeAccordion === 'observational'} 
        onChange={handleAccordionChange('observational')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <WalkIcon color="primary" />
            <Typography variant="h6">Observational Gait Analysis</Typography>
            <Chip label="Temporal-Spatial" size="small" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    🚶 Basic Parameters
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Assistive Devices</InputLabel>
                        <Select
                          multiple
                          value={data.observational.assistiveDevices}
                          onChange={(e) => updateObservational('assistiveDevices', e.target.value)}
                        >
                          {assistiveDevices.map(device => (
                            <MenuItem key={device} value={device}>{device}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Gait Pattern"
                        value={data.observational.gaitPattern}
                        onChange={(e) => updateObservational('gaitPattern', e.target.value)}
                        placeholder="e.g., Antalgic, Trendelenburg, Hemiplegic"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Cadence (steps/min)"
                        value={data.observational.cadence}
                        onChange={(e) => updateObservational('cadence', parseInt(e.target.value))}
                        inputProps={{ min: 0, max: 200 }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Velocity"
                        value={data.observational.velocity}
                        onChange={(e) => updateObservational('velocity', e.target.value)}
                        placeholder="Slow/Normal/Fast"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Base of Support"
                        value={data.observational.baseOfSupport}
                        onChange={(e) => updateObservational('baseOfSupport', e.target.value)}
                        placeholder="Narrow/Normal/Wide"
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
                    📏 Step & Stride Measurements
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" gutterBottom>Step Length (cm)</Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Left"
                            type="number"
                            value={data.observational.stepLength.left}
                            onChange={(e) => updateObservational('stepLength', {
                              ...data.observational.stepLength,
                              left: parseInt(e.target.value)
                            })}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Right"
                            type="number"
                            value={data.observational.stepLength.right}
                            onChange={(e) => updateObservational('stepLength', {
                              ...data.observational.stepLength,
                              right: parseInt(e.target.value)
                            })}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Symmetry"
                            value={data.observational.stepLength.symmetry}
                            onChange={(e) => updateObservational('stepLength', {
                              ...data.observational.stepLength,
                              symmetry: e.target.value
                            })}
                          />
                        </Grid>
                      </Grid>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" gutterBottom>Stride Length (cm)</Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Left"
                            type="number"
                            value={data.observational.strideLength.left}
                            onChange={(e) => updateObservational('strideLength', {
                              ...data.observational.strideLength,
                              left: parseInt(e.target.value)
                            })}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Right"
                            type="number"
                            value={data.observational.strideLength.right}
                            onChange={(e) => updateObservational('strideLength', {
                              ...data.observational.strideLength,
                              right: parseInt(e.target.value)
                            })}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Symmetry"
                            value={data.observational.strideLength.symmetry}
                            onChange={(e) => updateObservational('strideLength', {
                              ...data.observational.strideLength,
                              symmetry: e.target.value
                            })}
                          />
                        </Grid>
                      </Grid>
                    </Grid>

                    <Grid item xs={12}>
                      <Typography variant="subtitle2" gutterBottom>Arm Swing</Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Left"
                            value={data.observational.armSwing.left}
                            onChange={(e) => updateObservational('armSwing', {
                              ...data.observational.armSwing,
                              left: e.target.value
                            })}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Right"
                            value={data.observational.armSwing.right}
                            onChange={(e) => updateObservational('armSwing', {
                              ...data.observational.armSwing,
                              right: e.target.value
                            })}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            size="small"
                            label="Symmetry"
                            value={data.observational.armSwing.symmetry}
                            onChange={(e) => updateObservational('armSwing', {
                              ...data.observational.armSwing,
                              symmetry: e.target.value
                            })}
                          />
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Stance Phase Analysis */}
      <Accordion 
        expanded={activeAccordion === 'stance'} 
        onChange={handleAccordionChange('stance')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AssessmentIcon color="primary" />
            <Typography variant="h6">Stance Phase Analysis (60% of Gait Cycle)</Typography>
            <Chip label="Weight Bearing" size="small" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'primary.50' }}>
                  <TableCell><strong>Phase</strong></TableCell>
                  <TableCell><strong>Left Side</strong></TableCell>
                  <TableCell><strong>Right Side</strong></TableCell>
                  <TableCell><strong>Notes</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.entries(data.stancePhase).map(([phase, phaseData]) => (
                  <TableRow key={phase}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {phase.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={(phaseData as any).left}
                        onChange={(e) => updatePhaseAssessment('stancePhase', phase, 'left', e.target.value)}
                        placeholder="Describe left side"
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={(phaseData as any).right}
                        onChange={(e) => updatePhaseAssessment('stancePhase', phase, 'right', e.target.value)}
                        placeholder="Describe right side"
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={(phaseData as any).notes}
                        onChange={(e) => updatePhaseAssessment('stancePhase', phase, 'notes', e.target.value)}
                        placeholder="Additional notes"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </AccordionDetails>
      </Accordion>

      {/* Swing Phase Analysis */}
      <Accordion 
        expanded={activeAccordion === 'swing'} 
        onChange={handleAccordionChange('swing')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <PlayIcon color="secondary" />
            <Typography variant="h6">Swing Phase Analysis (40% of Gait Cycle)</Typography>
            <Chip label="Non-Weight Bearing" size="small" color="secondary" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'secondary.50' }}>
                  <TableCell><strong>Phase</strong></TableCell>
                  <TableCell><strong>Left Side</strong></TableCell>
                  <TableCell><strong>Right Side</strong></TableCell>
                  <TableCell><strong>Notes</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.entries(data.swingPhase).map(([phase, phaseData]) => (
                  <TableRow key={phase}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {phase.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={(phaseData as any).left}
                        onChange={(e) => updatePhaseAssessment('swingPhase', phase, 'left', e.target.value)}
                        placeholder="Describe left side"
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={(phaseData as any).right}
                        onChange={(e) => updatePhaseAssessment('swingPhase', phase, 'right', e.target.value)}
                        placeholder="Describe right side"
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={(phaseData as any).notes}
                        onChange={(e) => updatePhaseAssessment('swingPhase', phase, 'notes', e.target.value)}
                        placeholder="Additional notes"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </AccordionDetails>
      </Accordion>

      {/* Functional Gait Tests */}
      <Accordion 
        expanded={activeAccordion === 'functional'} 
        onChange={handleAccordionChange('functional')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TimerIcon color="success" />
            <Typography variant="h6">Functional Gait Tests</Typography>
            <Chip label="Standardized Tests" size="small" color="success" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    ⏱️ 10-Meter Walk Test
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Time (seconds)"
                        value={data.functionalTests.tenMeterWalk.time}
                        onChange={(e) => updateFunctionalTest('tenMeterWalk', 'time', parseFloat(e.target.value))}
                        inputProps={{ step: 0.1 }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Assistive Device</InputLabel>
                        <Select
                          value={data.functionalTests.tenMeterWalk.assistiveDevice}
                          onChange={(e) => updateFunctionalTest('tenMeterWalk', 'assistiveDevice', e.target.value)}
                        >
                          {assistiveDevices.map(device => (
                            <MenuItem key={device} value={device}>{device}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={2}
                        label="Observations"
                        value={data.functionalTests.tenMeterWalk.observations}
                        onChange={(e) => updateFunctionalTest('tenMeterWalk', 'observations', e.target.value)}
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
                    🔄 Timed Up & Go Test
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Time (seconds)"
                        value={data.functionalTests.tugTest.time}
                        onChange={(e) => updateFunctionalTest('tugTest', 'time', parseFloat(e.target.value))}
                        inputProps={{ step: 0.1 }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Risk Level</InputLabel>
                        <Select
                          value={data.functionalTests.tugTest.riskLevel}
                          onChange={(e) => updateFunctionalTest('tugTest', 'riskLevel', e.target.value)}
                        >
                          <MenuItem value="low">🟢 Low Risk (&lt;10s)</MenuItem>
                          <MenuItem value="moderate">🟡 Moderate Risk (10-20s)</MenuItem>
                          <MenuItem value="high">🔴 High Risk (&gt;20s)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={2}
                        label="Observations"
                        value={data.functionalTests.tugTest.observations}
                        onChange={(e) => updateFunctionalTest('tugTest', 'observations', e.target.value)}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    🚶‍♂️ 6-Minute Walk Test
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Distance (meters)"
                        value={data.functionalTests.endurance.sixMinuteWalk.distance}
                        onChange={(e) => updateFunctionalTest('endurance', 'sixMinuteWalk', {
                          ...data.functionalTests.endurance.sixMinuteWalk,
                          distance: parseInt(e.target.value)
                        })}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Resting HR"
                        value={data.functionalTests.endurance.sixMinuteWalk.heartRate.resting}
                        onChange={(e) => updateFunctionalTest('endurance', 'sixMinuteWalk', {
                          ...data.functionalTests.endurance.sixMinuteWalk,
                          heartRate: {
                            ...data.functionalTests.endurance.sixMinuteWalk.heartRate,
                            resting: parseInt(e.target.value)
                          }
                        })}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Peak HR"
                        value={data.functionalTests.endurance.sixMinuteWalk.heartRate.peak}
                        onChange={(e) => updateFunctionalTest('endurance', 'sixMinuteWalk', {
                          ...data.functionalTests.endurance.sixMinuteWalk,
                          heartRate: {
                            ...data.functionalTests.endurance.sixMinuteWalk.heartRate,
                            peak: parseInt(e.target.value)
                          }
                        })}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Recovery HR"
                        value={data.functionalTests.endurance.sixMinuteWalk.heartRate.recovery}
                        onChange={(e) => updateFunctionalTest('endurance', 'sixMinuteWalk', {
                          ...data.functionalTests.endurance.sixMinuteWalk,
                          heartRate: {
                            ...data.functionalTests.endurance.sixMinuteWalk.heartRate,
                            recovery: parseInt(e.target.value)
                          }
                        })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={3}
                        label="Observations"
                        value={data.functionalTests.endurance.sixMinuteWalk.observations}
                        onChange={(e) => updateFunctionalTest('endurance', 'sixMinuteWalk', {
                          ...data.functionalTests.endurance.sixMinuteWalk,
                          observations: e.target.value
                        })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Gait Deviations */}
      <Accordion 
        expanded={activeAccordion === 'deviations'} 
        onChange={handleAccordionChange('deviations')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AssessmentIcon color="error" />
            <Typography variant="h6">Gait Deviations</Typography>
            <Chip label={`${data.deviations.length} Deviations`} size="small" color="error" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          {data.deviations.map((deviation, index) => (
            <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Phase</InputLabel>
                    <Select
                      value={deviation.phase}
                      onChange={(e) => updateGaitDeviation(index, 'phase', e.target.value)}
                    >
                      {gaitPhases.map(phase => (
                        <MenuItem key={phase} value={phase}>{phase}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Body Segment</InputLabel>
                    <Select
                      value={deviation.bodySegment}
                      onChange={(e) => updateGaitDeviation(index, 'bodySegment', e.target.value)}
                    >
                      {bodySegments.map(segment => (
                        <MenuItem key={segment} value={segment}>{segment}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Deviation"
                    value={deviation.deviation}
                    onChange={(e) => updateGaitDeviation(index, 'deviation', e.target.value)}
                    placeholder="Describe the deviation"
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Severity</InputLabel>
                    <Select
                      value={deviation.severity}
                      onChange={(e) => updateGaitDeviation(index, 'severity', e.target.value)}
                    >
                      <MenuItem value="mild">🟡 Mild</MenuItem>
                      <MenuItem value="moderate">🟠 Moderate</MenuItem>
                      <MenuItem value="severe">🔴 Severe</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <IconButton 
                    color="error" 
                    onClick={() => {
                      const newDeviations = data.deviations.filter((_, i) => i !== index);
                      onChange({ ...data, deviations: newDeviations });
                    }}
                    size="small"
                  >
                    ❌
                  </IconButton>
                </Grid>
              </Grid>
            </Paper>
          ))}
          
          <Box sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              onClick={addGaitDeviation}
              startIcon={<AddIcon />}
              size="small"
            >
              Add Gait Deviation
            </Button>
          </Box>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
