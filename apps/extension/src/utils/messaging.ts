import { RecordedAction } from '@clickapi/types';

export type MessageType = 
  | 'SYNC_AUTH_TOKEN' 
  | 'AUTH_TOKEN_UPDATED'
  | 'OPEN_DASHBOARD'
  | 'START_RECORDING'
  | 'STOP_RECORDING'
  | 'DISCARD_RECORDING'
  | 'SAVE_RECORDING'
  | 'RECORDING_STATE_CHANGED'
  | 'ACTION_CAPTURED'
  | 'GET_RECORDING_STATE';

export interface ExtensionMessage<T = any> {
  type: MessageType;
  payload?: T;
}

export interface RecordingState {
  isRecording: boolean;
  startTime: number | null;
  actions: RecordedAction[];
  currentUrl: string | null;
}

export const sendMessageToBackground = async <T = any>(message: ExtensionMessage): Promise<T> => {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        return reject(chrome.runtime.lastError);
      }
      resolve(response);
    });
  });
};

export const broadcastMessage = (message: ExtensionMessage) => {
  // Broadcast to extension pages (popup, background)
  chrome.runtime.sendMessage(message).catch(() => {
    // Ignore errors for unlistened broadcasts
  });

  // Broadcast to all tabs (content scripts)
  chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }, (tabs) => {
    tabs.forEach((tab) => {
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, message).catch(() => {
          // Ignore errors for tabs without our content script active
        });
      }
    });
  });
};
