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
  Tooltip
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Straighten as PostureIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Camera as CameraIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';

interface PosturalAssessmentProps {
  data: {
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
  onChange: (data: any) => void;
}

export default function PosturalAssessment({ data, onChange }: PosturalAssessmentProps) {
  const [activeAccordion, setActiveAccordion] = useState<string | false>('static');

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setActiveAccordion(isExpanded ? panel : false);
  };

  const updateStaticAssessment = (view: string, field: string, value: string) => {
    const newData = {
      ...data,
      static: {
        ...data.static,
        [view]: {
          ...data.static[view as keyof typeof data.static],
          [field]: value
        }
      }
    };
    onChange(newData);
  };

  const updateDynamicAssessment = (field: string, value: string) => {
    const newData = {
      ...data,
      dynamic: {
        ...data.dynamic,
        [field]: value
      }
    };
    onChange(newData);
  };

  const addDeviation = () => {
    const newDeviation = {
      region: '',
      deviation: '',
      severity: 'mild' as const,
      compensations: [],
      functionalImpact: ''
    };
    const newData = {
      ...data,
      deviations: [...data.deviations, newDeviation]
    };
    onChange(newData);
  };

  const updateDeviation = (index: number, field: string, value: any) => {
    const newDeviations = [...data.deviations];
    newDeviations[index] = { ...newDeviations[index], [field]: value };
    const newData = { ...data, deviations: newDeviations };
    onChange(newData);
  };

  const removeDeviation = (index: number) => {
    const newDeviations = data.deviations.filter((_, i) => i !== index);
    const newData = { ...data, deviations: newDeviations };
    onChange(newData);
  };

  const posturalRegions = [
    'Head/Neck', 'Shoulders', 'Thoracic Spine', 'Lumbar Spine', 
    'Pelvis', 'Hips', 'Knees', 'Ankles/Feet'
  ];

