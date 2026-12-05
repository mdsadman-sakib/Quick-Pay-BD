'use client';

import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import LoadingPage from '@/components/shared/LoadingPAge';
import { NotificationProvider } from '@/contexts/NotificationContext';
import NotificationToast from '@/components/NotificationToast';
import NotificationGate from '@/components/providers/NotificationGate';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { ready } = useAuth(true);

  if (!ready) {
    return <LoadingPage />;
  }

  return (
    <NotificationGate>
      {/* ✅ ADMIN Provider wrap করুন */}
      <NotificationProvider actorType="ADMIN">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <Header />
            <main className="flex-1 p-4 lg:p-6 bg-background">{children}</main>
          </div>
        </div>

        {/* ✅ Toast overlay */}
        <NotificationToast />
      </NotificationProvider>
    </NotificationGate>
  );
}