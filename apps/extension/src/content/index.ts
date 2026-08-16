import { sendMessageToBackground } from '../utils/messaging';

// Sync token immediately on load
const syncToken = () => {
  const token = localStorage.getItem('clickapi_access_token');
  sendMessageToBackground({
    type: 'SYNC_AUTH_TOKEN',
    payload: { token: token || null }
  }).catch((err) => {
    console.debug('[ClickAPI Extension] Failed to sync auth token. Extension may be reloaded.', err);
  });
};

syncToken();

// Also listen for storage changes (e.g. user logging in/out in the same tab)
window.addEventListener('storage', (e) => {
  if (e.key === 'clickapi_access_token') {
    syncToken();
  }
});

// Since Next.js might update localStorage without triggering the 'storage' event
// in the same window, we can periodically check or hook into pushState/replaceState
// but for now, sending on load and window focus is robust enough.
window.addEventListener('focus', syncToken);
