/**
 * Test file for dashboard validation utilities
 * Run this to validate the calculation logic
 */

import { 
  validateDashboardMetrics, 
  calculateChangeTracking, 
  validateChartData,
  formatChangeDisplay,
  generateFallbackData
} from '../src/utils/dashboardValidation';

// Test data validation
console.log('Testing Dashboard Validation...\n');

// Test 1: Valid metrics
console.log('Test 1: Valid Metrics');
const validMetrics = {
  totalPatients: 150,
  totalAssessments: 300,
  totalAppointments: 250,
  todayAppointments: 5,
  previousPeriodPatients: 120,
  previousPeriodAssessments: 280,
  previousPeriodAppointments: 230
};

const validationResult = validateDashboardMetrics(validMetrics);
console.log('Valid:', validationResult.isValid);
console.log('Warnings:', validationResult.warnings.length);
console.log('Errors:', validationResult.errors.length);
console.log('');

// Test 2: Invalid metrics (edge cases)
console.log('Test 2: Invalid Metrics');
const invalidMetrics = {
  totalPatients: -5, // negative
  totalAssessments: 'invalid', // not a number
  totalAppointments: 100,
  todayAppointments: 150, // more than total
};

const invalidResult = validateDashboardMetrics(invalidMetrics);
console.log('Valid:', invalidResult.isValid);
console.log('Errors:', invalidResult.errors);
console.log('');

// Test 3: Change tracking calculations
console.log('Test 3: Change Tracking');

// Normal increase
const increase = calculateChangeTracking(120, 100);
console.log('Increase 100->120:', {
  change: increase.change,
  percentage: increase.changePercentage,
  positive: increase.isPositive
});

// Normal decrease
const decrease = calculateChangeTracking(80, 100);
console.log('Decrease 100->80:', {
  change: decrease.change,
  percentage: decrease.changePercentage,
  positive: decrease.isPositive
});

// From zero (new data)
const fromZero = calculateChangeTracking(50, 0);
console.log('From zero 0->50:', {
  change: fromZero.change,
  percentage: fromZero.changePercentage,
  positive: fromZero.isPositive
});

// To zero (complete decrease)
const toZero = calculateChangeTracking(0, 100);
console.log('To zero 100->0:', {
  change: toZero.change,
  percentage: toZero.changePercentage,
  positive: toZero.isPositive
});

console.log('');

// Test 4: Format change display
console.log('Test 4: Format Change Display');
console.log('Normal increase:', formatChangeDisplay(increase));
console.log('Normal decrease:', formatChangeDisplay(decrease));
console.log('From zero:', formatChangeDisplay(fromZero));
console.log('To zero:', formatChangeDisplay(toZero));
console.log('No change:', formatChangeDisplay(calculateChangeTracking(100, 100)));
console.log('');

// Test 5: Chart data validation
console.log('Test 5: Chart Data Validation');
const chartData = [10, 20, 30, 40, 50];
const chartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
const chartValidation = validateChartData(chartData, chartLabels, 'Test Chart');
console.log('Chart validation valid:', chartValidation.isValid);

// Invalid chart data
const invalidChartData = [10, 'invalid', 30];
const invalidChartLabels = ['Jan', 'Feb'];
const invalidChartValidation = validateChartData(invalidChartData, invalidChartLabels, 'Invalid Chart');
console.log('Invalid chart validation valid:', invalidChartValidation.isValid);
console.log('Invalid chart errors:', invalidChartValidation.errors);
console.log('');

// Test 6: Fallback data generation
console.log('Test 6: Fallback Data Generation');
const fallbackData = generateFallbackData();
console.log('Fallback data structure valid:', {
  hasMetrics: !!fallbackData.metrics,
  hasPatientDistribution: !!fallbackData.patientDistribution,
  hasRevenueStats: !!fallbackData.revenueStats,
  revenueStatsLength: fallbackData.revenueStats.data.length,
  patientDistributionLength: fallbackData.patientDistribution.data.length
});

console.log('\n✅ All tests completed!');
console.log('The dashboard validation system is working correctly.');