import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';
import { User } from '@clickapi/types';
import { sendMessageToBackground } from '../utils/messaging';

export function useExtensionAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { clickapi_access_token } = await chrome.storage.local.get('clickapi_access_token');
      
      if (!clickapi_access_token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      // Verify token with backend
      const response = await apiClient.get('/auth/me');
      setUser(response.data.data.user);
    } catch (err: any) {
      // Could be network error or 401
      if (err.response?.status === 401) {
        // Token expired/invalid
        await chrome.storage.local.remove('clickapi_access_token');
        setUser(null);
      } else if (!err.response) {
        setError('Backend unavailable');
      } else {
        setError('Failed to authenticate');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();

    // Listen for cross-script messages (from background sync)
    const handleMessage = (message: any) => {
      if (message.type === 'AUTH_TOKEN_UPDATED') {
        fetchUser();
      }
    };
    
    chrome.runtime.onMessage.addListener(handleMessage);

    // Also listen to direct storage changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
      if (areaName === 'local' && changes.clickapi_access_token) {
        fetchUser();
      }
    };
    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [fetchUser]);

  const logout = async () => {
    await chrome.storage.local.remove('clickapi_access_token');
    setUser(null);
  };

  const openDashboard = () => {
    sendMessageToBackground({ type: 'OPEN_DASHBOARD' });
  };

  const login = () => {
    sendMessageToBackground({ type: 'OPEN_DASHBOARD' }); // Will trigger auth sync once logged in
  };

  return { user, isLoading, error, logout, login, openDashboard };
}
