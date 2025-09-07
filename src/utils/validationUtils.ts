// Basic validation functions for assessment form fields

// Required fields validation
export const isValidPatientInfo = (patientInfo: {
  patientId: string;
  patientName: string;
  assessmentType: string;
  primaryComplaint: string;
}) => {
  return !!(
    patientInfo.patientId &&
    patientInfo.patientName &&
    patientInfo.assessmentType &&
    patientInfo.primaryComplaint
  );
};

export const isValidPainAssessment = (painAssessment: {
  intensity: number;
  character: string;
  location: string[];
}) => {
  return true; // All fields are optional
};

export const isValidRangeOfMotion = (rom: Record<string, any>) => {
  return true; // All fields are optional
};

export const isValidMuscleStrength = (strength: Record<string, any>) => {
  return true; // All fields are optional
};

export const isValidSpecialTests = (tests: Record<string, any>) => {
  return true; // All fields are optional
};

export const isValidFunctionalAssessment = (assessment: {
  adl: Record<string, any>;
  mobility: {
    bedMobility: string;
    transfers: string;
    ambulation: string;
    balance: string;
    endurance: string;
  };
}) => {
  return true; // All fields are optional
};

export const isValidPosturalAssessment = (assessment: {
  static: {
    anteriorView: Record<string, string>;
    posteriorView: Record<string, string>;
    lateralView: Record<string, string>;
  };
  dynamic: Record<string, string>;
}) => {
  return true; // All fields are optional
};

export const isValidGaitAnalysis = (analysis: {
  observational: {
    gaitPattern: string;
    cadence: number;
    velocity: string;
  };
}) => {
  return true; // All fields are optional
};

export const isValidDiagnosis = (diagnosis: {
  primary: string;
  secondary: string[];
  icdCodes: string[];
}) => {
  return true; // All fields are optional
};

export const isValidTreatmentGoals = (goals: {
  shortTermGoals: any[];
  longTermGoals: any[];
}) => {
  return true; // All fields are optional
};

export const validateAssessmentForm = (formData: any) => {
  const validationResults = {
    patientInfo: !!(formData.patientId), // patientId is required
    painAssessment: true, // All other fields are optional
    rangeOfMotion: true,
    muscleStrength: true,
    specialTests: true,
    functionalAssessment: true,
    posturalAssessment: true,
    gaitAnalysis: true,
    diagnosis: true,
    treatmentGoals: true
  };

  return {
    isValid: validationResults.patientInfo, // Form is valid only if patientId is provided
    validationResults
  };
};
