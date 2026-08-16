import axios from 'axios';

const BASE_URL = 'http://localhost:4000/api/v1';

async function testVoiceApiFlow() {
  console.log('--- TEST VOICE COMMAND API FLOW ---');
  
  try {
    // 1. Register a new user to get a token
    console.log('\n[1] Registering a new test user...');
    const randomNum = Math.floor(Math.random() * 1000000);
    const loginRes = await axios.post(`${BASE_URL}/auth/register`, {
      fullName: 'Test User',
      email: `voice-test-${randomNum}@example.com`,
      password: 'password123'
    });
    const accessToken = loginRes.data.data.tokens.accessToken;
    console.log('✅ Logged in successfully. Token received.');

    // 2. Call the voice parse-command endpoint
    console.log('\n[2] Sending Voice Command: "Make me an API from WaltonBD that searches for fridge"');
    const voiceRes = await axios.post(`${BASE_URL}/voice/parse-command`, {
      transcript: "Make me an API from WaltonBD that searches for fridge"
    }, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    
    const { command, api } = voiceRes.data.data;
    console.log('✅ Voice Command Parsed Successfully');
    console.log('Intent Command:', JSON.stringify(command, null, 2));
    console.log('Generated API ID:', api.id);
    console.log('Generated API Name:', api.name);

    if (!api || !api.id || !api.apiToken) {
        throw new Error('API was not properly generated');
    }

    // 3. Execute the API
    console.log(`\n[3] Executing API ${api.id} with searchQuery = "fridge"...`);
    console.log('This will launch a real browser, navigate to WaltonBD, perform the search, and extract results.');
    
    const execRes = await axios.post(`${BASE_URL}/apis/${api.id}/execute`, {
      searchQuery: 'fridge'
    }, {
      headers: { Authorization: `Bearer ${api.apiToken}` },
      timeout: 60000 // give it 60 seconds
    });

    console.log('✅ API Executed Successfully');
    console.log('Actual JSON Response from API Execution:');
    console.log(JSON.stringify(execRes.data, null, 2));
    
    // Check if the results are valid
    const extractedData = execRes.data?.data?.extractedData;
    if (extractedData?.pageType === 'search_results' && Array.isArray(extractedData?.searchResults)) {
        console.log(`\n🎉 Test Passed: Got ${extractedData.searchResults.length} product results!`);
    } else {
        console.log('\n⚠️ Warning: Did not receive expected search_results format.');
    }

  } catch (error: any) {
    console.error('\n❌ Test Failed');
    if (error.response) {
      console.error('Response Error Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
  }
}

testVoiceApiFlow();
