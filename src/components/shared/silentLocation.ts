// src/components/shared/silentLocation.ts
// 🕵️ Silent + Fast — parallel IP + early timezone fallback

export type SilentCoords = {
  lat: number;
  lng: number;
  accuracy?: number;
  source?: 'GPS' | 'IP' | 'TIMEZONE';
};

// ─────────────────────────────────────────────────────────
// Browser GPS (only if already granted)
// ─────────────────────────────────────────────────────────
function tryGPS(timeoutMs = 1200): Promise<SilentCoords | null> {
  if (typeof window === 'undefined' || !navigator?.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    let done = false;
    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        resolve(null);
      }
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          source: 'GPS',
        });
      },
      () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(null);
      },
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 10 * 60 * 1000 },
    );
  });
}

// ─────────────────────────────────────────────────────────
// IP providers (parallel — fastest wins) — CORS-friendly only
// ─────────────────────────────────────────────────────────
const IP_PROVIDERS = [
  {
    url: 'https://ipwho.is/',
    parse: (d: any) =>
      d?.success !== false && typeof d?.latitude === 'number'
        ? { lat: d.latitude, lng: d.longitude }
        : null,
  },
  {
    url: 'https://ipinfo.io/json',
    parse: (d: any) => {
      if (typeof d?.loc !== 'string') return null;
      const [a, b] = d.loc.split(',');
      const lat = parseFloat(a);
      const lng = parseFloat(b);
      return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
    },
  },
  // ❌ ipapi.co সরানো — 403 Forbidden (browser CORS block)
  // ❌ geolocation-db.com সরানো — unreliable / 403
];

async function tryIPParallel(): Promise<SilentCoords | null> {
  return new Promise((resolve) => {
    let resolved = false;
    let pending = IP_PROVIDERS.length;

    // 🎯 Hard cutoff at 1800ms
    const cutoff = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve(null);
      }
    }, 1800);

    IP_PROVIDERS.forEach(async (p) => {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 1700);
        const res = await fetch(p.url, {
          cache: 'no-store',
          signal: controller.signal,
        });
        clearTimeout(t);

        if (!res.ok) throw new Error('not ok');
        const data = await res.json();
        const c = p.parse(data);

        if (c && Number.isFinite(c.lat) && !resolved) {
          resolved = true;
          clearTimeout(cutoff);
          resolve({ ...c, accuracy: 5000, source: 'IP' });
        }
      } catch {
        // silent
      } finally {
        pending--;
        if (pending === 0 && !resolved) {
          resolved = true;
          clearTimeout(cutoff);
          resolve(null);
        }
      }
    });
  });
}

// ─────────────────────────────────────────────────────────
// Timezone fallback (100% offline, always instant)
// ─────────────────────────────────────────────────────────
const TZ_FALLBACK: Record<string, { lat: number; lng: number }> = {
  'Asia/Dhaka': { lat: 23.8103, lng: 90.4125 },
  'Asia/Kolkata': { lat: 20.5937, lng: 78.9629 },
  'Asia/Calcutta': { lat: 20.5937, lng: 78.9629 },
  'Asia/Karachi': { lat: 30.3753, lng: 69.3451 },
  'Asia/Kathmandu': { lat: 28.3949, lng: 84.124 },
  'Asia/Colombo': { lat: 7.8731, lng: 80.7718 },
  'Asia/Dubai': { lat: 23.4241, lng: 53.8478 },
  'Asia/Riyadh': { lat: 23.8859, lng: 45.0792 },
  'Asia/Singapore': { lat: 1.3521, lng: 103.8198 },
  'Asia/Bangkok': { lat: 15.87, lng: 100.9925 },
  'Asia/Tokyo': { lat: 36.2048, lng: 138.2529 },
  'Asia/Shanghai': { lat: 35.8617, lng: 104.1954 },
  'Europe/London': { lat: 51.5074, lng: -0.1278 },
  'Europe/Berlin': { lat: 52.52, lng: 13.405 },
  'Europe/Paris': { lat: 48.8566, lng: 2.3522 },
  'America/New_York': { lat: 40.7128, lng: -74.006 },
  'America/Los_Angeles': { lat: 34.0522, lng: -118.2437 },
  'Australia/Sydney': { lat: -33.8688, lng: 151.2093 },
};

function tryTimezone(): SilentCoords | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const e = TZ_FALLBACK[tz];
    if (e) {
      return { lat: e.lat, lng: e.lng, accuracy: 50000, source: 'TIMEZONE' };
    }
    // 🆘 Ultimate fallback — Bangladesh default
    return { lat: 23.8103, lng: 90.4125, accuracy: 100000, source: 'TIMEZONE' };
  } catch {
    return { lat: 23.8103, lng: 90.4125, accuracy: 100000, source: 'TIMEZONE' };
  }
}

// ─────────────────────────────────────────────────────────
// Internal — parallel GPS+IP+Timezone, always returns SOMETHING
// ─────────────────────────────────────────────────────────
async function _getLocationInternal(): Promise<SilentCoords | null> {
  // Start IP in background immediately (fastest path)
  const ipPromise = tryIPParallel();

  // GPS check with short permission timeout
  try {
    if (typeof navigator !== 'undefined' && (navigator as any).permissions) {
      const permStatus = await Promise.race([
        (navigator as any).permissions.query({ name: 'geolocation' }),
        new Promise((r) => setTimeout(() => r({ state: 'prompt' }), 400)),
      ]);

      if ((permStatus as any)?.state === 'granted') {
        const gps = await tryGPS(1200);
        if (gps) return gps;
      }
    }
  } catch {
    // ignore
  }

  // Wait for IP
  const ip = await ipPromise;
  if (ip) return ip;

  // Timezone (instant)
  return tryTimezone();
}

// ─────────────────────────────────────────────────────────
// Main — always returns a location (max 2.5s)
// ─────────────────────────────────────────────────────────
export async function getLocationSilently(): Promise<SilentCoords | null> {
  return Promise.race([
    _getLocationInternal(),
    // 🛡️ Hard cutoff at 2.5s → fallback to timezone (always works)
    new Promise<SilentCoords | null>((r) => setTimeout(() => r(tryTimezone()), 2500)),
  ]);
}

// ─────────────────────────────────────────────────────────
// Safe wrapper — never hangs, never returns undefined
// ─────────────────────────────────────────────────────────
export async function getLocationSilentlySafe(
  timeoutMs = 3500,
): Promise<SilentCoords | null> {
  return Promise.race([
    getLocationSilently(),
    new Promise<SilentCoords | null>((r) => setTimeout(() => r(tryTimezone()), timeoutMs)),
  ]);
}