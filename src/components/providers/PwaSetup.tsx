'use client';

import { useEffect } from 'react';
import { autoUnlockOnFirstInteraction } from '@/components/lib/notificationSound';

export default function PwaSetup() {
  useEffect(() => {
    autoUnlockOnFirstInteraction();

    // Ask notification permission on first user interaction
    if ('Notification' in window && Notification.permission === 'default') {
      const ask = async () => {
        try {
          await Notification.requestPermission();
        } catch {}
        window.removeEventListener('click', ask);
        window.removeEventListener('touchstart', ask);
      };
      window.addEventListener('click', ask, { once: true });
      window.addEventListener('touchstart', ask, { once: true });
    }
  }, []);

  return null;
}