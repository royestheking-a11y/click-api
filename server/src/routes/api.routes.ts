import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { apiService } from '../services/api.service';
import { executionService } from '../services/execution.service';
import { analysisDB, recordingsDB, apisDB, executionsDB } from '../db/mockStorage';
import { emitNotification, logActivity } from '../services/emit.service';

export const apiRouter = Router();

// POST /api/v1/apis/:id/execute — Execute API (Public/External)
apiRouter.post('/:id/execute', async (req: Request, res: Response): Promise<any> => {
  const id = req.params.id as string;
  
  // Verify API exists
  const api = apisDB.get(id);
  if (!api) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API not found' } });

  // Verify Authentication Token (Bearer)
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${api.apiToken}`) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or missing API Token' } });
  }

  // Execute
  const log = await executionService.executeApi(api, api.userId, req.body);
  
  // Save Log
  executionsDB.set(log.id, log);

  // Update API execution count
  api.executionCount += 1;
  api.lastExecutedAt = log.createdAt;
  apisDB.set(api.id, api);

  // Emit activity + notification
  if (log.status === 'failed') {
    logActivity(api.userId, 'api_executed', `Execution failed: ${log.errorMessage}`, 'API', api.id, 'failed');
    emitNotification(api.userId, 'Execution Failed', `API "${api.name}" failed: ${log.errorMessage}`, 'error', 'execution', `/dashboard/runner`);
    return res.status(log.responseCode || 500).json({ success: false, error: { code: 'EXECUTION_FAILED', message: log.errorMessage } });
  }

  logActivity(api.userId, 'api_executed', `Executed API: ${api.name}`, 'API', api.id, 'success');

  res.status(log.responseCode || 200).json(log.responseBody);
});

// Require Auth for management routes
apiRouter.use(authMiddleware);

// GET /api/v1/apis — List user's APIs
apiRouter.get('/', (req: Request, res: Response): any => {
  const userId = (req as any).user?.id;
  const userApis = Array.from(apisDB.values()).filter(api => api.userId === userId);
  res.json({ success: true, data: { apis: userApis, pagination: {} } });
});

// POST /api/v1/apis — Create new API from recording
apiRouter.post('/', (req: Request, res: Response): any => {
  const userId = (req as any).user?.id || 'mock-user';
  const { workflowId } = req.body;

  if (!workflowId) {
    return res.status(400).json({ success: false, error: { code: 'INVALID_REQUEST', message: 'workflowId is required' } });
  }

  const recording = recordingsDB.get(workflowId);
  const analysis = analysisDB.get(workflowId);

  if (!recording || !analysis) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Workflow or Analysis not found' } });
  }

  if (!analysis.isApproved) {
    return res.status(403).json({ success: false, error: { code: 'NOT_APPROVED', message: 'Workflow analysis must be approved by user first' } });
  }

  // ─── Enforce Daily Generation Limits ───
  const user = (req as any).user;
  if (user && user.subscriptionPlan === 'free') {
    const allApis = Array.from(apisDB.values()).filter(a => a.userId === userId);
    
    // Count APIs generated today
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const startOfDay = d.getTime();
    const generatedToday = allApis.filter(a => new Date(a.createdAt).getTime() >= startOfDay).length;
    
    if (generatedToday >= 5) {
      return res.status(403).json({ 
        success: false, 
        error: { 
          code: 'LIMIT_REACHED', 
          message: 'You have reached the daily limit of 5 API generations on the Free plan.' 
        } 
      });
    }
  }

  const newApi = apiService.generateApi(userId, recording, analysis);
  apisDB.set(newApi.id, newApi);

  // Emit activity + notification
  logActivity(userId, 'api_generated', `Generated API: ${newApi.name}`, 'API', newApi.id);
  emitNotification(userId, 'API Generated Successfully', `"${newApi.name}" is ready to use.`, 'success', 'api', `/dashboard/apis/${newApi.id}`);

  res.status(201).json({ success: true, data: { api: newApi } });
});

// GET /api/v1/apis/:id — Get single API
apiRouter.get('/:id', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  const api = apisDB.get(id);

  if (!api) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API not found' } });

  res.json({ success: true, data: { api } });
});

// GET /api/v1/apis/:id/executions — Get execution history and metrics
apiRouter.get('/:id/executions', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  const userId = (req as any).user?.id;

  const api = apisDB.get(id);
  if (!api) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API not found' } });
  if (api.userId !== userId && userId !== 'mock-user') return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized' } });

  // Get logs sorted by newest first
  const logs = Array.from(executionsDB.values())
    .filter(log => log.apiId === id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const metrics = executionService.calculateMetrics(logs);

  res.json({ success: true, data: { logs, metrics } });
});

// (Execute endpoint moved above authMiddleware)

// POST /api/v1/apis/bulk — Bulk actions
apiRouter.post('/bulk', (req: Request, res: Response): any => {
  const userId = (req as any).user?.id || 'mock-user';
  const { action, apiIds } = req.body; // action: 'archive', 'delete', 'disable', 'enable'

  if (!Array.isArray(apiIds) || apiIds.length === 0) {
    return res.status(400).json({ success: false, error: { code: 'INVALID_REQUEST', message: 'apiIds array is required' } });
  }

  let modifiedCount = 0;

  for (const id of apiIds) {
    const api = apisDB.get(id);
    if (api && (api.userId === userId || userId === 'mock-user')) {
      if (action === 'delete') {
        apisDB.delete(id);
      } else {
        if (action === 'archive') api.status = 'archived';
        if (action === 'disable') api.status = 'paused';
        if (action === 'enable') api.status = 'active';
        api.updatedAt = new Date().toISOString();
        apisDB.set(id, api);
      }
      modifiedCount++;
    }
  }

  res.json({ success: true, data: { message: `Bulk action ${action} completed`, modifiedCount } });
});

// PATCH /api/v1/apis/:id — Update API
apiRouter.patch('/:id', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  const userId = (req as any).user?.id || 'mock-user';
  
  const api = apisDB.get(id);
  if (!api) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API not found' } });
  if (api.userId !== userId && userId !== 'mock-user') return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized' } });

  const { name, description, status, visibility } = req.body;
  if (name !== undefined) api.name = name;
  if (description !== undefined) api.description = description;
  if (status !== undefined) api.status = status;
  if (visibility !== undefined) api.visibility = visibility;
  
  api.updatedAt = new Date().toISOString();
  apisDB.set(id, api);

  res.json({ success: true, data: { api } });
});

// DELETE /api/v1/apis/:id — Delete API
apiRouter.delete('/:id', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  const userId = (req as any).user?.id || 'mock-user';
  
  const api = apisDB.get(id);
  if (!api) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API not found' } });
  if (api.userId !== userId && userId !== 'mock-user') return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized' } });

  apisDB.delete(id);
  res.json({ success: true, data: { message: 'API deleted' } });
});