  const positionOptions = {
    headPosition: ['Neutral', 'Forward', 'Backward', 'Tilted Left', 'Tilted Right', 'Rotated Left', 'Rotated Right'],
    shoulderLevel: ['Level', 'Left High', 'Right High', 'Both Elevated', 'Both Depressed'],
    spinalAlignment: ['Normal', 'Scoliosis (C-curve)', 'Scoliosis (S-curve)', 'Kyphosis', 'Lordosis', 'Flat Back'],
    pelvisPosition: ['Neutral', 'Anterior Tilt', 'Posterior Tilt', 'Lateral Tilt Left', 'Lateral Tilt Right'],
    kneePosition: ['Normal', 'Genu Valgum', 'Genu Varum', 'Genu Recurvatum', 'Flexed'],
    footPosition: ['Normal', 'Pes Planus', 'Pes Cavus', 'Pronated', 'Supinated', 'Toe In', 'Toe Out']
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Avatar sx={{ bgcolor: 'secondary.main' }}>
          <PostureIcon />
        </Avatar>
        Postural Assessment
        <Chip label="Comprehensive Analysis" color="secondary" variant="outlined" />
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Postural Assessment Guidelines:</strong> Observe patient in minimal clothing, standing barefoot on level surface. 
          Use plumb line reference when available. Document any asymmetries, deviations, and compensatory patterns.
        </Typography>
      </Alert>

      {/* Static Postural Assessment */}
      <Accordion 
        expanded={activeAccordion === 'static'} 
        onChange={handleAccordionChange('static')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <PersonIcon color="primary" />
            <Typography variant="h6">Static Postural Assessment</Typography>
            <Chip label="3 Views" size="small" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            {/* Anterior View */}
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    📐 Anterior View
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Head Position</InputLabel>
                        <Select
                          value={data.static.anteriorView.headPosition}
                          onChange={(e) => updateStaticAssessment('anteriorView', 'headPosition', e.target.value)}
                        >
                          {positionOptions.headPosition.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Shoulder Level</InputLabel>
                        <Select
                          value={data.static.anteriorView.shoulderLevel}
                          onChange={(e) => updateStaticAssessment('anteriorView', 'shoulderLevel', e.target.value)}
                        >
                          {positionOptions.shoulderLevel.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Arm Position"
                        value={data.static.anteriorView.armPosition}
                        onChange={(e) => updateStaticAssessment('anteriorView', 'armPosition', e.target.value)}
                        placeholder="Describe arm positioning and symmetry"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Chest Symmetry"
                        value={data.static.anteriorView.chestSymmetry}
                        onChange={(e) => updateStaticAssessment('anteriorView', 'chestSymmetry', e.target.value)}
                        placeholder="Note any asymmetries or deformities"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Pelvis Level</InputLabel>
                        <Select
                          value={data.static.anteriorView.pelvisLevel}
                          onChange={(e) => updateStaticAssessment('anteriorView', 'pelvisLevel', e.target.value)}
                        >
                          {positionOptions.pelvisPosition.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Knee Position</InputLabel>
                        <Select
                          value={data.static.anteriorView.kneePosition}
                          onChange={(e) => updateStaticAssessment('anteriorView', 'kneePosition', e.target.value)}
                        >
                          {positionOptions.kneePosition.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Foot Position</InputLabel>
                        <Select
                          value={data.static.anteriorView.footPosition}
                          onChange={(e) => updateStaticAssessment('anteriorView', 'footPosition', e.target.value)}
                        >
                          {positionOptions.footPosition.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={3}
                        label="Additional Notes"
                        value={data.static.anteriorView.notes}
                        onChange={(e) => updateStaticAssessment('anteriorView', 'notes', e.target.value)}
                        placeholder="Additional observations for anterior view"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Posterior View */}
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    🔄 Posterior View
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Head Position</InputLabel>
                        <Select
                          value={data.static.posteriorView.headPosition}
                          onChange={(e) => updateStaticAssessment('posteriorView', 'headPosition', e.target.value)}
                        >
                          {positionOptions.headPosition.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Neck Curvature"
                        value={data.static.posteriorView.neckCurvature}
                        onChange={(e) => updateStaticAssessment('posteriorView', 'neckCurvature', e.target.value)}
                        placeholder="Describe cervical curve"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Shoulder Level</InputLabel>
                        <Select
                          value={data.static.posteriorView.shoulderLevel}
                          onChange={(e) => updateStaticAssessment('posteriorView', 'shoulderLevel', e.target.value)}
                        >
                          {positionOptions.shoulderLevel.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Scapula Position"
                        value={data.static.posteriorView.scapulaPosition}
                        onChange={(e) => updateStaticAssessment('posteriorView', 'scapulaPosition', e.target.value)}
                        placeholder="Describe scapular positioning and winging"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Spinal Alignment</InputLabel>
                        <Select
                          value={data.static.posteriorView.spinalAlignment}
                          onChange={(e) => updateStaticAssessment('posteriorView', 'spinalAlignment', e.target.value)}
                        >
                          {positionOptions.spinalAlignment.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Gluteal Folds"
                        value={data.static.posteriorView.glutealFolds}
                        onChange={(e) => updateStaticAssessment('posteriorView', 'glutealFolds', e.target.value)}
                        placeholder="Note symmetry of gluteal folds"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={3}
                        label="Additional Notes"
                        value={data.static.posteriorView.notes}
                        onChange={(e) => updateStaticAssessment('posteriorView', 'notes', e.target.value)}
                        placeholder="Additional observations for posterior view"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Lateral View */}
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    ↔️ Lateral View
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Head Forward Posture"
                        value={data.static.lateralView.headForwardPosture}
                        onChange={(e) => updateStaticAssessment('lateralView', 'headForwardPosture', e.target.value)}
                        placeholder="Measure forward head posture"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Cervical Lordosis"
                        value={data.static.lateralView.cervicalLordosis}
                        onChange={(e) => updateStaticAssessment('lateralView', 'cervicalLordosis', e.target.value)}
                        placeholder="Normal/Increased/Decreased/Reversed"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Thoracic Kyphosis"
                        value={data.static.lateralView.thoracicKyphosis}
                        onChange={(e) => updateStaticAssessment('lateralView', 'thoracicKyphosis', e.target.value)}
                        placeholder="Normal/Increased/Decreased"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Lumbar Lordosis"
                        value={data.static.lateralView.lumbarLordosis}
                        onChange={(e) => updateStaticAssessment('lateralView', 'lumbarLordosis', e.target.value)}
                        placeholder="Normal/Increased/Decreased/Reversed"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Pelvis Position</InputLabel>
                        <Select
                          value={data.static.lateralView.pelvisPosition}
                          onChange={(e) => updateStaticAssessment('lateralView', 'pelvisPosition', e.target.value)}
                        >
                          {positionOptions.pelvisPosition.map(option => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Overall Alignment"
                        value={data.static.lateralView.overallAlignment}
                        onChange={(e) => updateStaticAssessment('lateralView', 'overallAlignment', e.target.value)}
                        placeholder="Describe overall sagittal plane alignment"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={3}
                        label="Additional Notes"
                        value={data.static.lateralView.notes}
                        onChange={(e) => updateStaticAssessment('lateralView', 'notes', e.target.value)}
                        placeholder="Additional observations for lateral view"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Dynamic Postural Assessment */}
      <Accordion 
        expanded={activeAccordion === 'dynamic'} 
        onChange={handleAccordionChange('dynamic')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AssessmentIcon color="primary" />
            <Typography variant="h6">Dynamic Postural Assessment</Typography>
            <Chip label="Movement Analysis" size="small" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Forward Bending"
                value={data.dynamic.forwardBending}
                onChange={(e) => updateDynamicAssessment('forwardBending', e.target.value)}
                placeholder="Describe quality of forward flexion movement"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="Backward Bending"
                value={data.dynamic.backwardBending}
                onChange={(e) => updateDynamicAssessment('backwardBending', e.target.value)}
                placeholder="Describe quality of extension movement"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="Side Bending"
                value={data.dynamic.sideBending}
                onChange={(e) => updateDynamicAssessment('sideBending', e.target.value)}
                placeholder="Describe lateral flexion to both sides"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="Rotation"
                value={data.dynamic.rotation}
                onChange={(e) => updateDynamicAssessment('rotation', e.target.value)}
                placeholder="Describe rotational movements"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Squatting"
                value={data.dynamic.squatting}
                onChange={(e) => updateDynamicAssessment('squatting', e.target.value)}
                placeholder="Describe squat quality and compensations"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="One Foot Standing"
                value={data.dynamic.oneFootStanding}
                onChange={(e) => updateDynamicAssessment('oneFootStanding', e.target.value)}
                placeholder="Describe single leg balance"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                label="Reaching Overhead"
                value={data.dynamic.reachingOverhead}
                onChange={(e) => updateDynamicAssessment('reachingOverhead', e.target.value)}
                placeholder="Describe overhead reach quality"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                size="small"
                multiline
                rows={4}
                label="Additional Dynamic Notes"
                value={data.dynamic.notes}
                onChange={(e) => updateDynamicAssessment('notes', e.target.value)}
                placeholder="Additional observations for dynamic assessment"
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Postural Deviations */}
      <Accordion 
        expanded={activeAccordion === 'deviations'} 
        onChange={handleAccordionChange('deviations')}
        sx={{ mb: 2 }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ViewIcon color="error" />
            <Typography variant="h6">Postural Deviations & Compensations</Typography>
            <Chip label={`${data.deviations.length} Deviations`} size="small" color="error" />
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          {data.deviations.map((deviation, index) => (
            <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Region</InputLabel>
                    <Select
                      value={deviation.region}
                      onChange={(e) => updateDeviation(index, 'region', e.target.value)}
                    >
                      {posturalRegions.map(region => (
                        <MenuItem key={region} value={region}>{region}</MenuItem>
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
                    onChange={(e) => updateDeviation(index, 'deviation', e.target.value)}
                    placeholder="Describe the deviation"
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Severity</InputLabel>
                    <Select
                      value={deviation.severity}
                      onChange={(e) => updateDeviation(index, 'severity', e.target.value)}
                    >
                      <MenuItem value="mild">🟡 Mild</MenuItem>
                      <MenuItem value="moderate">🟠 Moderate</MenuItem>
                      <MenuItem value="severe">🔴 Severe</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Functional Impact"
                    value={deviation.functionalImpact}
                    onChange={(e) => updateDeviation(index, 'functionalImpact', e.target.value)}
                    placeholder="Impact on function"
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <IconButton 
                    color="error" 
                    onClick={() => removeDeviation(index)}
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
              onClick={addDeviation}
              startIcon={<AddIcon />}
              size="small"
            >
              Add Postural Deviation
            </Button>
          </Box>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
