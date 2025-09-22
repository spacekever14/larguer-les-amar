const axios = require('axios');

async function testEmailEndpoints() {
  const baseURL = 'http://localhost:3001/api';
  const token = 'test-token'; // Using test token for now

  try {
    console.log('Testing email schedules endpoint...');

    // Test GET /api/email/schedules
    const schedulesResponse = await axios.get(`${baseURL}/email/schedules`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Schedules endpoint working:', schedulesResponse.status);
    console.log('Schedules data:', schedulesResponse.data);

  } catch (error) {
    console.log('❌ Error testing schedules endpoint:', error.response?.status, error.response?.data || error.message);
  }

  try {
    console.log('Testing email templates endpoint...');

    // Test GET /api/admin/email-templates
    const templatesResponse = await axios.get(`${baseURL}/admin/email-templates`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Templates endpoint working:', templatesResponse.status);
    console.log('Templates data:', templatesResponse.data);

  } catch (error) {
    console.log('❌ Error testing templates endpoint:', error.response?.status, error.response?.data || error.message);
  }
}

testEmailEndpoints();
