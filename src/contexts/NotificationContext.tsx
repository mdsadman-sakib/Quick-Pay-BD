'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { api } from '@/components/lib/api';
import { AppNotification, NotificationSettings } from '@/types/notification';
import { subscribeToPush } from '@/components/lib/push';
import {
  playNotificationSound,
  autoUnlockOnFirstInteraction,
  setSoundVolume,
} from '@/components/lib/notificationSound';

interface Ctx {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  settings: NotificationSettings;
  refresh: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  updateSettings: (s: Partial<NotificationSettings>) => void;
}

const NotificationContext = createContext<Ctx | null>(null);

const DEFAULT_SETTINGS: NotificationSettings = {
  soundEnabled: true,
  pushEnabled: true,
  transactionNotifications: true,
  accountNotifications: true,
  promotionalNotifications: true,
  volume: 0.8,
};

const STORAGE_KEY = 'qp_notification_settings';

export function NotificationProvider({
  children,
  actorType,
}: {
  children: ReactNode;
  actorType: 'USER' | 'ADMIN';
}) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] =
    useState<NotificationSettings>(DEFAULT_SETTINGS);

  const seenIds = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const soundEnabledRef = useRef(true);

  // ✅ Admin / User endpoint base
  const base = actorType === 'ADMIN' ? '/admin/notifications' : '/notifications';

  // ── Load settings ──
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        setSoundVolume(parsed.volume ?? 0.8);
        soundEnabledRef.current = parsed.soundEnabled ?? true;
      }
    } catch {}
    autoUnlockOnFirstInteraction();
  }, []);

  // ── Persist settings ──
  const updateSettings = useCallback(
    (partial: Partial<NotificationSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (typeof partial.volume === 'number')
          setSoundVolume(partial.volume);
        if (typeof partial.soundEnabled === 'boolean')
          soundEnabledRef.current = partial.soundEnabled;
        return next;
      });
    },
    [],
  );

  // ── Fetch notifications ──
  const refresh = useCallback(async () => {
    try {
      const [listRes, countRes] = await Promise.all([
        api.get(base),                       // ✅ admin/user-aware
        api.get(`${base}/unread-count`),     // ✅ admin/user-aware
      ]);

      const list: AppNotification[] =
        listRes.data?.data || listRes.data || [];
      const count: number =
        countRes.data?.data?.count ?? countRes.data?.count ?? 0;

      if (initializedRef.current) {
        const brandNew = list.filter(
          (n) => !n.read && !seenIds.current.has(n._id),
        );
        if (brandNew.length > 0) {
          const latest = brandNew[0];
          if (soundEnabledRef.current) {
            playNotificationSound(latest._id);
          }
          window.dispatchEvent(
            new CustomEvent('qp-notification', {
              detail: {
                title: latest.title,
                body: latest.body,
                data: { _id: latest._id, type: latest.type },
                __soundPlayed: true,
              },
            }),
          );
        }
      }

      setNotifications(list);
      setUnreadCount(count);
      list.forEach((n) => seenIds.current.add(n._id));
      initializedRef.current = true;
    } catch (e) {
      console.warn('[notif] refresh failed:', e);
    } finally {
      setLoading(false);
    }
  }, [base]);

  // ── Initial load + polling ──
  useEffect(() => {
    refresh();

    const startPolling = () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      pollingRef.current = setInterval(() => {
        if (document.visibilityState === 'visible') {
          refresh();
        }
      }, 5_000);
    };

    startPolling();
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [refresh]);

  // ── Foreground: SW message → toast + sound + badge ──
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handler = (event: MessageEvent) => {
      if (event.data?.type !== 'PUSH_NOTIFICATION') return;
      const payload = event.data;

      const id = payload?.data?._id || payload?.tag;
      if (id && seenIds.current.has(id)) return;
      if (id) seenIds.current.add(id);

      setUnreadCount((c) => c + 1);

      if (soundEnabledRef.current) {
        playNotificationSound(id);
      }

      window.dispatchEvent(
        new CustomEvent('qp-notification', {
          detail: { ...payload, __soundPlayed: true },
        }),
      );

      setTimeout(() => refresh(), 800);
    };

    navigator.serviceWorker.addEventListener('message', handler);
    return () =>
      navigator.serviceWorker.removeEventListener('message', handler);
  }, [refresh]);

  // ── Subscribe to push ──
  useEffect(() => {
    if (settings.pushEnabled) {
      subscribeToPush(actorType).catch((e) =>
        console.warn('[push] subscribe failed:', e),
      );
    }
  }, [actorType, settings.pushEnabled]);

  // ── Actions ──
  const markRead = useCallback(
    async (id: string) => {
      await api.put(`${base}/${id}/read`);   // ✅ admin/user-aware
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    },
    [base],
  );

  const markAllRead = useCallback(async () => {
    await api.put(`${base}/read-all`);        // ✅ admin/user-aware
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, [base]);

  const remove = useCallback(
    async (id: string) => {
      await api.delete(`${base}/${id}`);      // ✅ admin/user-aware
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      setUnreadCount((c) => Math.max(0, c - 1));
    },
    [base],
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        settings,
        refresh,
        markRead,
        markAllRead,
        remove,
        updateSettings,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      'useNotifications must be used inside NotificationProvider',
    );
  return ctx;
}