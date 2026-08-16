import axios from 'axios';

const BASE_URL = 'http://localhost:4000/api/v1';

async function runFlightCenterTest() {
  console.log('--- TEST FLIGHT CENTER VOICE COMMAND ---');

  // 1. Register a test user
  const uniqueId = Math.floor(Math.random() * 1000000);
  const email = `fc-voice-test-${uniqueId}@example.com`;
  const password = 'password123';
  let token = '';

  try {
    console.log('\n[1] Registering test user...');
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      fullName: 'FC Voice Test',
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
    console.log('\n[2] Sending Voice Command: "Make me an API from FlightCenter to search for flights from Dhaka to London"');
    const parseRes = await axios.post(
      `${BASE_URL}/voice/parse-command`,
      { transcript: 'Make me an API from FlightCenter to search for flights from Dhaka to London' },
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

  // 3. Execute the Generated API with exact parameters
  try {
    console.log(`\n[3] Executing API ${apiId}...`);
    console.log('This will launch a real browser, navigate to FlightCenter, and extract prices.');
    const execRes = await axios.post(
      `${BASE_URL}/apis/${apiId}/execute`,
      {
        origin: 'Dhaka',
        destination: 'London'
      },
      { headers: { Authorization: `Bearer ${apiToken}` } }
    );
    
    console.log('✅ API Executed Successfully');
    console.log('Actual JSON Response from API Execution:');
    console.log(JSON.stringify(execRes.data, null, 2));
    
    if (execRes.data.data.extractedData.searchResults?.length > 0) {
        console.log(`\n🎉 Test Passed: Got ${execRes.data.data.extractedData.searchResults.length} flight results!`);
    } else {
        console.log(`\n⚠️ Test Warning: No flight results extracted. Data:`, execRes.data.data.extractedData);
    }
  } catch (error: any) {
    console.error('❌ API Execution failed:', error.response?.data || error.message);
  }
}

runFlightCenterTest();
