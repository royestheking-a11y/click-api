import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { aiService } from '../services/ai.service';
import { Recording, WorkflowAnalysis } from '@clickapi/types';
import { recordingsDB, analysisDB } from '../db/mockStorage';

export const recordingRouter = Router();

recordingRouter.use(authMiddleware);

// GET /api/v1/recordings — List user's recordings
recordingRouter.get('/', (req: Request, res: Response): any => {
  const userId = (req as any).user?.id;
  const userRecordings = Array.from(recordingsDB.values()).filter(r => r.userId === userId);
  res.json({ success: true, data: { recordings: userRecordings, pagination: {} } });
});

// POST /api/v1/recordings — Upload a new recording and trigger AI analysis
recordingRouter.post('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user?.id || 'mock-user';
    const { recording } = req.body;

    if (!recording || !recording.actions || recording.actions.length === 0) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_RECORDING', message: 'Recording payload is missing or empty' } });
    }

    // Save recording
    recording.userId = userId;
    recording.status = 'processing';
    recordingsDB.set(recording.id, recording);

    // Trigger AI Analysis
    const analysis = await aiService.analyzeRecording(recording);
    analysisDB.set(recording.id, analysis);

    // Update recording status
    recording.status = 'ready';
    recordingsDB.set(recording.id, recording);

    res.status(201).json({ 
      success: true, 
      data: { 
        recording,
        analysis 
      } 
    });
  } catch (error) {
    console.error('Error analyzing recording:', error);
    res.status(500).json({ success: false, error: { code: 'ANALYSIS_FAILED', message: 'Failed to analyze the recording' } });
  }
});

// GET /api/v1/recordings/:id — Get recording details & analysis
recordingRouter.get('/:id', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  const recording = recordingsDB.get(id);
  const analysis = analysisDB.get(id);

  if (!recording) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Recording not found' } });
  }

  res.json({ success: true, data: { recording, analysis } });
});

// POST /api/v1/recordings/:id/approve — User confirms the analysis
recordingRouter.post('/:id/approve', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  const analysis = analysisDB.get(id);

  if (!analysis) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Analysis not found' } });
  }

  // Update analysis with user edits
  const { suggestedApiName, suggestedDescription, suggestedMethod, suggestedParameters, questions } = req.body;
  
  analysis.suggestedApiName = suggestedApiName || analysis.suggestedApiName;
  analysis.suggestedDescription = suggestedDescription || analysis.suggestedDescription;
  analysis.suggestedMethod = suggestedMethod || analysis.suggestedMethod;
  analysis.suggestedParameters = suggestedParameters || analysis.suggestedParameters;
  analysis.questions = questions || analysis.questions;
  
  analysis.isApproved = true;
  analysisDB.set(id, analysis);

  res.json({ success: true, data: { analysis } });
});

// DELETE /api/v1/recordings/:id — Delete recording
recordingRouter.delete('/:id', (req: Request, res: Response): any => {
  const id = req.params.id as string;
  recordingsDB.delete(id);
  analysisDB.delete(id);
  res.json({ success: true, data: { message: 'Recording deleted' } });
});
