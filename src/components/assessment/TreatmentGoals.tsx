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
  FormControlLabel,
  Checkbox,
  Radio,
  RadioGroup,
  Slider,
  Paper,
  Divider,
  IconButton,
  Tooltip,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Flag as GoalIcon,
  Timeline as TimelineIcon,
  Assignment as TaskIcon,
  Home as HomeIcon,
  Warning as WarningIcon,
  Block as BlockIcon,
  TrendingUp as ProgressIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';

interface TreatmentGoalsProps {
  data: {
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
    treatmentPlan: {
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
  };
  onChange: (data: any) => void;
}

export default function TreatmentGoals({ data, onChange }: TreatmentGoalsProps) {
  const [activeAccordion, setActiveAccordion] = useState<string | false>('shortTerm');

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setActiveAccordion(isExpanded ? panel : false);
  };

  const addShortTermGoal = () => {
    const newGoal = {
      goal: '',
      timeframe: '',
      measurable: '',
      priority: 'medium' as const,
      category: '',
      status: 'not-started' as const
    };
    const newData = {
      ...data,
      shortTermGoals: [...data.shortTermGoals, newGoal]
    };
    onChange(newData);
  };

  const addLongTermGoal = () => {
    const newGoal = {
      goal: '',
      timeframe: '',
      measurable: '',
      priority: 'medium' as const,
      category: '',
      status: 'not-started' as const
    };
    const newData = {
      ...data,
      longTermGoals: [...data.longTermGoals, newGoal]
    };
    onChange(newData);
  };

