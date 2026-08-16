import { ExecutionService } from './src/services/execution.service';
import { apisDB, recordingsDB } from './src/db/mockStorage';

(async () => {
    const executionService = new ExecutionService();
    
    // Simulate the actual recording exactly as it would be from the extension
    const recordingId = 'rec_123';
    recordingsDB.set(recordingId, {
        id: recordingId,
        url: 'https://waltonbd.com',
        actions: [
            { type: 'navigate', url: 'https://waltonbd.com' },
            { type: 'type', selector: 'input[name="search"]', value: 'water heater' } // type triggers press Enter
        ],
        createdAt: new Date().toISOString()
    });

    const api = {
        id: 'api_123',
        name: 'SearchData',
        userId: 'test_user',
        apiToken: 'test_token',
        status: 'active',
        endpoints: [
            {
                method: 'POST',
                path: `/api/v1/workflows/${recordingId}/execute`,
                parameters: [{ name: 'searchQuery', type: 'String', required: true, example: 'water heater' }],
                responseSchema: {}
            }
        ],
        executionCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    apisDB.set(api.id, api as any);

    console.log("Triggering API Runner executionService.executeApi()...");
    const log = await executionService.executeApi(api as any, 'test_user', { searchQuery: 'water heater' });
    
    console.log(JSON.stringify(log, null, 2));
    process.exit(0);
})();
