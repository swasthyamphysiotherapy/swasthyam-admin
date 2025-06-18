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
  RadioGroup,
  Radio,
  FormControlLabel,
  Chip,
  Alert,
  Tooltip,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Slider
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Assessment as TestIcon,
  CheckCircle as PositiveIcon,
  Cancel as NegativeIcon,
  Help as InconclusiveIcon,
  Info as InfoIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

interface SpecialTestData {
  result: 'positive' | 'negative' | 'inconclusive';
  notes: string;
  painLevel: number;
}

interface SpecialTestsPanelProps {
  specialTests: { [test: string]: SpecialTestData };
  onChange: (specialTests: { [test: string]: SpecialTestData }) => void;
}

const SPECIAL_TESTS = {
  'Cervical Spine': {
    'Spurling Test': {
      description: 'Tests for cervical radiculopathy',
      procedure: 'Patient extends and laterally flexes head while examiner applies downward pressure',
      positive: 'Radicular symptoms reproduced'
    },
    'Distraction Test': {
      description: 'Tests for cervical radiculopathy relief',
      procedure: 'Examiner lifts patient\'s head to reduce cervical compression',
      positive: 'Relief of radicular symptoms'
    },
    'Lhermitte Sign': {
      description: 'Tests for cervical myelopathy',
      procedure: 'Passive neck flexion',
      positive: 'Electric shock sensation down spine'
    },
    'Upper Limb Tension Test': {
      description: 'Tests for neural tension',
      procedure: 'Sequential positioning of shoulder, elbow, and wrist',
      positive: 'Reproduction of symptoms with neural bias'
    }
  },
  'Lumbar Spine': {
    'Straight Leg Raise': {
      description: 'Tests for lumbar radiculopathy (L4-S1)',
      procedure: 'Passive hip flexion with knee extended',
      positive: 'Radicular symptoms below knee at <70°'
    },
    'Slump Test': {
      description: 'Tests for neural tension',
      procedure: 'Progressive spinal flexion in sitting',
      positive: 'Reproduction of symptoms'
    },
    'Femoral Nerve Stretch': {
      description: 'Tests for L2-L4 radiculopathy',
      procedure: 'Prone knee flexion with hip extension',
      positive: 'Anterior thigh pain'
    },
    'FABER Test': {
      description: 'Tests for hip pathology or SI joint dysfunction',
      procedure: 'Hip flexion, abduction, external rotation',
      positive: 'Groin pain (hip) or SI pain'
    }
  },
  'Shoulder': {
    'Hawkins-Kennedy Test': {
      description: 'Tests for subacromial impingement',
      procedure: 'Forward flexion to 90° with internal rotation',
      positive: 'Pain with internal rotation'
    },
    'Neer Impingement Test': {
      description: 'Tests for subacromial impingement',
      procedure: 'Passive forward flexion with scapular stabilization',
      positive: 'Pain with overhead motion'
    },
    'Empty Can Test': {
      description: 'Tests supraspinatus muscle/tendon',
      procedure: 'Resisted abduction at 90° with thumbs down',
      positive: 'Pain or weakness'
    },
    'Apprehension Test': {
      description: 'Tests for anterior shoulder instability',
      procedure: 'Abduction and external rotation with anterior force',
      positive: 'Feeling of instability or apprehension'
    },
    'Drop Arm Test': {
      description: 'Tests for rotator cuff tear',
      procedure: 'Lower arm from full abduction slowly',
      positive: 'Unable to lower arm smoothly'
    }
  },
  'Elbow': {
    'Tennis Elbow Test': {
      description: 'Tests for lateral epicondylitis',
      procedure: 'Resisted wrist extension with elbow extended',
      positive: 'Lateral elbow pain'
    },
    'Golfer\'s Elbow Test': {
      description: 'Tests for medial epicondylitis',
      procedure: 'Resisted wrist flexion with elbow extended',
      positive: 'Medial elbow pain'
    },
    'Valgus Stress Test': {
      description: 'Tests UCL integrity',
      procedure: 'Valgus stress at 30° elbow flexion',
      positive: 'Medial instability or pain'
    }
  },
  'Hip': {
    'Thomas Test': {
      description: 'Tests for hip flexor tightness',
      procedure: 'Supine with one hip to chest, observe other leg',
      positive: 'Hip flexion contracture'
    },
    'Trendelenburg Test': {
      description: 'Tests for hip abductor weakness',
      procedure: 'Single leg stance',
      positive: 'Contralateral pelvic drop'
    },
    'FADDIR Test': {
      description: 'Tests for hip impingement',
      procedure: 'Hip flexion, adduction, internal rotation',
      positive: 'Groin pain'
    }
  },
  'Knee': {
    'Anterior Drawer Test': {
      description: 'Tests ACL integrity',
      procedure: 'Anterior force on tibia at 90° knee flexion',
      positive: 'Anterior tibial translation'
    },
    'Lachman Test': {
      description: 'Tests ACL integrity',
      procedure: 'Anterior force on tibia at 30° knee flexion',
      positive: 'Anterior tibial translation with soft end-feel'
    },
    'McMurray Test': {
      description: 'Tests for meniscal tears',
      procedure: 'Knee flexion/extension with rotation',
      positive: 'Click or pain'
    },
    'Valgus Stress Test': {
      description: 'Tests MCL integrity',
      procedure: 'Valgus stress at 30°',
      positive: 'Medial instability'
    },
    'Varus Stress Test': {
      description: 'Tests LCL integrity',
      procedure: 'Varus stress at 30°',
      positive: 'Lateral instability'
    }
  },
  'Ankle': {
    'Anterior Drawer Test': {
      description: 'Tests ATFL integrity',
      procedure: 'Anterior force on calcaneus with ankle in plantarflexion',
      positive: 'Anterior talar translation'
    },
    'Talar Tilt Test': {
      description: 'Tests CFL integrity',
      procedure: 'Inversion stress with ankle in neutral',
      positive: 'Excessive inversion'
    },
    'Thompson Test': {
      description: 'Tests for Achilles tendon rupture',
      procedure: 'Calf squeeze in prone',
      positive: 'No plantarflexion'
    }
  },
  'Neurological': {
    'Babinski Reflex': {
      description: 'Tests for upper motor neuron lesion',
      procedure: 'Stroke lateral sole of foot',
      positive: 'Great toe extension with toe fanning'
    },
    'Clonus Test': {
      description: 'Tests for upper motor neuron lesion',
      procedure: 'Quick dorsiflexion of foot',
      positive: 'Rhythmic contractions'
    },
    'Hoffman Sign': {
      description: 'Tests for cervical myelopathy',
      procedure: 'Flick distal phalanx of middle finger',
      positive: 'Thumb and index finger flexion'
    }
  }
};

