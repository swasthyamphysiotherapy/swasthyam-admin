import { useState, useEffect } from 'react';
import { validateAssessmentForm } from '@/utils/validationUtils';

export const useAssessmentValidation = (formData: any) => {
  const [validationState, setValidationState] = useState({
    isValid: false, // Form is invalid until patient is selected
    validationResults: {},
    errors: [] as string[]
  });

  useEffect(() => {
    const { isValid, validationResults } = validateAssessmentForm(formData);

    // Generate error messages based on validation results
    const errors: string[] = [];
    if (!validationResults.patientInfo) {
      errors.push('Please select a patient before saving the assessment');
    }

    setValidationState({
      isValid,
      validationResults,
      errors
    });
  }, [formData]);

  return validationState;
};
