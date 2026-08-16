import { ExtensionMessage, RecordingState, broadcastMessage } from '../utils/messaging';
import { RecordedAction } from '@clickapi/types';

export class RecordingService {
  private state: RecordingState = {
    isRecording: false,
    startTime: null,
    actions: [],
    currentUrl: null
  };

  constructor() {
    this.init();
  }

  private async init() {
    // Restore state from local storage on service worker wake
    const data = await chrome.storage.local.get('clickapi_recording_state');
    if (data.clickapi_recording_state) {
      this.state = data.clickapi_recording_state;
    }
  }

  private async saveState() {
    await chrome.storage.local.set({ clickapi_recording_state: this.state });
    broadcastMessage({ type: 'RECORDING_STATE_CHANGED', payload: this.state });
  }

  public async startRecording(url: string) {
    this.state = {
      isRecording: true,
      startTime: Date.now(),
      actions: [],
      currentUrl: url
    };
    await this.saveState();
  }

  public async stopRecording() {
    this.state.isRecording = false;
    await this.saveState();
  }

  public async discardRecording() {
    this.state = {
      isRecording: false,
      startTime: null,
      actions: [],
      currentUrl: null
    };
    await chrome.storage.local.remove('clickapi_recording_state');
    broadcastMessage({ type: 'RECORDING_STATE_CHANGED', payload: this.state });
  }

  public async saveRecording(workflowName: string) {
    // Generate a structured recording object
    const recording = {
      id: crypto.randomUUID(),
      name: workflowName || 'Untitled Workflow',
      duration: this.state.startTime ? Date.now() - this.state.startTime : 0,
      url: this.state.currentUrl,
      actions: this.state.actions,
      createdAt: new Date().toISOString()
    };

    try {
      console.log('Recording saved locally (preparing for upload)');
      const { clickapi_access_token } = await chrome.storage.local.get('clickapi_access_token');
      
      const response = await fetch('http://localhost:4000/api/v1/recordings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': clickapi_access_token ? `Bearer ${clickapi_access_token}` : ''
        },
        body: JSON.stringify({ recording })
      });
      
      const data = await response.json();
      
      if (data.success && data.data?.recording?.id) {
         console.log('Recording ID received:', data.data.recording.id);
         console.log('Redirect function called');
         const dashboardUrl = `http://localhost:3000/dashboard/recordings/${data.data.recording.id}/review`;
         console.log('Dashboard URL generated:', dashboardUrl);
         
         console.log('chrome.tabs.create executed');
         await chrome.tabs.create({ url: dashboardUrl });
      } else {
         console.error('API failed to save recording:', data);
         throw new Error(data.error?.message || 'API returned failure response');
      }
    } catch (error: any) {
      console.error('Error handling: Network error uploading recording:', error);
      throw error;
    }
  }

  public async addAction(action: RecordedAction) {
    if (!this.state.isRecording) return;
    this.state.actions.push(action);
    await this.saveState();
  }

  public getState() {
    return this.state;
  }
}

export const recordingService = new RecordingService();
