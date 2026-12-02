'use client';
import { useCallback, useState } from 'react';

export type LocStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'off'
  | 'unavailable';

export interface Coords {
  lat: number;
  lng: number;
  accuracy: number;
}

export interface LocationState {
  status: LocStatus;
  coords?: Coords;
  error?: string;
}

const CACHE_KEY = 'geo_cache_v1';
const CACHE_TTL = 5 * 60 * 1000; // 5 min

function readCache(): Coords | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { coords, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) return null;
    return coords as Coords;
  } catch {
    return null;
  }
}

function writeCache(coords: Coords) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ coords, ts: Date.now() }));
  } catch {}
}

export function useLocation() {
  const [state, setState] = useState<LocationState>(() => {
    const cached = readCache();
    return cached ? { status: 'granted', coords: cached } : { status: 'idle' };
  });

  const request = useCallback((): Promise<Coords> => {
    // Cache hit
    const cached = readCache();
    if (cached) {
      setState({ status: 'granted', coords: cached });
      return Promise.resolve(cached);
    }

    // Support check
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const error = 'আপনার ব্রাউজার লোকেশন সাপোর্ট করে না।';
      setState({ status: 'unavailable', error });
      return Promise.reject(new Error(error));
    }

    setState({ status: 'requesting' });

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: Coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          };
          writeCache(coords);
          setState({ status: 'granted', coords });
          resolve(coords);
        },
        (err) => {
          let status: LocStatus = 'unavailable';
          let error = 'লোকেশন পাওয়া যায়নি।';

          if (err.code === err.PERMISSION_DENIED) {
            status = 'denied';
            error =
              'লোকেশন পারমিশন বন্ধ আছে। ব্রাউজারের অ্যাড্রেস বারের 🔒 আইকনে ক্লিক করে পারমিশন চালু করুন।';
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            status = 'off';
            error =
              'GPS / লোকেশন সার্ভিস বন্ধ আছে। ফোনের সেটিংস থেকে লোকেশন চালু করে আবার চেষ্টা করুন।';
          } else if (err.code === err.TIMEOUT) {
            error = 'লোকেশন রিকোয়েস্ট টাইমআউট হয়েছে। আবার চেষ্টা করুন।';
          }

          setState({ status, error });
          reject(new Error(error));
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
      );
    });
  }, []);

  const reset = useCallback(() => {
    try { sessionStorage.removeItem(CACHE_KEY); } catch {}
    setState({ status: 'idle' });
  }, []);

  return { ...state, request, reset };
}