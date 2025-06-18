'use client';

import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Divider,
  LinearProgress,
  Tooltip
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  DirectionsWalk as WalkIcon,
  Accessible as AccessibleIcon,
  Home as HomeIcon,
  Work as WorkIcon,
  SportsHandball as SportsIcon,
  Hotel as BedIcon,
  DirectionsRun as RunIcon,
  FitnessCenter as FitnessIcon,
  Stairs as StairsIcon,
  Edit as EditIcon,
  Check as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon
} from '@mui/icons-material';

interface FunctionalAssessmentData {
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
}

interface FunctionalAssessmentProps {
  functionalAssessment: FunctionalAssessmentData;
  onChange: (functionalAssessment: FunctionalAssessmentData) => void;
}

const INDEPENDENCE_LEVELS = [
  { value: 'independent', label: 'Independent', score: 7, color: '#4caf50', icon: <CheckIcon /> },
  { value: 'modified-independent', label: 'Modified Independent', score: 6, color: '#8bc34a', icon: <CheckIcon /> },
  { value: 'supervised', label: 'Supervised', score: 5, color: '#cddc39', icon: <WarningIcon /> },
  { value: 'minimal-assist', label: 'Minimal Assist (75%)', score: 4, color: '#ffeb3b', icon: <WarningIcon /> },
  { value: 'moderate-assist', label: 'Moderate Assist (50%)', score: 3, color: '#ff9800', icon: <WarningIcon /> },
  { value: 'maximal-assist', label: 'Maximal Assist (25%)', score: 2, color: '#ff5722', icon: <ErrorIcon /> },
  { value: 'dependent', label: 'Dependent', score: 1, color: '#f44336', icon: <ErrorIcon /> }
];

const ADL_ACTIVITIES = [
  { category: 'Self-Care', activities: [
    'Bathing/Showering',
    'Dressing Upper Body',
    'Dressing Lower Body',
    'Toileting',
    'Grooming',
    'Feeding',
    'Continence'
  ]},
  { category: 'Mobility', activities: [
    'Bed Mobility',
    'Transfers (Bed to Chair)',
    'Transfers (Chair to Standing)',
    'Walking/Wheelchair',
    'Stairs',
    'Getting in/out of Car'
  ]},
  { category: 'Household Tasks', activities: [
    'Cooking',
    'Cleaning',
    'Laundry',
    'Shopping',
    'Managing Medications',
    'Using Telephone'
  ]},
  { category: 'Community', activities: [
    'Driving',
    'Public Transportation',
    'Work Tasks',
    'Recreational Activities',
    'Social Participation'
  ]}
];

const MOBILITY_ASSESSMENTS = [
  {
    key: 'bedMobility',
    label: 'Bed Mobility',
    icon: <BedIcon />,
    description: 'Rolling, sitting up, supine to sit'
  },
  {
    key: 'transfers',
    label: 'Transfers',
    icon: <AccessibleIcon />,
    description: 'Sit to stand, bed to chair, toilet transfers'
  },
  {
    key: 'ambulation',
    label: 'Ambulation',
    icon: <WalkIcon />,
    description: 'Walking distance, speed, assistive devices'
  },
  {
    key: 'balance',
    label: 'Balance',
    icon: <FitnessIcon />,
    description: 'Static and dynamic balance abilities'
  },
  {
    key: 'endurance',
    label: 'Endurance',
    icon: <RunIcon />,
    description: 'Cardiovascular and muscular endurance'
  }
];

