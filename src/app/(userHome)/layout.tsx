'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { isAdminRole } from '@/components/lib/auth';
import { useAuth } from '@/hooks/useAuth';
import LoadingPage from '@/components/shared/LoadingPAge';
import NotificationGate from '@/components/providers/NotificationGate';
import { NotificationProvider } from '@/contexts/NotificationContext';

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  const { admin, ready } = useAuth(true);
  const router = useRouter();

  useEffect(() => {
    if (ready && admin && isAdminRole(admin.role)) {
      router.replace('/dashboard');
    }
  }, [ready, admin, router]);

  if (!ready) {
    return <LoadingPage />;
  }

  return (
    <NotificationGate>
      {/* ✅ USER Provider wrap করুন */}
      <NotificationProvider actorType="USER">
        {children}
      </NotificationProvider>
    </NotificationGate>
  );
}