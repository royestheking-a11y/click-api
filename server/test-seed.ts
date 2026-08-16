import axios from 'axios';
import crypto from 'crypto';

const BASE_URL = 'http://localhost:4000/api/v1';

async function seed() {
  try {
    const email = `user_${Date.now()}@example.com`;
    const password = 'password123';
    
    // 1. Register User
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      fullName: 'Test User',
      email,
      password
    });
    
    const token = regRes.data.data.tokens.accessToken;
    console.log('✅ Registered test user and got token.');

    // 2. Mock Recording
    const recordingId = 'rec_' + crypto.randomUUID();
    const mockRecording = {
      id: recordingId,
      name: 'WaltonBD Search Workflow',
      url: 'https://waltonbd.com',
      actions: [
        { type: 'navigate', url: 'https://waltonbd.com' },
        { type: 'click', selector: '#searchIcon' },
        { type: 'type', selector: 'input[name="search"]', value: 'water heater' },
        { type: 'press', selector: 'input[name="search"]', value: 'Enter' }
      ],
      htmlSnapshot: '<html><body>Mock HTML Snapshot</body></html>',
      createdAt: new Date().toISOString()
    };

    // 3. Save Recording
    const recRes = await axios.post(`${BASE_URL}/recordings`, {
      recording: mockRecording
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Saved recording to backend via HTTP.');
    console.log('User Credentials for Dashboard:');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('Now you can login to the dashboard and process this recording!');

  } catch (error: any) {
    console.error('❌ Seeding failed:');
    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

seed();
