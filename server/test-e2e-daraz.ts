import { executionService } from './src/services/execution.service';
import { recordingsDB } from './src/db/mockStorage';

async function run() {
  const recordingId = 'rec_daraz_123';
  
  // 1. Mock the recording
  recordingsDB.set(recordingId, {
    id: recordingId,
    url: 'https://www.daraz.com.bd/',
    title: 'Daraz Search',
    createdAt: new Date().toISOString(),
    actions: [
      { type: 'navigate', url: 'https://www.daraz.com.bd/', timestamp: Date.now() },
      { type: 'type', selector: '#q', value: '{{search_query}}', timestamp: Date.now() + 1000 },
      { type: 'click', selector: '.search-box__button--1oH7', timestamp: Date.now() + 2000, metadata: { timeout: 15000 } }
    ]
  });

  // 2. Mock the API
  const api = {
    id: 'api_daraz_123',
    name: 'Daraz Search API',
    description: 'Search Daraz',
    endpoints: [
      {
        path: '/api/v1/workflows/rec_daraz_123/execute',
        method: 'POST',
        parameters: [
          { name: 'search_query', type: 'string', required: true, example: 'laptop' }
        ]
      }
    ],
    userId: 'user1',
    createdAt: new Date().toISOString()
  };

  console.log('Running Daraz End-to-End API Execution...');
  
  try {
    const log = await executionService.executeApi(api as any, 'user1', { search_query: 'laptop' });
    console.log(JSON.stringify(log, null, 2));
  } catch (err) {
    console.error('Execution Failed:', err);
  }
}

run();
