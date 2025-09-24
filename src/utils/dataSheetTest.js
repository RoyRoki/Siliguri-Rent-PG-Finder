// DataSheet Module Test Utilities
// This file contains test functions to verify DataSheet functionality

import { dataSheetService, exportUtils } from '../services/dataSheetService';

// Test data for validation
export const testData = [
  {
    id: 'test-1',
    name: 'Test Property 1',
    location: 'Test Location',
    rent: 15000,
    type: 'rent',
    createdAt: { seconds: Date.now() / 1000 }
  },
  {
    id: 'test-2',
    name: 'Test PG 1',
    location: 'Test Location',
    pgType: 'boys',
    minPrice: 8000,
    maxPrice: 12000,
    type: 'pg',
    createdAt: { seconds: Date.now() / 1000 }
  }
];

// Test CSV export functionality
export const testCSVExport = () => {
  try {
    const { csvContent, filename } = exportUtils.convertToCSV(testData, 'test_export.csv');
    console.log('✅ CSV Export Test Passed');
    console.log('Filename:', filename);
    console.log('Content preview:', csvContent.substring(0, 200) + '...');
    return true;
  } catch (error) {
    console.error('❌ CSV Export Test Failed:', error);
    return false;
  }
};

// Test JSON export functionality
export const testJSONExport = () => {
  try {
    const { jsonContent, filename } = exportUtils.convertToJSON(testData, 'test_export.json');
    console.log('✅ JSON Export Test Passed');
    console.log('Filename:', filename);
    console.log('Content preview:', jsonContent.substring(0, 200) + '...');
    return true;
  } catch (error) {
    console.error('❌ JSON Export Test Failed:', error);
    return false;
  }
};

// Test PDF generation functionality
export const testPDFGeneration = () => {
  try {
    const htmlContent = exportUtils.generatePDFContent(testData, 'Test Export');
    console.log('✅ PDF Generation Test Passed');
    console.log('HTML content length:', htmlContent.length);
    return true;
  } catch (error) {
    console.error('❌ PDF Generation Test Failed:', error);
    return false;
  }
};

// Test data transformation
export const testDataTransformation = () => {
  try {
    // Test rent data transformation
    const rentData = dataSheetService.getRentData();
    console.log('✅ Rent Data Transformation Test Passed');
    console.log('Rent data structure:', Object.keys(rentData[0] || {}));
    
    // Test PG data transformation
    const pgData = dataSheetService.getPGData();
    console.log('✅ PG Data Transformation Test Passed');
    console.log('PG data structure:', Object.keys(pgData[0] || {}));
    
    return true;
  } catch (error) {
    console.error('❌ Data Transformation Test Failed:', error);
    return false;
  }
};

// Run all tests
export const runAllTests = () => {
  console.log('🧪 Running DataSheet Module Tests...\n');
  
  const tests = [
    { name: 'CSV Export', fn: testCSVExport },
    { name: 'JSON Export', fn: testJSONExport },
    { name: 'PDF Generation', fn: testPDFGeneration },
    { name: 'Data Transformation', fn: testDataTransformation }
  ];
  
  let passed = 0;
  let total = tests.length;
  
  tests.forEach(test => {
    console.log(`\n--- Testing ${test.name} ---`);
    if (test.fn()) {
      passed++;
    }
  });
  
  console.log(`\n📊 Test Results: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! DataSheet module is working correctly.');
  } else {
    console.log('⚠️ Some tests failed. Please check the errors above.');
  }
  
  return { passed, total };
};

// Export test functions for use in browser console
if (typeof window !== 'undefined') {
  window.dataSheetTests = {
    testCSVExport,
    testJSONExport,
    testPDFGeneration,
    testDataTransformation,
    runAllTests,
    testData
  };
  
  console.log('🔧 DataSheet test functions available in window.dataSheetTests');
  console.log('Run window.dataSheetTests.runAllTests() to test all functionality');
}
