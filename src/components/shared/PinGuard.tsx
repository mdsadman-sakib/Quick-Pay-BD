// components/shared/PinGuard.tsx
'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getToken } from '@/components/lib/auth';
import { hasAppPin, isPinTokenValid, getRefreshToken } from '@/components/lib/appLock';
import PinLock from './PinLock';

const PUBLIC = ['/login', '/register', '/setup-pin', '/forgot-password'];

export default function PinGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const isPublic = PUBLIC.some((p) => pathname.startsWith(p));

    // 1. Not logged in
    if (!getToken() && !getRefreshToken()) {
      if (!isPublic) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setOk(true);
      setReady(true);
      return;
    }

    // 2. Public route → allow
    if (isPublic) {
      setOk(true);
      setReady(true);
      return;
    }

    // 3. No PIN set → setup-pin
    if (!hasAppPin()) {
      router.replace(`/setup-pin?next=${encodeURIComponent(pathname)}`);
      return;
    }

    // 4. PIN set, session valid?
    if (isPinTokenValid()) {
      setOk(true);
      setReady(true);
      return;
    }

    // 5. Need PIN → lock screen (PinLock)
    setOk(false);
    setReady(true);
  }, [pathname, router]);

  if (!ready) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-white">
        <div className="text-sm text-slate-500 font-medium">Loading…</div>
      </div>
    );
  }

  if (!ok) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-slate-50">
        <PinLock onSuccess={() => setOk(true)} />
      </div>
    );
  }

  return <>{children}</>;
}