export default function SpecialTestsPanel({ specialTests, onChange }: SpecialTestsPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedTest, setSelectedTest] = useState<string>('');

  const addSpecialTest = () => {
    if (!selectedTest || specialTests[selectedTest]) return;

    onChange({
      ...specialTests,
      [selectedTest]: {
        result: 'negative',
        notes: '',
        painLevel: 0
      }
    });

    setSelectedTest('');
  };

  const updateTestData = (test: string, field: string, value: any) => {
    onChange({
      ...specialTests,
      [test]: {
        ...specialTests[test],
        [field]: value
      }
    });
  };

  const removeSpecialTest = (test: string) => {
    const updated = { ...specialTests };
    delete updated[test];
    onChange(updated);
  };
  const getResultIcon = (result: string) => {
    switch (result) {
      case 'positive':
        return <PositiveIcon sx={{ color: '#f44336' }} />;
      case 'negative':
        return <NegativeIcon sx={{ color: '#4caf50' }} />;
      case 'inconclusive':
        return <InconclusiveIcon sx={{ color: '#ff9800' }} />;
      default:
        return <InconclusiveIcon sx={{ color: '#9e9e9e' }} />;
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'positive':
        return '#f44336';
      case 'negative':
        return '#4caf50';
      case 'inconclusive':
        return '#ff9800';
      default:
        return '#9e9e9e';
    }
  };  const getTestInfo = (testName: string) => {
    for (const category of Object.values(SPECIAL_TESTS)) {
      const tests = category as { [key: string]: { description: string; procedure: string; positive: string } };
      if (tests[testName]) {
        return tests[testName];
      }
    }
    return null;
  };

  const getPositiveTests = () => {
    return Object.entries(specialTests).filter(([_, data]) => data.result === 'positive').length;
  };

  const getInconclusiveTests = () => {
    return Object.entries(specialTests).filter(([_, data]) => data.result === 'inconclusive').length;
  };

  return (
    <Box>
      {/* Add New Special Test */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon sx={{ color: '#125d60' }} />
          Add Special Test
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Select Category</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedTest('');
                }}
              >
                {Object.keys(SPECIAL_TESTS).map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <FormControl fullWidth disabled={!selectedCategory}>
              <InputLabel>Select Test</InputLabel>
              <Select
                value={selectedTest}
                onChange={(e) => setSelectedTest(e.target.value)}
              >
                {selectedCategory && Object.keys(SPECIAL_TESTS[selectedCategory as keyof typeof SPECIAL_TESTS]).map((test) => (
                  <MenuItem key={test} value={test} disabled={!!specialTests[test]}>
                    {test} {specialTests[test] && '(Already performed)'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Button
              variant="contained"
              onClick={addSpecialTest}
              disabled={!selectedTest || !!specialTests[selectedTest]}
              sx={{ bgcolor: '#125d60', '&:hover': { bgcolor: '#0e4a4d' }, height: '56px' }}
              fullWidth
            >
              Add Test
            </Button>
          </Grid>
        </Grid>

        {/* Test Information */}
        {selectedTest && getTestInfo(selectedTest) && (
          <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
            <Typography variant="body2" fontWeight="bold" gutterBottom>
              {selectedTest}
            </Typography>
            <Typography variant="body2" gutterBottom>
              <strong>Purpose:</strong> {getTestInfo(selectedTest)?.description}
            </Typography>
            <Typography variant="body2" gutterBottom>
              <strong>Procedure:</strong> {getTestInfo(selectedTest)?.procedure}
            </Typography>
            <Typography variant="body2">
              <strong>Positive Test:</strong> {getTestInfo(selectedTest)?.positive}
            </Typography>
          </Alert>
        )}
      </Paper>

      {/* Special Tests Results */}
      {Object.keys(specialTests).length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No special tests performed yet. Select a test above to begin assessment.
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Object.entries(specialTests).map(([test, data]) => {
            const testInfo = getTestInfo(test);
            
            return (
              <Accordion key={test} defaultExpanded sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{
                    bgcolor: '#f8f9fa',
                    '&:hover': { bgcolor: '#e9ecef' }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', mr: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <TestIcon sx={{ color: '#125d60' }} />
                      <Typography variant="h6" fontWeight="bold">
                        {test}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Chip
                        icon={getResultIcon(data.result)}
                        label={data.result.toUpperCase()}
                        sx={{
                          bgcolor: getResultColor(data.result),
                          color: 'white',
                          fontWeight: 'bold',
                          '& .MuiChip-icon': { color: 'white' }
                        }}
                      />
                      
                      {data.painLevel > 0 && (
                        <Tooltip title={`Pain Level: ${data.painLevel}/10`}>
                          <Chip
                            label={`${data.painLevel}/10`}
                            size="small"
                            sx={{
                              bgcolor: data.painLevel <= 3 ? '#4caf50' : 
                                     data.painLevel <= 6 ? '#ff9800' : '#f44336',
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
                          removeSpecialTest(test);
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
                    {/* Test Information */}
                    {testInfo && (
                      <Grid item xs={12}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#f8f9fa', border: '1px solid #e0e0e0', borderRadius: 2 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            <strong>Test Purpose:</strong> {testInfo.description}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            <strong>Procedure:</strong> {testInfo.procedure}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            <strong>Positive Indicates:</strong> {testInfo.positive}
                          </Typography>
                        </Paper>
                      </Grid>
                    )}

                    {/* Test Result */}
                    <Grid item xs={12} md={6}>
                      <Typography variant="body1" fontWeight="bold" gutterBottom>
                        Test Result
                      </Typography>
                      
                      <FormControl component="fieldset">
                        <RadioGroup
                          value={data.result}
                          onChange={(e) => updateTestData(test, 'result', e.target.value)}
                        >
                          <FormControlLabel
                            value="positive"
                            control={<Radio />}
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <PositiveIcon sx={{ color: '#f44336', fontSize: 20 }} />
                                <Typography>Positive</Typography>
                              </Box>
                            }
                          />
                          <FormControlLabel
                            value="negative"
                            control={<Radio />}
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <NegativeIcon sx={{ color: '#4caf50', fontSize: 20 }} />
                                <Typography>Negative</Typography>
                              </Box>
                            }
                          />
                          <FormControlLabel
                            value="inconclusive"
                            control={<Radio />}
                            label={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <InconclusiveIcon sx={{ color: '#ff9800', fontSize: 20 }} />
                                <Typography>Inconclusive</Typography>
                              </Box>
                            }
                          />
                        </RadioGroup>
                      </FormControl>
                    </Grid>

                    {/* Pain Level */}
                    <Grid item xs={12} md={6}>
                      <Typography variant="body1" fontWeight="bold" gutterBottom>
                        Pain Level During Test (0-10)
                      </Typography>
                      
                      <Box sx={{ px: 2 }}>
                        <Slider
                          value={data.painLevel}
                          onChange={(e, value) => updateTestData(test, 'painLevel', value)}
                          min={0}
                          max={10}
                          step={1}
                          marks={[
                            { value: 0, label: '0' },
                            { value: 5, label: '5' },
                            { value: 10, label: '10' }
                          ]}
                          valueLabelDisplay="on"
                          sx={{
                            '& .MuiSlider-track': {
                              backgroundColor: data.painLevel <= 3 ? '#4caf50' : 
                                             data.painLevel <= 6 ? '#ff9800' : '#f44336'
                            },
                            '& .MuiSlider-thumb': {
                              backgroundColor: data.painLevel <= 3 ? '#4caf50' : 
                                             data.painLevel <= 6 ? '#ff9800' : '#f44336'
                            }
                          }}
                        />
                      </Box>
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
                        onChange={(e) => updateTestData(test, 'notes', e.target.value)}
                        multiline
                        rows={3}
                        placeholder="Document specific findings, patient response, modifications made to test, or other relevant observations..."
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
      {Object.keys(specialTests).length > 0 && (
        <Paper elevation={0} sx={{ p: 3, mt: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#f8f9fa' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TestIcon sx={{ color: '#125d60' }} />
            Special Tests Summary
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#125d60', fontWeight: 'bold' }}>
                  {Object.keys(specialTests).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Tests Performed
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                  {getPositiveTests()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Positive Tests
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                  {Object.keys(specialTests).length - getPositiveTests() - getInconclusiveTests()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Negative Tests
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                  {getInconclusiveTests()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Inconclusive
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Positive Tests Alert */}
          {getPositiveTests() > 0 && (
            <Alert severity="warning" sx={{ mt: 3, borderRadius: 2 }}>
              <Typography variant="body1" fontWeight="bold">
                {getPositiveTests()} positive test(s) found
              </Typography>
              <Typography variant="body2">
                Review positive tests and correlate with clinical presentation for diagnosis.
              </Typography>
            </Alert>
          )}
        </Paper>
      )}
    </Box>
  );
}
