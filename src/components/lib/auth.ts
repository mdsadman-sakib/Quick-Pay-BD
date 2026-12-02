// components/lib/auth.ts
import { getRefreshToken } from './appLock';

const TOKEN_KEY = 'qp_admin_token';
const ADMIN_KEY = 'qp_admin_user';

export interface AdminUser {
  _id: string;
  fullName: string;
  phone: string;
  role:
    | 'SUPER_ADMIN'
    | 'MANAGER'
    | 'ACCOUNTANT'
    | 'SUPPORT_ADMIN'
    | 'TRANSACTION_MANAGER'
    | 'ADMIN'
    | 'USER';
  status: string;
}

// ---------- Token ----------
export const setToken = (t: string) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, t);
  localStorage.setItem('token', t);
};

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem(TOKEN_KEY) ||
    localStorage.getItem('token') ||
    localStorage.getItem('adminToken') ||
    null
  );
};

export const clearToken = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('token');
  localStorage.removeItem('adminToken');
  localStorage.removeItem(ADMIN_KEY);
  localStorage.removeItem('account');
};

// ---------- Admin ----------
export const setAdmin = (a: AdminUser | undefined | null) => {
  if (typeof window === 'undefined') return;
  if (!a) {
    localStorage.removeItem(ADMIN_KEY);
    localStorage.removeItem('account');
    return;
  }
  localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
  localStorage.setItem('account', JSON.stringify(a));
};

export const getAdmin = (): AdminUser | null => {
  if (typeof window === 'undefined') return null;
  const raw =
    localStorage.getItem(ADMIN_KEY) || localStorage.getItem('account');
  if (!raw || raw === 'undefined' || raw === 'null') return null;
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(ADMIN_KEY);
    localStorage.removeItem('account');
    return null;
  }
};

export const isAuthenticated = () => {
  const token = getToken();
  if (!token) return false;
  return !!getRefreshToken();
};

// ---------- Role helpers ----------
export const isAdminRole = (role?: string | null): boolean =>
  role === 'ADMIN' ||
  role === 'SUPER_ADMIN' ||
  role === 'MANAGER' ||
  role === 'ACCOUNTANT' ||
  role === 'SUPPORT_ADMIN' ||
  role === 'TRANSACTION_MANAGER';

export const getRole = (): string | null => {
  const a = getAdmin();
  return a?.role ?? null;
};

// ---------- Refresh access token ----------
export const refreshAccessToken = async (): Promise<string | null> => {
  if (typeof window === 'undefined') return null;
  const { setRefreshToken } = await import('./appLock');
  const rt = getRefreshToken();
  if (!rt) return null;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: rt }),
      },
    );
    if (!res.ok) return null;
    const json = await res.json();
    const newToken = json?.data?.accessToken;
    const newRefresh = json?.data?.refreshToken;
    if (newToken) setToken(newToken);
    if (newRefresh) setRefreshToken(newRefresh);
    return newToken ?? null;
  } catch {
    return null;
  }
};