export default function FunctionalAssessment({ functionalAssessment, onChange }: FunctionalAssessmentProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const updateADL = (activity: string, field: string, value: any) => {
    onChange({
      ...functionalAssessment,
      adl: {
        ...functionalAssessment.adl,
        [activity]: {
          ...functionalAssessment.adl[activity],
          [field]: value
        }
      }
    });
  };

  const updateMobility = (field: string, value: string) => {
    onChange({
      ...functionalAssessment,
      mobility: {
        ...functionalAssessment.mobility,
        [field]: value
      }
    });
  };

  const addActivity = (activity: string) => {
    if (functionalAssessment.adl[activity]) return;

    onChange({
      ...functionalAssessment,
      adl: {
        ...functionalAssessment.adl,
        [activity]: {
          independence: 'independent',
          notes: ''
        }
      }
    });
  };

  const removeActivity = (activity: string) => {
    const updated = { ...functionalAssessment.adl };
    delete updated[activity];
    onChange({
      ...functionalAssessment,
      adl: updated
    });
  };

  const getIndependenceInfo = (level: string) => {
    return INDEPENDENCE_LEVELS.find(l => l.value === level) || INDEPENDENCE_LEVELS[0];
  };

  const calculateFIMScore = () => {
    const activities = Object.values(functionalAssessment.adl);
    if (activities.length === 0) return 0;
    
    const totalScore = activities.reduce((sum, activity) => {
      const info = getIndependenceInfo(activity.independence);
      return sum + info.score;
    }, 0);
    
    return Math.round((totalScore / (activities.length * 7)) * 100);
  };

  const getAssessedActivitiesCount = () => {
    return Object.keys(functionalAssessment.adl).length;
  };

  const getIndependentActivitiesCount = () => {
    return Object.values(functionalAssessment.adl).filter(
      activity => activity.independence === 'independent' || activity.independence === 'modified-independent'
    ).length;
  };

  const getDependentActivitiesCount = () => {
    return Object.values(functionalAssessment.adl).filter(
      activity => activity.independence === 'dependent' || activity.independence === 'maximal-assist'
    ).length;
  };

  return (
    <Box>
      {/* Add ADL Activity */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HomeIcon sx={{ color: '#125d60' }} />
          Add Activity Assessment
        </Typography>
        
        <Grid container spacing={2}>
          {ADL_ACTIVITIES.map((category) => (
            <Grid item xs={12} sm={6} md={3} key={category.category}>
              <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <Typography variant="body1" fontWeight="bold" gutterBottom sx={{ color: '#125d60' }}>
                  {category.category}
                </Typography>
                <List dense>
                  {category.activities.map((activity) => (
                    <ListItem
                      key={activity}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => addActivity(activity)}
                          disabled={!!functionalAssessment.adl[activity]}
                        >
                          {functionalAssessment.adl[activity] ? <CheckIcon color="success" /> : <EditIcon />}
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={activity}
                        primaryTypographyProps={{ 
                          variant: 'body2',
                          color: functionalAssessment.adl[activity] ? 'text.secondary' : 'text.primary'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* ADL Assessments */}
      {Object.keys(functionalAssessment.adl).length > 0 && (
        <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccessibleIcon sx={{ color: '#125d60' }} />
            Activities of Daily Living Assessment
          </Typography>

          <Grid container spacing={2}>
            {Object.entries(functionalAssessment.adl).map(([activity, data]) => {
              const independenceInfo = getIndependenceInfo(data.independence);
              
              return (
                <Grid item xs={12} sm={6} md={4} key={activity}>
                  <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="body1" fontWeight="bold">
                        {activity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => removeActivity(activity)}
                        sx={{ color: '#f44336' }}
                      >
                        <ErrorIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                      <InputLabel>Independence Level</InputLabel>
                      <Select
                        value={data.independence}
                        onChange={(e) => updateADL(activity, 'independence', e.target.value)}
                      >
                        {INDEPENDENCE_LEVELS.map((level) => (
                          <MenuItem key={level.value} value={level.value}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ color: level.color }}>
                                {level.icon}
                              </Box>
                              <Typography variant="body2">
                                {level.label}
                              </Typography>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <Chip
                      icon={independenceInfo.icon}
                      label={`${independenceInfo.score}/7 - ${independenceInfo.label}`}
                      sx={{
                        bgcolor: independenceInfo.color,
                        color: 'white',
                        fontWeight: 'bold',
                        width: '100%',
                        mb: 2,
                        '& .MuiChip-icon': { color: 'white' }
                      }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      label="Notes"
                      value={data.notes}
                      onChange={(e) => updateADL(activity, 'notes', e.target.value)}
                      multiline
                      rows={2}
                      placeholder="Specific observations, equipment used, safety concerns..."
                    />
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Paper>
      )}

      {/* Mobility Assessment */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WalkIcon sx={{ color: '#125d60' }} />
          Mobility Assessment
        </Typography>

        <Grid container spacing={3}>
          {MOBILITY_ASSESSMENTS.map((assessment) => (
            <Grid item xs={12} md={6} key={assessment.key}>
              <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box sx={{ color: '#125d60' }}>
                    {assessment.icon}
                  </Box>
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      {assessment.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {assessment.description}
                    </Typography>
                  </Box>
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={functionalAssessment.mobility[assessment.key as keyof typeof functionalAssessment.mobility]}
                  onChange={(e) => updateMobility(assessment.key, e.target.value)}
                  placeholder={`Assess ${assessment.label.toLowerCase()}...`}
                />
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Summary Statistics */}
      {Object.keys(functionalAssessment.adl).length > 0 && (
        <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#f8f9fa' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FitnessIcon sx={{ color: '#125d60' }} />
            Functional Assessment Summary
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#125d60', fontWeight: 'bold' }}>
                  {getAssessedActivitiesCount()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Activities Assessed
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                  {getIndependentActivitiesCount()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Independent
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                  {getDependentActivitiesCount()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Requires Assistance
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#125d60', fontWeight: 'bold' }}>
                  {calculateFIMScore()}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Functional Score
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Functional Independence Progress */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" fontWeight="bold" gutterBottom>
              Overall Functional Independence
            </Typography>
            <LinearProgress
              variant="determinate"
              value={calculateFIMScore()}
              sx={{
                height: 12,
                borderRadius: 6,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: calculateFIMScore() >= 80 ? '#4caf50' :
                                 calculateFIMScore() >= 60 ? '#ff9800' : '#f44336',
                  borderRadius: 6
                }
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Dependent (0%)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Independent (100%)
              </Typography>
            </Box>
          </Box>

          {/* Independence Level Distribution */}
          <Box>
            <Typography variant="body1" fontWeight="bold" gutterBottom>
              Independence Level Distribution
            </Typography>
            <Grid container spacing={1}>
              {INDEPENDENCE_LEVELS.map((level) => {
                const count = Object.values(functionalAssessment.adl).filter(
                  activity => activity.independence === level.value
                ).length;
                const percentage = getAssessedActivitiesCount() > 0 ? 
                  (count / getAssessedActivitiesCount()) * 100 : 0;

                return (
                  <Grid item xs={12} sm={6} md={3} key={level.value}>
                    <Paper elevation={0} sx={{ p: 1, border: '1px solid #e0e0e0', textAlign: 'center' }}>
                      <Typography variant="h6" sx={{ color: level.color, fontWeight: 'bold' }}>
                        {count}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {level.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ({percentage.toFixed(0)}%)
                      </Typography>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>

          {/* Recommendations */}
          {calculateFIMScore() < 80 && (
            <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>
              <Typography variant="body1" fontWeight="bold">
                Functional Independence Below Optimal Level
              </Typography>
              <Typography variant="body2">
                Consider focusing on activities requiring assistance in treatment planning. 
                Target activities with moderate to maximal assist levels for improvement.
              </Typography>
            </Alert>
          )}
        </Paper>
      )}
    </Box>
  );
}
