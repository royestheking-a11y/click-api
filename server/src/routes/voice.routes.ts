import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { voiceService } from '../services/voice.service';
import { apiService } from '../services/api.service';
import { recordingsDB, analysisDB, apisDB } from '../db/mockStorage';
import { emitNotification, logActivity } from '../services/emit.service';

export const voiceRouter = Router();

// All voice endpoints require authentication
voiceRouter.use(authMiddleware);

/**
 * POST /api/v1/voice/parse-command
 *
 * Accepts a spoken transcript, parses the intent, synthesizes a Recording,
 * auto-approves the analysis, generates the API, and returns the result.
 *
 * This reuses the same apiService.generateApi() pipeline as Project 1.
 * The generated API appears in the API Runner immediately.
 */
voiceRouter.post('/parse-command', async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user?.id || 'mock-user';
    const { transcript } = req.body;

    // ── Validate input ─────────────────────────────────────────
    if (!transcript || typeof transcript !== 'string' || transcript.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'A non-empty transcript string is required.',
        },
      });
    }

    // ── 1. Parse intent from transcript ────────────────────────
    const command = voiceService.parseIntent(transcript.trim());

    if (command.intent === 'unknown' || !command.baseUrl) {
      return res.status(422).json({
        success: false,
        error: {
          code: 'UNRECOGNIZED_COMMAND',
          message:
            'Could not identify a target website or action from your command. ' +
            'Try: "Make me an API from WaltonBD that searches for fridge"',
          data: { command },
        },
      });
    }

    // ── 2. Synthesize a real Recording with Playwright actions ─
    const recording = voiceService.buildRecording(userId, command);
    recordingsDB.set(recording.id, recording);

    // ── 3. Build pre-approved WorkflowAnalysis (skips manual review) ──
    const analysis = voiceService.buildAnalysis(recording.id, command);
    analysisDB.set(recording.id, analysis);

    // ── 4. Generate the API using the EXISTING apiService ─────
    //      Same pipeline as: recording → approve → POST /api/v1/apis
    const api = apiService.generateApi(userId, recording, analysis);
    apisDB.set(api.id, api);

    // ── 5. Emit activity and notification ─────────────────────
    logActivity(
      userId,
      'api_generated',
      `Voice API: ${api.name} (${command.website})`,
      'API',
      api.id
    );
    emitNotification(
      userId,
      '🎤 Voice API Created!',
      `"${api.name}" was created from your voice command and is ready to run.`,
      'success',
      'api',
      `/dashboard/runner`
    );

    // ── 6. Respond with the parsed command + the generated API ─
    res.status(201).json({
      success: true,
      data: {
        command,
        api,
      },
    });
  } catch (error: any) {
    console.error('[VoiceRouter] Error processing command:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VOICE_PROCESSING_FAILED',
        message: error.message || 'Failed to process voice command',
      },
    });
  }
});
