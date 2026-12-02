import axios from 'axios';

export function normalizeApiBaseUrl(rawValue) {
  const trimmed = (rawValue || '').trim();
  if (!trimmed || trimmed === '/') {
    return '/api';
  }

  const withoutTrailing = trimmed.replace(/\/+$/, '');
  if (withoutTrailing.startsWith('/')) {
    return withoutTrailing.endsWith('/api')
      ? withoutTrailing
      : `${withoutTrailing}/api`;
  }

  try {
    const parsed = new URL(withoutTrailing);
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    const finalPath = cleanPath.endsWith('/api')
      ? cleanPath
      : `${cleanPath}/api`;
    return `${parsed.origin}${finalPath}`;
  } catch {
    return withoutTrailing.endsWith('/api')
      ? withoutTrailing
      : `${withoutTrailing}/api`;
  }
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let inMemoryCsrfToken = '';
let inFlightRefresh = null;
let onSessionExpiredCallback = null;

export function registerSessionExpiredHandler(handler) {
  onSessionExpiredCallback = handler;
}

export async function ensureCsrfToken() {
  if (inMemoryCsrfToken) return inMemoryCsrfToken;
  const response = await apiClient.get('/auth/csrf/');
  inMemoryCsrfToken = response.data?.csrfToken || '';
  return inMemoryCsrfToken;
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toUpperCase();
  const isSafe = ['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method);

  if (!isSafe && !config.url?.includes('/auth/csrf/')) {
    const token = inMemoryCsrfToken || (await ensureCsrfToken());
    if (token) {
      config.headers = config.headers || {};
      config.headers['X-CSRFToken'] = token;
    }
  }
  return config;
});

const AUTH_NO_RETRY_PATHS = [
  '/auth/login/',
  '/auth/register/',
  '/auth/refresh/',
  '/auth/logout/',
  '/auth/password-reset/',
  '/auth/password-reset/confirm/',
];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const shouldSkipRefresh = AUTH_NO_RETRY_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh
    ) {
      originalRequest._retry = true;

      try {
        if (!inFlightRefresh) {
          inFlightRefresh = apiClient.post('/auth/refresh/').finally(() => {
            inFlightRefresh = null;
          });
        }
        await inFlightRefresh;
        return apiClient(originalRequest);
      } catch (refreshError) {
        if (onSessionExpiredCallback) {
          onSessionExpiredCallback();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export async function checkApiHealth() {
  const response = await apiClient.get('/health/');
  return response.data;
}

export async function registerAccount(payload) {
  await ensureCsrfToken();
  const response = await apiClient.post('/auth/register/', payload);
  inMemoryCsrfToken = '';
  return response.data;
}

export async function loginAccount(payload) {
  await ensureCsrfToken();
  const response = await apiClient.post('/auth/login/', payload);
  inMemoryCsrfToken = '';
  return response.data;
}

export async function logoutAccount() {
  await ensureCsrfToken();
  const response = await apiClient.post('/auth/logout/');
  inMemoryCsrfToken = '';
  return response.data;
}

export async function fetchCurrentAccount() {
  const response = await apiClient.get('/auth/me/');
  return response.data;
}

export async function updateCurrentAccount(payload) {
  await ensureCsrfToken();
  const response = await apiClient.patch('/auth/me/', payload);
  return response.data;
}

export async function requestPasswordReset(email) {
  await ensureCsrfToken();
  const response = await apiClient.post('/auth/password-reset/', { email });
  return response.data;
}

export async function confirmPasswordReset(payload) {
  await ensureCsrfToken();
  const response = await apiClient.post('/auth/password-reset/confirm/', payload);
  return response.data;
}

export function extractApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data === 'string') return data;

  const fieldEntries = Object.entries(data);
  if (fieldEntries.length > 0) {
    const [, firstVal] = fieldEntries[0];
    if (Array.isArray(firstVal) && firstVal.length > 0) {
      return String(firstVal[0]);
    }
    if (typeof firstVal === 'string') {
      return firstVal;
    }
  }
  return fallback;
}

export { API_BASE_URL };
