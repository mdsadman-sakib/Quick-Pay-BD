// app/lock/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isPinTokenValid, getRefreshToken } from '@/components/lib/appLock';

export default function LockPage() {
  const router = useRouter();

  useEffect(() => {
    if (!getRefreshToken()) {
      router.replace('/login');
      return;
    }
    if (isPinTokenValid()) {
      const acc = JSON.parse(localStorage.getItem('account') || '{}');
      const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(acc?.role);
      router.replace(isAdmin ? '/dashboard' : '/home');
      return;
    }
    router.replace('/home');
  }, [router]);

  return null;
}