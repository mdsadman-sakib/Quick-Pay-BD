// components/lib/useAuth.ts
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminUser, getAdmin, getToken } from '@/components/lib/auth';

export function useAuth(requireAuth = true) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getToken();

    if (!token && requireAuth) {
      // ✅ FIX: current pathname dependency সরিয়ে দিলাম
      // router.replace('/login') কে loop মুক্ত করতে window check
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        router.replace('/login');
      }
      return;
    }

    setAdmin(getAdmin());
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requireAuth]); // ← pathname সরানো

  return { admin, ready };
}