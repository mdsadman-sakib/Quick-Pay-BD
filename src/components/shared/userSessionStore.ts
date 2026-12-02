// lib/userSessionStore.ts
export interface StoredLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  capturedAt: string;
}

export interface StoredUserSession {
  account?: any;
  role?: string;
  location?: StoredLocation;
  flow: 'LOGIN' | 'REGISTER';
  savedAt: string;
}

const KEY = 'quickpay_user_session';

export function saveUserSession(data: {
  account?: any;
  role?: string;
  location?: { lat: number; lng: number; accuracy?: number };
  flow: 'LOGIN' | 'REGISTER';
}) {
  const payload: StoredUserSession = {
    account: data.account,
    role: data.role,
    location: data.location
      ? {
          lat: data.location.lat,
          lng: data.location.lng,
          accuracy: data.location.accuracy,
          capturedAt: new Date().toISOString(),
        }
      : undefined,
    flow: data.flow,
    savedAt: new Date().toISOString(),
  };

  try {
    sessionStorage.setItem(KEY, JSON.stringify(payload));
    // Optional: localStorage for persistence across tabs (comment out if you don't want)
    // localStorage.setItem(KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Failed to save user session', e);
  }

  return payload;
}

export function readUserSession(): StoredUserSession | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredUserSession;
  } catch {
    return null;
  }
}

export function clearUserSession() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}