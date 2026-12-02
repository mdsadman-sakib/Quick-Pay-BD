'use client';

import { usePathname } from 'next/navigation';
import { MapPin } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useLocation } from '@/hooks/useLocation';
import NotificationBell from '@/components/NotificationBell';
import NotificationToast from '@/components/NotificationToast';

export function Header() {
  const pathname = usePathname();
  const loc = useLocation();

  const title =
    pathname.split('/').filter(Boolean)[0]?.replace(/-/g, ' ') ?? 'dashboard';

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-20 pl-16 lg:pl-6">
      <NotificationToast />

      <div>
        <h1 className="font-semibold text-lg capitalize">{title}</h1>
        <p className="text-xs text-muted-foreground">QuickPayBD management</p>
      </div>

      <div className="flex items-center gap-2">
        {loc.status === 'granted' && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded-full">
            <MapPin className="w-3.5 h-3.5" />
            <span>Location active</span>
          </div>
        )}

        <NotificationBell isAdmin />

        <ThemeToggle />
      </div>
    </header>
  );
}