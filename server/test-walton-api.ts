import axios from 'axios';

const BASE_URL = 'http://localhost:4000/api/v1';

async function runWaltonTest() {
  console.log('--- TEST WALTONBD VOICE COMMAND ---');

  // 1. Register a test user
  const uniqueId = Math.floor(Math.random() * 1000000);
  const email = `walton-voice-test-${uniqueId}@example.com`;
  const password = 'password123';
  let token = '';

  try {
    console.log('\n[1] Registering test user...');
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      fullName: 'Walton Voice Test',
      email,
      password,
    });
    token = regRes.data.data.tokens.accessToken;
    console.log('✅ Logged in successfully. Token received.');
  } catch (error: any) {
    console.error('❌ Registration failed:', error.response?.data || error.message);
    return;
  }

  let apiToken = '';
  // 2. Parse Voice Command
  let apiId = '';
  try {
    console.log('\n[2] Sending Voice Command: "Make me an API from WaltonBD that searches for fridge"');
    const parseRes = await axios.post(
      `${BASE_URL}/voice/parse-command`,
      { transcript: 'Make me an API from WaltonBD that searches for fridge' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('✅ Voice Command Parsed Successfully');
    console.log('Intent Command:', JSON.stringify(parseRes.data.data.command, null, 2));
    apiId = parseRes.data.data.api.id;
    apiToken = parseRes.data.data.api.apiToken;
    console.log('Generated API ID:', apiId);
    console.log('Generated API Name:', parseRes.data.data.api.name);
  } catch (error: any) {
    console.error('❌ Voice Parsing failed:', error.response?.data || error.message);
    return;
  }

  // 3. Execute the Generated API
  try {
    console.log(`\n[3] Executing API ${apiId}...`);
    const execRes = await axios.post(
      `${BASE_URL}/apis/${apiId}/execute`,
      {
        query: 'fridge'
      },
      { headers: { Authorization: `Bearer ${apiToken}` } }
    );
    
    console.log('✅ API Executed Successfully');
    console.log('Actual JSON Response from API Execution:');
    console.log(JSON.stringify(execRes.data, null, 2));
    
  } catch (error: any) {
    console.error('❌ API Execution failed:', error.response?.data || error.message);
  }
}

runWaltonTest();
