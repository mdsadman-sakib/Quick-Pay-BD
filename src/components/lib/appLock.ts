// components/lib/appLock.ts

const PIN_KEY = 'qp_app_pin';
const REFRESH_KEY = 'qp_refresh_token';
const PIN_TOKEN_KEY = 'qp_pin_token';
const PIN_EXP_KEY = 'qp_pin_exp';
const JUST_SETUP_KEY = 'qp_just_setup';
const WELCOME_KEY = 'qp_show_welcome';
const RATE_MODAL_PENDING_KEY = 'qp_rate_modal_pending';

const APP_PREFIX = 'qp_';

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
  PIN_KEY,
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
  } catch {
    /* fall through */
  }
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function safeGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    /* fall through */
  }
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
  } catch {
    /* ignore */
  }
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* PIN hashing & validation                                            */
/* ------------------------------------------------------------------ */

async function hashPin(pin: string): Promise<string> {
  const msg = new TextEncoder().encode(`qp:${pin}:v1`);
  const buf = await crypto.subtle.digest('SHA-256', msg);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function validateStrongPin(pin: string): {
  isValid: boolean;
  message?: string;
} {
  if (!/^\d{4}$/.test(pin)) {
    return { isValid: false, message: 'পিন অবশ্যই ৪ সংখ্যার হতে হবে।' };
  }
  if (/^(\d)\1{3}$/.test(pin)) {
    return {
      isValid: false,
      message: 'একই সংখ্যা ৪ বার ব্যবহার করা যাবে না।',
    };
  }

  const digits = pin.split('').map(Number);
  let isAscending = true;
  let isDescending = true;
  for (let i = 0; i < digits.length - 1; i++) {
    if (digits[i + 1] !== digits[i] + 1) isAscending = false;
    if (digits[i + 1] !== digits[i] - 1) isDescending = false;
  }
  if (isAscending || isDescending) {
    return {
      isValid: false,
      message: 'সিরিয়াল সংখ্যা (যেমন 1234) ব্যবহার করা যাবে না।',
    };
  }
  if (digits[0] === digits[2] && digits[1] === digits[3]) {
    return {
      isValid: false,
      message: 'প্যাটার্নযুক্ত সংখ্যা (যেমন 1212) ব্যবহার করা যাবে না।',
    };
  }
  const year = parseInt(pin, 10);
  if (year >= 1900 && year <= 2030) {
    return {
      isValid: false,
      message: 'জন্মসাল বা সহজে অনুমানযোগ্য সংখ্যা ব্যবহার করা যাবে না।',
    };
  }
  return { isValid: true };
}

/* ------------------------------------------------------------------ */
/* App PIN                                                             */
/* ------------------------------------------------------------------ */

export async function setAppPin(pin: string): Promise<void> {
  if (typeof window === 'undefined') return;
  safeSet(PIN_KEY, await hashPin(pin));
}

export function hasAppPin(): boolean {
  if (typeof window === 'undefined') return false;
  return !!safeGet(PIN_KEY);
}

export async function verifyAppPin(pin: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const stored = safeGet(PIN_KEY);
  if (!stored) return false;
  return stored === (await hashPin(pin));
}

export function clearAppPin(): void {
  safeRemove(PIN_KEY);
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
  } catch {
    /* ignore */
  }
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
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* Rate modal                                                          */
/* ------------------------------------------------------------------ */

export function markRateModalPending(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(RATE_MODAL_PENDING_KEY, '1');
  } catch {
    /* ignore */
  }
  try {
    window.dispatchEvent(new Event('quickpay:pin-unlocked'));
  } catch {
    /* ignore */
  }
}

export function consumeRateModalPending(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(RATE_MODAL_PENDING_KEY) === '1') {
      sessionStorage.removeItem(RATE_MODAL_PENDING_KEY);
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Just-setup flag                                                     */
/* ------------------------------------------------------------------ */

export function markJustSetup(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(JUST_SETUP_KEY, '1');
  } catch {
    /* ignore */
  }
}

export function consumeJustSetup(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(JUST_SETUP_KEY)) {
      sessionStorage.removeItem(JUST_SETUP_KEY);
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Welcome flag                                                        */
/* ------------------------------------------------------------------ */

export function markWelcomeShown(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(WELCOME_KEY, '1');
  } catch {
    /* ignore */
  }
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
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* Logout                                                              */
/* ------------------------------------------------------------------ */

/**
 * Logout that:
 *  - notifies the api layer via an event (no circular import, ESM-safe)
 *  - removes only auth/session keys, keeps unrelated app data
 *  - never clears the whole localStorage / sessionStorage
 */
export function fullLogout(): void {
  if (typeof window === 'undefined') return;

  // 1) tell api interceptor to stop retrying while we tear down
  try {
    window.dispatchEvent(new Event('quickpay:logout-start'));
  } catch {
    /* ignore */
  }

  // 2) remove known auth keys
  AUTH_KEYS.forEach(safeRemove);

  // 3) remove known session keys
  SESSION_KEYS.forEach((k) => {
    try {
      sessionStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  });

  // 4) sweep any remaining qp_-prefixed key (defensive, no data loss for others)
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
        } catch {
          /* ignore */
        }
      });
    };
    sweep(localStorage);
    sweep(sessionStorage);
  } catch {
    /* ignore */
  }

  // 5) notify listeners (rate modal, UI, etc.)
  try {
    window.dispatchEvent(new Event('quickpay:logout'));
  } catch {
    /* ignore */
  }
}

/**
 * Fallback hard redirect used by non-React code (api interceptor, etc.).
 * React components should prefer `router.replace('/login')`.
 */
export function redirectToLogin(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.location.pathname !== '/login') {
      window.location.replace('/login');
    }
  } catch {
    /* ignore */
  }
}