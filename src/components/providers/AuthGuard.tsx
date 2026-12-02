'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getToken } from '@/components/lib/auth';
import { getRefreshToken } from '@/components/lib/appLock';
import { Loader2 } from 'lucide-react';

const PUBLIC_ROUTES = ['/login', '/register'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  const isPublic = PUBLIC_ROUTES.some((p) => pathname?.startsWith(p));

  useEffect(() => {
    const token = getToken();
    const refresh = getRefreshToken();
    const isLoggedIn = !!token && !!refresh;

    if (isPublic && isLoggedIn) {
      const account = JSON.parse(localStorage.getItem('account') || '{}');
      const role = account.role;
      const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'MANAGER', 'ACCOUNTANT', 'SUPPORT_ADMIN', 'TRANSACTION_MANAGER'].includes(role);
      router.replace(isAdmin ? '/dashboard' : '/home');
      return;
    }

    if (isPublic && !isLoggedIn) {
      setChecking(false);
      return;
    }

    if (!isPublic && !isLoggedIn) {
      router.replace('/login');
      return;
    }

    setChecking(false);
  }, [pathname, isPublic, router]);

  // ✅ ব্যাক বাটন ব্লক (লগইন না করা অবস্থায়)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = getToken();
    const refresh = getRefreshToken();
    const isLoggedIn = !!token && !!refresh;

    if (!isLoggedIn && !isPublic) {
      window.history.pushState(null, '', window.location.href);
      const handlePopState = () => {
        window.history.pushState(null, '', '/login');
        router.replace('/login');
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [isPublic, router]);

  if (checking) {
    return (
      <div className="min-h-[100dvh] bg-white flex flex-col items-center justify-center px-6">
        <Loader2 className="w-10 h-10 animate-spin text-slate-900 mb-4" />
        <p className="text-[14px] text-slate-500 font-medium">Checking your session...</p>
      </div>
    );
  }

  return <>{children}</>;
}