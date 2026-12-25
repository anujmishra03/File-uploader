import axios from 'axios';

const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
export const API_BASE_URL = (
  configuredBase || 'https://file-uploader-3kkz.onrender.com'
)
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');

export const TOKEN_STORAGE_KEY = 'vaultly_token';
export const USER_STORAGE_KEY = 'vaultly_user';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: { Accept: 'application/json' },
});

let onUnauthorized = null;
let onRateLimited = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export function setRateLimitedHandler(handler) {
  onRateLimited = handler;
}

export function triggerUnauthorized() {
  onUnauthorized?.();
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    let message;
    if (typeof data?.message === 'string' && data.message) {
      message = data.message;
    } else if (!error.response) {
      message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. It may be waking up from sleep — please try again.'
          : 'Unable to reach the server. Check your connection and try again.';
    } else {
      message = 'Something went wrong. Please try again.';
    }

    const apiError = new Error(message);
    apiError.status = status || 0;
    apiError.code = data?.code || error.code || null;

    const retryAfterHeader = error.response?.headers?.['retry-after'];
    if (status === 429) {
      const bodySeconds =
        typeof data?.retryAfter === 'number' && Number.isFinite(data.retryAfter)
          ? data.retryAfter
          : null;
      const headerSeconds =
        retryAfterHeader !== undefined
          ? Number.parseInt(retryAfterHeader, 10)
          : null;
      const parsed = bodySeconds && bodySeconds > 0
        ? bodySeconds
        : Number.isFinite(headerSeconds) && headerSeconds > 0
          ? headerSeconds
          : null;
      if (parsed) {
        apiError.retryAfter = parsed;
      }
    }

    // Only treat 401 on protected endpoints as an expired/invalid session.
    // A 401 from /api/auth/login simply means wrong credentials.
    const requestUrl = error.config?.url || '';
    const isAuthRequest = /(?:^|\/)api\/auth\//.test(requestUrl);
    if (status === 401 && !isAuthRequest) {
      onUnauthorized?.();
    }

    if (status === 429) {
      onRateLimited?.(message);
    }

    return Promise.reject(apiError);
  }
);
