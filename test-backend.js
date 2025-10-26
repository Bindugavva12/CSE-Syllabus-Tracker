const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testBackend() {
  try {
    console.log('Testing backend endpoints...\n');
    
    // Test health check
    console.log('1. Testing health check...');
    const health = await axios.get(`${BASE_URL}/api/health`);
    console.log('✓ Health check:', health.data.message);
    
    // Test login
    console.log('\n2. Testing admin login...');
    const login = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@cse.edu',
      password: 'admin123'
    });
    console.log('✓ Login successful');
    
    const token = login.data.token;
    const headers = { Authorization: `Bearer ${token}` };
    
    // Test faculty creation
    console.log('\n3. Testing faculty creation...');
    try {
      const faculty = await axios.post(`${BASE_URL}/api/admin/faculty`, {
        name: 'Test Faculty',
        email: `test${Date.now()}@cse.edu`,
        password: 'test123',
        department: 'CSE'
      }, { headers });
      console.log('✓ Faculty created successfully');
    } catch (error) {
      console.log('✗ Faculty creation failed:', error.response?.data?.message || error.message);
    }
    
    // Test report generation
    console.log('\n4. Testing report generation...');
    try {
      const report = await axios.get(`${BASE_URL}/api/admin/reports/generate`, { headers });
      console.log('✓ Report generated successfully');
      console.log('  - Syllabus Progress items:', report.data.data.syllabusProgress.length);
      console.log('  - Faculty Performance items:', report.data.data.facultyPerformance.length);
    } catch (error) {
      console.log('✗ Report generation failed:', error.response?.data?.message || error.message);
    }
    
    console.log('\n✅ Backend testing completed!');
    
  } catch (error) {
    console.error('❌ Backend test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('Make sure the backend server is running on port 5000');
    }
  }
}

testBackend();