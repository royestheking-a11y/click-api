import axios from 'axios';

const BASE_URL = 'http://localhost:4000/api/v1';

async function runTest() {
  try {
    console.log("0. Registering Test User to get valid JWT...");
    const email = `testuser_${Date.now()}@test.com`;
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      fullName: "Test User",
      email: email,
      password: "password123"
    });
    const AUTH_TOKEN = regRes.data.data.token;
    console.log("User registered. JWT acquired.");

    console.log("\n1. Saving Recording (Mocking Extension)...");
    const recordingPayload = {
      name: "SearchData",
      url: "https://waltonbd.com",
      actions: [
        { type: "navigate", url: "https://waltonbd.com" },
        { type: "type", selector: "input[name='search']", value: "water heater" },
        { type: "press", selector: "input[name='search']", value: "Enter" }
      ],
      htmlSnapshot: "<html>Mock HTML</html>"
    };

    const recRes = await axios.post(`${BASE_URL}/recordings`, recordingPayload, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    const recordingId = recRes.data.data.id;
    console.log("Recording saved with ID:", recordingId);

    console.log("\n2. Analyzing Recording (Mocking AI)...");
    const analysisRes = await axios.post(`${BASE_URL}/recordings/${recordingId}/analyze`, {}, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    const analysis = analysisRes.data.data;
    console.log("Analysis generated.");

    console.log("\n3. Generating API from Analysis...");
    const generateRes = await axios.post(`${BASE_URL}/apis/generate`, {
      recordingId,
      name: "SearchData API",
      description: "API to search products",
      endpoints: analysis.endpoints
    }, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    const api = generateRes.data.data;
    console.log("API generated with ID:", api.id);

    console.log("\n4. Running API via Dashboard Execution Path...");
    const executeRes = await axios.post(`${BASE_URL}/apis/${api.id}/execute`, {
      searchQuery: "water heater"
    }, {
      headers: { Authorization: `Bearer ${api.apiToken}` } // The execute route uses the API-specific token!
    });

    console.log("\n====== FINAL RUNTIME JSON RESPONSE FROM DASHBOARD RUN API ======\n");
    console.log(JSON.stringify(executeRes.data, null, 2));

  } catch (error: any) {
    console.error("Test failed:", error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
  }
}

runTest();
