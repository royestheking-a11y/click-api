import axios from 'axios';

const BASE_URL = 'http://localhost:4000/api/v1';

async function testGeneration() {
  try {
    // 1. We know the login credentials from previous script
    const email = 'user_1786469533124@example.com';
    const password = 'password123';
    
    // 2. Login
    console.log('Logging in...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email,
      password
    });
    
    const token = loginRes.data.data.tokens.accessToken;
    console.log('✅ Logged in successfully.');

    // 3. Fetch Recordings
    console.log('Fetching recordings...');
    const recsRes = await axios.get(`${BASE_URL}/recordings`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const recordings = recsRes.data.data.recordings;
    if (recordings.length === 0) throw new Error('No recordings found!');
    
    const recordingId = recordings[0].id;
    console.log(`✅ Found recording: ${recordingId}`);

    // 3.5. Approve Analysis
    console.log('Approving AI analysis...');
    await axios.post(`${BASE_URL}/recordings/${recordingId}/approve`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Approved analysis successfully.');

    // 4. Generate API
    console.log('Generating API from recording...');
    const genRes = await axios.post(`${BASE_URL}/apis`, {
      workflowId: recordingId,
      name: 'Test Generated API',
      description: 'API generated during test',
      isPublic: false
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const apiId = genRes.data.data.api.id;
    const apiToken = genRes.data.data.api.apiToken;
    console.log(`✅ Generated API successfully: ${apiId}`);
    
    // 5. Run API
    console.log('Executing API...');
    const execRes = await axios.post(`${BASE_URL}/apis/${apiId}/execute`, {
      searchQuery: 'water heater'
    }, {
      headers: { Authorization: `Bearer ${apiToken}` }
    });
    
    console.log('✅ API Executed Successfully!');
    console.log('\n====== RUNTIME JSON RESPONSE ======');
    console.log(JSON.stringify(execRes.data, null, 2));

  } catch (error: any) {
    console.error('❌ Test failed:');
    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

testGeneration();
