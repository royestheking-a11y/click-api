import { ExtensionMessage } from '../utils/messaging';
import { recordingService } from './recordingService';

// Initialize background worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('ClickAPI Extension Installed');
});

// Listen for messages from Content Script or Popup
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
  if (message.type === 'SYNC_AUTH_TOKEN') {
    const token = message.payload?.token;
    
    // Store the token in chrome.storage.local
    if (token) {
      chrome.storage.local.set({ clickapi_access_token: token }).then(() => {
        // Broadcast that the token was updated so the popup can refresh
        chrome.runtime.sendMessage({ type: 'AUTH_TOKEN_UPDATED' }).catch(() => {});
        sendResponse({ success: true });
      });
    } else {
      chrome.storage.local.remove('clickapi_access_token').then(() => {
        chrome.runtime.sendMessage({ type: 'AUTH_TOKEN_UPDATED' }).catch(() => {});
        sendResponse({ success: true });
      });
    }
    
    // Return true to indicate we will send response asynchronously
    return true; 
  }
  
  if (message.type === 'OPEN_DASHBOARD') {
    chrome.tabs.create({ url: 'http://localhost:3000/dashboard' });
    sendResponse({ success: true });
    return false;
  }

  // Recording Controls
  if (message.type === 'GET_RECORDING_STATE') {
    sendResponse(recordingService.getState());
    return false;
  }

  if (message.type === 'START_RECORDING') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      recordingService.startRecording(tabs[0]?.url || '').then(() => sendResponse({ success: true }));
    });
    return true;
  }

  if (message.type === 'STOP_RECORDING') {
    recordingService.stopRecording().then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.type === 'DISCARD_RECORDING') {
    recordingService.discardRecording().then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.type === 'SAVE_RECORDING') {
    recordingService.saveRecording(message.payload?.workflowName || '')
      .then(() => sendResponse({ success: true }))
      .catch((err) => sendResponse({ success: false, error: err.message || 'Unknown error' }));
    return true;
  }

  if (message.type === 'ACTION_CAPTURED') {
    recordingService.addAction(message.payload).then(() => sendResponse({ success: true }));
    return true;
  }

  return false;
});

// Track navigation events during active recording
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url && changeInfo.status === 'loading') {
    const state = recordingService.getState();
    if (state.isRecording) {
      recordingService.addAction({
        type: 'navigate',
        url: changeInfo.url,
        timestamp: Date.now()
      });
    }
  }
});

