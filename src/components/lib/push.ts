import { api } from '@/components/lib/api';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function arrayBufferToBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// ─────────────────────────────────────────────────────────────
// Service Worker Registration
// ─────────────────────────────────────────────────────────────
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined') return null;
  if (!('serviceWorker' in navigator)) return null;

  try {
    const reg = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });
    // ✅ SW active হওয়া পর্যন্ত wait
    await navigator.serviceWorker.ready;
    return reg;
  } catch (e) {
    console.error('[push] SW registration failed:', e);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Check current subscription (UI state-এর জন্য)
// ─────────────────────────────────────────────────────────────
export async function getExistingSubscription(): Promise<PushSubscription | null> {
  if (typeof window === 'undefined') return null;
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Subscribe
// ─────────────────────────────────────────────────────────────
export async function subscribeToPush(
  role: 'ADMIN' | 'USER' = 'USER',
): Promise<
  | { ok: true; subscription: PushSubscription }
  | { ok: false; reason: string }
> {
  if (typeof window === 'undefined') return { ok: false, reason: 'SSR' };

  // ✅ Browser support
  if (!('Notification' in window)) {
    return { ok: false, reason: 'Notification not supported' };
  }
  if (!('PushManager' in window)) {
    return { ok: false, reason: 'PushManager not supported' };
  }

  // ✅ Permission
  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') {
    return { ok: false, reason: 'Permission denied' };
  }

  // ✅ Service Worker
  const reg = await registerServiceWorker();
  if (!reg) return { ok: false, reason: 'SW registration failed' };

  // ✅ VAPID key (fallback shapes)
  let publicKey: string | undefined;
  try {
    const res = await api.get('/push/vapid-public-key');
    publicKey = res.data?.data?.publicKey || res.data?.publicKey;
  } catch (e: any) {
    console.error('[push] VAPID fetch failed:', e?.message);
    return { ok: false, reason: 'VAPID key fetch failed' };
  }
  if (!publicKey) return { ok: false, reason: 'No VAPID key' };

  // ✅ Subscribe (already থাকলে reuse)
  const existing = await reg.pushManager.getSubscription();
  let subscription = existing;

  if (!subscription) {
    try {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as any,
      });
    } catch (e: any) {
      console.error('[push] subscribe error:', e?.message);
      return { ok: false, reason: e?.message || 'Subscribe failed' };
    }
  }

  // ✅ Save to backend (role-specific)
  const url = role === 'ADMIN' ? '/push/subscribe' : '/push/user/subscribe';

  try {
    await api.post(url, {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: arrayBufferToBase64(subscription.getKey('p256dh')),
        auth: arrayBufferToBase64(subscription.getKey('auth')),
      },
    });
  } catch (e: any) {
    console.error('[push] save-to-backend failed:', e?.message);
    return { ok: false, reason: 'Backend save failed' };
  }

  console.log(
    `[push] Subscribed as ${role}:`,
    subscription.endpoint.slice(0, 60),
  );
  return { ok: true, subscription };
}

// ─────────────────────────────────────────────────────────────
// Unsubscribe
// ─────────────────────────────────────────────────────────────
export async function unsubscribeFromPush(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!('serviceWorker' in navigator)) return false;

  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return false;

    const subscription = await reg.pushManager.getSubscription();
    if (!subscription) return true;

    // ✅ আগে local unsubscribe, তারপর backend-এ inform
    // (backend fail হলেও local subscription clear থাকবে)
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();

    try {
      await api.post('/push/unsubscribe', { endpoint });
    } catch (e: any) {
      console.warn('[push] backend unsubscribe failed:', e?.message);
    }

    return true;
  } catch (e: any) {
    console.error('[push] unsubscribe failed:', e?.message);
    return false;
  }
}