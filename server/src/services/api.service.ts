import { Recording, WorkflowAnalysis, Api, ApiEndpoint } from '@clickapi/types';
import crypto from 'crypto';

export class ApiService {
  /**
   * Generates a new API configuration from an approved WorkflowAnalysis
   */
  public generateApi(userId: string, recording: Recording, analysis: WorkflowAnalysis): Api {
    const apiId = crypto.randomUUID();
    const slug = analysis.suggestedApiName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const token = `clk_${crypto.randomBytes(24).toString('hex')}`; // Secure 48-char hex token

    const endpoint: ApiEndpoint = {
      id: crypto.randomUUID(),
      apiId,
      method: analysis.suggestedMethod,
      path: `/api/v1/workflows/${recording.id}/execute`,
      summary: 'Execute Workflow',
      description: 'Runs the automated browser workflow and returns the extracted results.',
      parameters: analysis.suggestedParameters,
      createdAt: new Date().toISOString()
    };

    const api: Api = {
      id: apiId,
      userId,
      name: analysis.suggestedApiName,
      slug,
      description: analysis.suggestedDescription,
      status: 'active', // 'ready' or 'active'
      visibility: 'private',
      version: '1.0.0',
      tags: ['generated', 'automation'],
      endpoints: [endpoint],
      apiToken: token,
      executionCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return api;
  }
}

export const apiService = new ApiService();
