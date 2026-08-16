import express from 'express';
import { apiRouter } from './src/routes/api.routes';
import { apisDB, recordingsDB } from './src/db/mockStorage';
import * as authMiddlewareModule from './src/middleware/auth.middleware';

// Mock auth middleware to bypass JWT validation
// @ts-ignore
authMiddlewareModule.authMiddleware = (req, res, next) => {
  req.user = { id: 'test_user', role: 'user' } as any;
  next();
};

const app = express();
app.use(express.json());
app.use('/apis', apiRouter);

async function runTest() {
  const apiId = 'rec_dashboard-test';
  
  apisDB.set(apiId, {
    id: apiId,
    userId: 'test_user',
    name: 'Dashboard API',
    description: 'Test API',
    apiToken: 'test_token',
    executionCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    workflowParams: [{ name: 'searchQuery', type: 'string', required: true }],
    endpoints: [
      {
        path: '/workflows/rec_dashboard-test/execute',
        method: 'POST',
        parameters: [{ name: 'searchQuery', in: 'body', type: 'string', required: true, example: 'water heater' }],
        actions: []
      }
    ]
  } as any);

  recordingsDB.set(apiId, {
    id: apiId,
    userId: 'test_user',
    name: 'Search',
    url: 'https://waltonbd.com',
    actions: [
      { type: 'navigate', url: 'https://waltonbd.com' },
      { type: 'click', selector: '#searchIcon' },
      { type: 'type', selector: 'input[name="search"]', value: 'water heater' },
      { type: 'press', selector: 'input[name="search"]', value: 'Enter' }
    ],
    htmlSnapshot: '',
    createdAt: new Date().toISOString()
  } as any);

  const server = app.listen(4001, async () => {
    try {
      console.log('Sending POST /apis/api_dashboard_test/execute to simulate Dashboard HTTP request...');
      
      const res = await fetch(`http://localhost:4001/apis/${apiId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test_token'
        },
        body: JSON.stringify({ searchQuery: 'water heater' })
      });
      
      const data = await res.json();
      console.log('\n====== FINAL RUNTIME JSON RESPONSE FROM DASHBOARD RUN API ======\n');
      console.log(JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(e);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runTest();
