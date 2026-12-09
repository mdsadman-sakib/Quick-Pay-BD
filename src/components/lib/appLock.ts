// components/lib/appLock.ts

const REFRESH_KEY = 'qp_refresh_token';
const PIN_TOKEN_KEY = 'qp_pin_token';
const PIN_EXP_KEY = 'qp_pin_exp';
const JUST_SETUP_KEY = 'qp_just_setup';
const WELCOME_KEY = 'qp_show_welcome';
const RATE_MODAL_PENDING_KEY = 'qp_rate_modal_pending';

const APP_PREFIX = 'qp_';

// ⚠️ PIN_KEY আর নেই — PIN backend এ
const AUTH_KEYS = [
  'qp_access_token',
  'accessToken',
  'token',
  'qp_admin_token',
  'qp_admin_user',
  'adminToken',
  'account',
  'refreshToken',
  REFRESH_KEY,
];

const SESSION_KEYS = [
  PIN_TOKEN_KEY,
  PIN_EXP_KEY,
  JUST_SETUP_KEY,
  WELCOME_KEY,
  RATE_MODAL_PENDING_KEY,
  'splash_seen',
  'token',
  'accessToken',
];

/* ------------------------------------------------------------------ */
/* Storage helpers                                                     */
/* ------------------------------------------------------------------ */

function safeSet(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, value);
    if (localStorage.getItem(key) === value) return;
  } catch {}
  try {
    sessionStorage.setItem(key, value);
  } catch {}
}

function safeGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem(key);
    if (v !== null) return v;
  } catch {}
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeRemove(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch {}
  try {
    sessionStorage.removeItem(key);
  } catch {}
}

/* ------------------------------------------------------------------ */
/* ✅ Backend PIN verify — role-aware                                  */
/* ------------------------------------------------------------------ */

/**
 * Backend এ PIN verify করে।
 * - ADMIN / SUPER_ADMIN / MANAGER → `/auth/admin/verify-pin`
 * - USER → `/auth/user/verify-pin`
 */
export async function verifyPinOnServer(pin: string): Promise<{
  ok: boolean;
  attemptsLeft?: number;
  message?: string;
  locked?: boolean;
  pinToken?: string;
  expiresAt?: number;
}> {
  try {
    const accessToken =
      localStorage.getItem('token') ||
      localStorage.getItem('qp_access_token') ||
      localStorage.getItem('accessToken');

    if (!accessToken) {
      return { ok: false, message: 'No session' };
    }

    // ✅ Role অনুযায়ী endpoint ঠিক করি
    let role = 'USER';
    try {
      const account = JSON.parse(localStorage.getItem('account') || '{}');
      role = account?.role || 'USER';
    } catch {}

    const isAdmin =
      role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'MANAGER';

    const endpoint = isAdmin
      ? '/auth/admin/verify-pin'
      : '/auth/user/verify-pin';

    const base =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

    const res = await fetch(`${base}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ pin }),
    });

    const json = await res.json().catch(() => ({} as any));

    if (res.status === 423) {
      return {
        ok: false,
        locked: true,
        message: json?.message || 'পিন সাময়িকভাবে লক করা আছে।',
      };
    }

    if (!res.ok || !json?.success) {
      return {
        ok: false,
        message: json?.message || 'পিন ভুল হয়েছে',
        attemptsLeft: json?.attemptsLeft,
      };
    }

    return {
      ok: true,
      pinToken: json?.data?.pinToken,
      expiresAt: json?.data?.expiresAt,
    };
  } catch {
    return { ok: false, message: 'Network error' };
  }
}

/* ------------------------------------------------------------------ */
/* Refresh token                                                       */
/* ------------------------------------------------------------------ */

export function setRefreshToken(t: string): void {
  safeSet(REFRESH_KEY, t);
}

export function getRefreshToken(): string | null {
  return safeGet(REFRESH_KEY);
}

export function clearRefreshToken(): void {
  safeRemove(REFRESH_KEY);
}

/* ------------------------------------------------------------------ */
/* PIN unlock session                                                  */
/* ------------------------------------------------------------------ */

export function setPinToken(token: string, expiresAt: number): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(PIN_TOKEN_KEY, token);
    sessionStorage.setItem(PIN_EXP_KEY, String(expiresAt));
  } catch {}
}

export function getPinToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(PIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getPinExpiresAt(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return Number(sessionStorage.getItem(PIN_EXP_KEY) || 0);
  } catch {
    return 0;
  }
}

export function isPinTokenValid(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const token = sessionStorage.getItem(PIN_TOKEN_KEY);
    const exp = Number(sessionStorage.getItem(PIN_EXP_KEY) || 0);
    return !!token && exp > Date.now();
  } catch {
    return false;
  }
}

export function clearPinToken(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(PIN_TOKEN_KEY);
    sessionStorage.removeItem(PIN_EXP_KEY);
  } catch {}
}

/* ------------------------------------------------------------------ */
/* Rate modal                                                          */
/* ------------------------------------------------------------------ */

export function markRateModalPending(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(RATE_MODAL_PENDING_KEY, '1');
  } catch {}
  try {
    window.dispatchEvent(new Event('quickpay:pin-unlocked'));
  } catch {}
}

export function consumeRateModalPending(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(RATE_MODAL_PENDING_KEY) === '1') {
      sessionStorage.removeItem(RATE_MODAL_PENDING_KEY);
      return true;
    }
  } catch {}
  return false;
}

/* ------------------------------------------------------------------ */
/* Just-setup flag                                                     */
/* ------------------------------------------------------------------ */

export function markJustSetup(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(JUST_SETUP_KEY, '1');
  } catch {}
}

export function consumeJustSetup(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(JUST_SETUP_KEY)) {
      sessionStorage.removeItem(JUST_SETUP_KEY);
      return true;
    }
  } catch {}
  return false;
}

/* ------------------------------------------------------------------ */
/* Welcome flag                                                        */
/* ------------------------------------------------------------------ */

export function markWelcomeShown(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(WELCOME_KEY, '1');
  } catch {}
}

export function shouldShowWelcome(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(WELCOME_KEY) !== '1';
  } catch {
    return false;
  }
}

export function clearWelcomeFlag(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(WELCOME_KEY);
  } catch {}
}

/* ------------------------------------------------------------------ */
/* Logout                                                              */
/* ------------------------------------------------------------------ */

export function fullLogout(): void {
  if (typeof window === 'undefined') return;

  try {
    window.dispatchEvent(new Event('quickpay:logout-start'));
  } catch {}

  AUTH_KEYS.forEach(safeRemove);
  SESSION_KEYS.forEach((k) => {
    try {
      sessionStorage.removeItem(k);
    } catch {}
  });

  try {
    const sweep = (store: Storage) => {
      const toRemove: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.startsWith(APP_PREFIX)) toRemove.push(k);
      }
      toRemove.forEach((k) => {
        try {
          store.removeItem(k);
        } catch {}
      });
    };
    sweep(localStorage);
    sweep(sessionStorage);
  } catch {}

  try {
    window.dispatchEvent(new Event('quickpay:logout'));
  } catch {}
}

export function redirectToLogin(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.location.pathname !== '/login') {
      window.location.replace('/login');
    }
  } catch {}
}