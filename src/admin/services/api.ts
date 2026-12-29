import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { queryClient } from '../../lib/queryClient';
import { canAccessAdminPanel } from './authPermissions';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAuthSession,
  type AuthSession,
} from './tokenStorage';

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
    _sentAccessToken?: string;
  }
}

const REFRESH_LOCK_NAME = 'auto-admin-token-refresh';
const AUTH_REFRESH_TIMEOUT_MS = 10_000;
const SKIP_REFRESH_AUTH_PATH_RE = /(?:^|\/)auth\/(?:login|refresh|logout|logout-all)(?:$|[?#])/;

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Separate Axios instance without interceptors so auth calls never recurse.
export const rawAuthApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

let inFlightRefreshPromise: Promise<string> | null = null;
let isForceLoggingOut = false;

export function resetForceLogoutState(): void {
  isForceLoggingOut = false;
}

function setAuthorizationHeader(
  config: InternalAxiosRequestConfig,
  token: string,
): void {
  const value = `Bearer ${token}`;
  if (config.headers instanceof AxiosHeaders) {
    config.headers.set('Authorization', value);
    return;
  }
  if (config.headers && typeof config.headers === 'object') {
    const headersRecord = config.headers as Record<string, unknown>;
    headersRecord.Authorization = value;
    return;
  }
  config.headers = new AxiosHeaders({ Authorization: value });
}

function shouldSkipRefresh(url?: string): boolean {
  if (!url) return false;
  return SKIP_REFRESH_AUTH_PATH_RE.test(url);
}

function triggerForceLogout(): void {
  if (isForceLoggingOut) return;
  isForceLoggingOut = true;

  clearAuthSession();
  queryClient.clear();

  if (
    typeof window !== 'undefined' &&
    window.location.pathname !== '/admin/login'
  ) {
    window.location.replace('/admin/login');
  }
}

async function runWithCrossTabLock<T>(fn: () => Promise<T>): Promise<T> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.locks &&
    typeof navigator.locks.request === 'function'
  ) {
    return navigator.locks.request(REFRESH_LOCK_NAME, fn);
  }
  return fn();
}

export function refreshAccessTokenSingleFlight(
  failedAccessToken?: string,
): Promise<string> {
  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  const refreshTask = runWithCrossTabLock(async () => {
    // Anti reuse-detection lintas-tab: jika tab lain sudah merotasi token, pakai token baru.
    const currentAccessToken = getAccessToken();
    if (
      currentAccessToken &&
      failedAccessToken &&
      currentAccessToken !== failedAccessToken
    ) {
      return currentAccessToken;
    }

    const currentRefreshToken = getRefreshToken();
    if (!currentRefreshToken) {
      throw new Error('Refresh token tidak tersedia.');
    }

    const { data } = await rawAuthApi.post<AuthSession>(
      '/auth/refresh',
      { refreshToken: currentRefreshToken },
      { timeout: AUTH_REFRESH_TIMEOUT_MS },
    );

    if (!data?.accessToken || !data?.refreshToken || !data?.user) {
      throw new Error('Respons refresh token tidak valid.');
    }

    if (
      data.user.isActive === false ||
      !canAccessAdminPanel(data.user, false)
    ) {
      clearAuthSession();
      throw new Error('Hak akses panel admin telah dicabut.');
    }

    setAuthSession(data);
    resetForceLogoutState();
    queryClient.setQueryData(['auth', 'me'], data.user);
    return data.accessToken;
  }).finally(() => {
    inFlightRefreshPromise = null;
  });

  inFlightRefreshPromise = refreshTask;
  return refreshTask;
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    setAuthorizationHeader(config, token);
    config._sentAccessToken = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    if (!originalRequest || shouldSkipRefresh(originalRequest.url)) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      triggerForceLogout();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken = await refreshAccessTokenSingleFlight(
        originalRequest._sentAccessToken,
      );
      setAuthorizationHeader(originalRequest, newAccessToken);
      originalRequest._sentAccessToken = newAccessToken;
      return await api(originalRequest);
    } catch (refreshError) {
      triggerForceLogout();
      return Promise.reject(refreshError);
    }
  },
);