  const updateShortTermGoal = (index: number, field: string, value: any) => {
    const newGoals = [...data.shortTermGoals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    const newData = { ...data, shortTermGoals: newGoals };
    onChange(newData);
  };

  const updateLongTermGoal = (index: number, field: string, value: any) => {
    const newGoals = [...data.longTermGoals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    const newData = { ...data, longTermGoals: newGoals };
    onChange(newData);
  };

  const addIntervention = () => {
    const newIntervention = {
      intervention: '',
      frequency: '',
      duration: '',
      rationale: '',
      progressIndicators: []
    };
    const newData = {
      ...data,
      treatmentPlan: {
        ...data.treatmentPlan,
        interventions: [...data.treatmentPlan.interventions, newIntervention]
      }
    };
    onChange(newData);
  };

  const addHomeExercise = () => {
    const newExercise = {
      exercise: '',
      sets: 1,
      reps: '',
      frequency: '',
      instructions: '',
      progressions: []
    };
    const newData = {
      ...data,
      treatmentPlan: {
        ...data.treatmentPlan,
        homeExerciseProgram: [...data.treatmentPlan.homeExerciseProgram, newExercise]
      }
    };
    onChange(newData);
  };

  const goalCategories = [
    'Pain Management', 'Range of Motion', 'Strength', 'Balance', 'Coordination',
    'Endurance', 'Functional Mobility', 'Activities of Daily Living', 'Work/Sport Return',
    'Posture', 'Education', 'Equipment Training'
  ];

  const priorityColors = {
    high: 'error',
    medium: 'warning', 
    low: 'success'
  } as const;

  const statusColors = {
    'not-started': 'default',
    'in-progress': 'primary',
    'achieved': 'success',
    'modified': 'warning'
  } as const;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Avatar sx={{ bgcolor: 'success.main' }}>
          <GoalIcon />
        </Avatar>
        Treatment Goals & Plan
        <Chip label="SMART Goals" color="success" variant="outlined" />
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>SMART Goals Framework:</strong> All goals should be Specific, Measurable, Achievable, Relevant, and Time-bound. 
          Include functional outcomes and patient-centered objectives.
        </Typography>
      </Alert>

      {/* Short-Term Goals */}
      <Accordion 
        expanded={activeAccordion === 'shortTerm'} 
        onChange={handleAccordionChange('shortTerm')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ScheduleIcon color="primary" />
            <Typography variant="h6">Short-Term Goals (1-4 weeks)</Typography>
            <Chip label={`${data.shortTermGoals.length} Goals`} size="small" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          {data.shortTermGoals.map((goal, index) => (
            <Paper key={index} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Goal Statement"
                    value={goal.goal}
                    onChange={(e) => updateShortTermGoal(index, 'goal', e.target.value)}
                    placeholder="Describe the specific goal"
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Measurable Outcome"
                    value={goal.measurable}
                    onChange={(e) => updateShortTermGoal(index, 'measurable', e.target.value)}
                    placeholder="How will progress be measured?"
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Timeframe"
                    value={goal.timeframe}
                    onChange={(e) => updateShortTermGoal(index, 'timeframe', e.target.value)}
                    placeholder="e.g., Within 2 weeks"
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={goal.category}
                      onChange={(e) => updateShortTermGoal(index, 'category', e.target.value)}
                    >
                      {goalCategories.map(category => (
                        <MenuItem key={category} value={category}>{category}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Priority</InputLabel>
                    <Select
                      value={goal.priority}
                      onChange={(e) => updateShortTermGoal(index, 'priority', e.target.value)}
                    >
                      <MenuItem value="high">🔴 High</MenuItem>
                      <MenuItem value="medium">🟡 Medium</MenuItem>
                      <MenuItem value="low">🟢 Low</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={goal.status}
                      onChange={(e) => updateShortTermGoal(index, 'status', e.target.value)}
                    >
                      <MenuItem value="not-started">⚪ Not Started</MenuItem>
                      <MenuItem value="in-progress">🔵 In Progress</MenuItem>
                      <MenuItem value="achieved">🟢 Achieved</MenuItem>
                      <MenuItem value="modified">🟡 Modified</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={1}>
                  <IconButton 
                    color="error" 
                    onClick={() => {
                      const newGoals = data.shortTermGoals.filter((_, i) => i !== index);
                      onChange({ ...data, shortTermGoals: newGoals });
                    }}
                    size="small"
                  >
                    <RemoveIcon />
                  </IconButton>
                </Grid>
              </Grid>
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip 
                  label={goal.priority} 
                  color={priorityColors[goal.priority]} 
                  size="small" 
                />
                <Chip 
                  label={goal.status.replace('-', ' ')} 
                  color={statusColors[goal.status]} 
                  size="small" 
                />
                {goal.category && <Chip label={goal.category} variant="outlined" size="small" />}
              </Box>
            </Paper>
          ))}
          
          <Box sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              onClick={addShortTermGoal}
              startIcon={<AddIcon />}
              size="small"
            >
              Add Short-Term Goal
            </Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Long-Term Goals */}
      <Accordion 
        expanded={activeAccordion === 'longTerm'} 
        onChange={handleAccordionChange('longTerm')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TimelineIcon color="secondary" />
            <Typography variant="h6">Long-Term Goals (1-6 months)</Typography>
            <Chip label={`${data.longTermGoals.length} Goals`} size="small" color="secondary" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          {data.longTermGoals.map((goal, index) => (
            <Paper key={index} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Goal Statement"
                    value={goal.goal}
                    onChange={(e) => updateLongTermGoal(index, 'goal', e.target.value)}
                    placeholder="Describe the specific long-term goal"
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Measurable Outcome"
                    value={goal.measurable}
                    onChange={(e) => updateLongTermGoal(index, 'measurable', e.target.value)}
                    placeholder="How will progress be measured?"
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Timeframe"
                    value={goal.timeframe}
                    onChange={(e) => updateLongTermGoal(index, 'timeframe', e.target.value)}
                    placeholder="e.g., Within 3 months"
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={goal.category}
                      onChange={(e) => updateLongTermGoal(index, 'category', e.target.value)}
                    >
                      {goalCategories.map(category => (
                        <MenuItem key={category} value={category}>{category}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Priority</InputLabel>
                    <Select
                      value={goal.priority}
                      onChange={(e) => updateLongTermGoal(index, 'priority', e.target.value)}
                    >
                      <MenuItem value="high">🔴 High</MenuItem>
                      <MenuItem value="medium">🟡 Medium</MenuItem>
                      <MenuItem value="low">🟢 Low</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={goal.status}
                      onChange={(e) => updateLongTermGoal(index, 'status', e.target.value)}
                    >
                      <MenuItem value="not-started">⚪ Not Started</MenuItem>
                      <MenuItem value="in-progress">🔵 In Progress</MenuItem>
                      <MenuItem value="achieved">🟢 Achieved</MenuItem>
                      <MenuItem value="modified">🟡 Modified</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={1}>
                  <IconButton 
                    color="error" 
                    onClick={() => {
                      const newGoals = data.longTermGoals.filter((_, i) => i !== index);
                      onChange({ ...data, longTermGoals: newGoals });
                    }}
                    size="small"
                  >
                    <RemoveIcon />
                  </IconButton>
                </Grid>
              </Grid>
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip 
                  label={goal.priority} 
                  color={priorityColors[goal.priority]} 
                  size="small" 
                />
                <Chip 
                  label={goal.status.replace('-', ' ')} 
                  color={statusColors[goal.status]} 
                  size="small" 
                />
                {goal.category && <Chip label={goal.category} variant="outlined" size="small" />}
              </Box>
            </Paper>
          ))}
          
          <Box sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              onClick={addLongTermGoal}
              startIcon={<AddIcon />}
              size="small"
            >
              Add Long-Term Goal
            </Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Treatment Plan */}
      <Accordion 
        expanded={activeAccordion === 'treatment'} 
        onChange={handleAccordionChange('treatment')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TaskIcon color="info" />
            <Typography variant="h6">Treatment Plan & Interventions</Typography>
            <Chip label="Evidence-Based" size="small" color="info" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    🎯 Treatment Interventions
                  </Typography>
                  {data.treatmentPlan.interventions.map((intervention, index) => (
                    <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Intervention"
                            value={intervention.intervention}
                            onChange={(e) => {
                              const newInterventions = [...data.treatmentPlan.interventions];
                              newInterventions[index] = { ...newInterventions[index], intervention: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, interventions: newInterventions }
                              });
                            }}
                            placeholder="Describe the intervention"
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Frequency"
                            value={intervention.frequency}
                            onChange={(e) => {
                              const newInterventions = [...data.treatmentPlan.interventions];
                              newInterventions[index] = { ...newInterventions[index], frequency: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, interventions: newInterventions }
                              });
                            }}
                            placeholder="e.g., 3x/week"
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Duration"
                            value={intervention.duration}
                            onChange={(e) => {
                              const newInterventions = [...data.treatmentPlan.interventions];
                              newInterventions[index] = { ...newInterventions[index], duration: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, interventions: newInterventions }
                              });
                            }}
                            placeholder="e.g., 45 min"
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => {
                              const newInterventions = data.treatmentPlan.interventions.filter((_, i) => i !== index);
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, interventions: newInterventions }
                              });
                            }}
                          >
                            <RemoveIcon />
                          </IconButton>
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Rationale"
                            value={intervention.rationale}
                            onChange={(e) => {
                              const newInterventions = [...data.treatmentPlan.interventions];
                              newInterventions[index] = { ...newInterventions[index], rationale: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, interventions: newInterventions }
                              });
                            }}
                            placeholder="Evidence-based rationale for this intervention"
                            multiline
                            rows={2}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                  <Button
                    variant="outlined"
                    onClick={addIntervention}
                    startIcon={<AddIcon />}
                    size="small"
                    fullWidth
                  >
                    Add Intervention
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    🏠 Home Exercise Program
                  </Typography>
                  {data.treatmentPlan.homeExerciseProgram.map((exercise, index) => (
                    <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Exercise"
                            value={exercise.exercise}
                            onChange={(e) => {
                              const newExercises = [...data.treatmentPlan.homeExerciseProgram];
                              newExercises[index] = { ...newExercises[index], exercise: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, homeExerciseProgram: newExercises }
                              });
                            }}
                            placeholder="Exercise name"
                          />
                        </Grid>
                        <Grid item xs={3}>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            label="Sets"
                            value={exercise.sets}
                            onChange={(e) => {
                              const newExercises = [...data.treatmentPlan.homeExerciseProgram];
                              newExercises[index] = { ...newExercises[index], sets: parseInt(e.target.value) };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, homeExerciseProgram: newExercises }
                              });
                            }}
                          />
                        </Grid>
                        <Grid item xs={3}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Reps"
                            value={exercise.reps}
                            onChange={(e) => {
                              const newExercises = [...data.treatmentPlan.homeExerciseProgram];
                              newExercises[index] = { ...newExercises[index], reps: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, homeExerciseProgram: newExercises }
                              });
                            }}
                            placeholder="e.g., 10-15"
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Frequency"
                            value={exercise.frequency}
                            onChange={(e) => {
                              const newExercises = [...data.treatmentPlan.homeExerciseProgram];
                              newExercises[index] = { ...newExercises[index], frequency: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, homeExerciseProgram: newExercises }
                              });
                            }}
                            placeholder="Daily/2x day"
                          />
                        </Grid>
                        <Grid item xs={2}>
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => {
                              const newExercises = data.treatmentPlan.homeExerciseProgram.filter((_, i) => i !== index);
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, homeExerciseProgram: newExercises }
                              });
                            }}
                          >
                            <RemoveIcon />
                          </IconButton>
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Instructions"
                            value={exercise.instructions}
                            onChange={(e) => {
                              const newExercises = [...data.treatmentPlan.homeExerciseProgram];
                              newExercises[index] = { ...newExercises[index], instructions: e.target.value };
                              onChange({
                                ...data,
                                treatmentPlan: { ...data.treatmentPlan, homeExerciseProgram: newExercises }
                              });
                            }}
                            placeholder="Detailed instructions for patient"
                            multiline
                            rows={2}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                  <Button
                    variant="outlined"
                    onClick={addHomeExercise}
                    startIcon={<AddIcon />}
                    size="small"
                    fullWidth
                  >
                    Add Home Exercise
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Diagnosis & Prognosis */}
      <Accordion 
        expanded={activeAccordion === 'diagnosis'} 
        onChange={handleAccordionChange('diagnosis')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AssessmentIcon color="error" />
            <Typography variant="h6">Diagnosis & Prognosis</Typography>
            <Chip label="Clinical Reasoning" size="small" color="error" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    🩺 Physical Therapy Diagnosis
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Primary Diagnosis"
                        value={data.diagnosis.primary}
                        onChange={(e) => onChange({
                          ...data,
                          diagnosis: { ...data.diagnosis, primary: e.target.value }
                        })}
                        placeholder="Primary movement system diagnosis"
                        multiline
                        rows={2}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Secondary Diagnoses"
                        value={data.diagnosis.secondary.join(', ')}
                        onChange={(e) => onChange({
                          ...data,
                          diagnosis: { ...data.diagnosis, secondary: e.target.value.split(', ').filter(Boolean) }
                        })}
                        placeholder="Secondary diagnoses (comma-separated)"
                        multiline
                        rows={2}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="ICD-10 Codes"
                        value={data.diagnosis.icdCodes.join(', ')}
                        onChange={(e) => onChange({
                          ...data,
                          diagnosis: { ...data.diagnosis, icdCodes: e.target.value.split(', ').filter(Boolean) }
                        })}
                        placeholder="ICD-10 codes (comma-separated)"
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
                    📈 Prognosis
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Overall Prognosis"
                        value={data.prognosis.overall}
                        onChange={(e) => onChange({
                          ...data,
                          prognosis: { ...data.prognosis, overall: e.target.value }
                        })}
                        placeholder="Excellent/Good/Fair/Poor"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Expected Timeframe"
                        value={data.prognosis.timeframe}
                        onChange={(e) => onChange({
                          ...data,
                          prognosis: { ...data.prognosis, timeframe: e.target.value }
                        })}
                        placeholder="Expected time to achieve goals"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Positive Prognostic Factors"
                        value={data.prognosis.factors.positive.join(', ')}
                        onChange={(e) => onChange({
                          ...data,
                          prognosis: {
                            ...data.prognosis,
                            factors: {
                              ...data.prognosis.factors,
                              positive: e.target.value.split(', ').filter(Boolean)
                            }
                          }
                        })}
                        placeholder="Factors that support good outcomes"
                        multiline
                        rows={2}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Negative Prognostic Factors"
                        value={data.prognosis.factors.negative.join(', ')}
                        onChange={(e) => onChange({
                          ...data,
                          prognosis: {
                            ...data.prognosis,
                            factors: {
                              ...data.prognosis.factors,
                              negative: e.target.value.split(', ').filter(Boolean)
                            }
                          }
                        })}
                        placeholder="Factors that may limit outcomes"
                        multiline
                        rows={2}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
