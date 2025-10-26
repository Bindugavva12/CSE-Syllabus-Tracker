const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testRoutes() {
  try {
    console.log('Testing admin routes...\n');
    
    // Login first
    const login = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@cse.edu',
      password: 'admin123'
    });
    
    const token = login.data.token;
    const headers = { Authorization: `Bearer ${token}` };
    
    // Test student routes
    console.log('1. Testing student routes...');
    try {
      const students = await axios.get(`${BASE_URL}/api/admin/students`, { headers });
      console.log('✓ GET /api/admin/students - Success');
    } catch (error) {
      console.log('✗ GET /api/admin/students - Failed:', error.response?.status);
    }
    
    // Test report routes
    console.log('\n2. Testing report routes...');
    try {
      const report = await axios.get(`${BASE_URL}/api/admin/reports/generate`, { headers });
      console.log('✓ GET /api/admin/reports/generate - Success');
    } catch (error) {
      console.log('✗ GET /api/admin/reports/generate - Failed:', error.response?.status);
    }
    
    try {
      const download = await axios.get(`${BASE_URL}/api/admin/reports/download?format=csv`, { headers });
      console.log('✓ GET /api/admin/reports/download - Success');
    } catch (error) {
      console.log('✗ GET /api/admin/reports/download - Failed:', error.response?.status);
    }
    
    console.log('\n✅ Route testing completed!');
    
  } catch (error) {
    console.error('❌ Route test failed:', error.message);
  }
}

testRoutes();