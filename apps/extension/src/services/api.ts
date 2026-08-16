import axios from 'axios';

// Create an isolated axios instance for the extension
export const apiClient = axios.create({
  baseURL: 'http://localhost:4000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptor to dynamically inject the bearer token
apiClient.interceptors.request.use(async (config) => {
  const result = await chrome.storage.local.get('clickapi_access_token');
  const token = result.clickapi_access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Simple response interceptor for unified error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Optionally handle global 401s here
    return Promise.reject(error);
  }
);
