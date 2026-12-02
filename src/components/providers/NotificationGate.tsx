'use client';

import { usePathname } from 'next/navigation';
import { NotificationProvider } from '@/contexts/NotificationContext';
import NotificationToast from '@/components/NotificationToast';
import PwaSetup from './PwaSetup';


export default function NotificationGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isAuth =
    pathname?.startsWith('/auth') ||
    pathname === '/login' ||
    pathname === '/register';

  if (isAuth) {
    return <>{children}</>;
  }

  const isAdmin =
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/notifications') ||
    pathname === '/';

  return (
    <NotificationProvider actorType={isAdmin ? 'ADMIN' : 'USER'}>
      <PwaSetup />
      {children}
      <NotificationToast />
    </NotificationProvider>
  );
}