// components/lib/api.ts
import axios from 'axios';
import { getToken, setToken, clearToken, refreshAccessToken } from './auth';
import {
  clearRefreshToken,
  fullLogout,
  redirectToLogin,
} from './appLock';

/* ------------------------------------------------------------------ */
/* Logout state                                                        */
/* ------------------------------------------------------------------ */

let isLoggingOut = false;

export function startLogout() {
  isLoggingOut = true;
}

export function endLogout() {
  isLoggingOut = false;
}

// appLock.fullLogout() event dispatch করে — সেটাও ধরুন
if (typeof window !== 'undefined') {
  window.addEventListener('quickpay:logout-start', () => {
    isLoggingOut = true;
  });
  window.addEventListener('quickpay:logout', () => {
    isLoggingOut = false;
  });
}

/* ------------------------------------------------------------------ */
/* Admin token getter                                                  */
/* ------------------------------------------------------------------ */

export const getAdminToken = () => {
  if (typeof window === 'undefined') return null;
  if (isLoggingOut) return null;
  return localStorage.getItem('adminToken') || localStorage.getItem('token');
};

/* ------------------------------------------------------------------ */
/* Axios instance                                                      */
/* ------------------------------------------------------------------ */

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

/* ------------------------------------------------------------------ */
/* Request interceptor                                                 */
/* ------------------------------------------------------------------ */

api.interceptors.request.use((config) => {
  if (isLoggingOut) {
    return Promise.reject(new axios.Cancel('Logging out'));
  }
  const token = getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ------------------------------------------------------------------ */
/* Response interceptor (single-flight refresh + logout guard)         */
/* ------------------------------------------------------------------ */

let refreshing = false;
let queue: Array<(t: string | null) => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (isLoggingOut) return Promise.reject(err);
    if (axios.isCancel(err)) return Promise.reject(err);

    const original = err.config;
    if (!original) return Promise.reject(err);

    const isRefreshCall =
      typeof original?.url === 'string' &&
      original.url.includes('/auth/refresh');
    if (isRefreshCall) return Promise.reject(err);

    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (refreshing) {
        return new Promise((resolve, reject) => {
          queue.push((token) => {
            if (!token) {
              reject(err);
              return;
            }
            original.headers = original.headers || {};
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }

      refreshing = true;
      let newToken: string | null = null;
      try {
        newToken = await refreshAccessToken();
      } catch {
        newToken = null;
      }
      refreshing = false;

      const q = queue;
      queue = [];
      q.forEach((cb) => cb(newToken));

      if (newToken) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }

      // ✅ Refresh fail → full logout (event dispatch → isLoggingOut = true)
      try {
        fullLogout();
      } catch {
        /* ignore */
      }
      try {
        clearToken();
        clearRefreshToken();
      } catch {
        /* ignore */
      }

      if (typeof window !== 'undefined') {
        setTimeout(() => redirectToLogin(), 50);
      }

      return Promise.reject(err);
    }

    return Promise.reject(err);
  },
);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function getErrMsg(e: any): string {
  return (
    e?.response?.data?.message ||
    e?.response?.data?.error ||
    e?.message ||
    'Something went wrong'
  );
}