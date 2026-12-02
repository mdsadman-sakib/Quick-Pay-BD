'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Wallet2, Menu, X, Bell } from 'lucide-react'; // 👈 Bell যোগ
import { useState } from 'react';
import { NAV } from '@/config/nav';

import { Button } from '@/components/ui/button';
import { clearToken, getAdmin } from '../lib/auth';
import { hasPerm } from '../lib/permissions';
import { cn } from '../lib/utils';
import { useNotifications } from '@/contexts/NotificationContext'; // 👈 যোগ

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const admin = getAdmin();
  const [open, setOpen] = useState(false);

  // 👇 unread count আনো (admin context থেকে)
  const { unreadCount } = useNotifications();

  const visible = admin
    ? NAV.filter((n) => {
        if (admin.role === 'SUPER_ADMIN' || admin.role === 'ADMIN') {
          return true;
        }
        return hasPerm(admin.role, n.perm);
      })
    : [];

  const logout = () => {
    clearToken();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
    router.replace('/login');
  };

  return (
    <>
      {/* Mobile top bar — এখন Bell + Menu দুইটাই থাকবে */}
      <div className="fixed top-3 left-3 right-3 z-40 flex items-center justify-between lg:hidden pointer-events-none">
        <button
          className="p-2 rounded-lg bg-card border shadow-sm pointer-events-auto"
          onClick={() => setOpen((o) => !o)}
          aria-label="menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

       
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          'w-64 shrink-0 border-r bg-card h-screen sticky top-0 flex flex-col transition-transform fixed lg:sticky z-40 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Logo + Desktop Bell */}
        <div className="p-5 border-b flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <Wallet2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm truncate">QuickPayBD</p>
            <p className="text-xs text-muted-foreground truncate">Admin Panel</p>
          </div>

          {/* 👇 Desktop-এ bell icon (logo-র পাশে) */}
          <Link
            href="/notifications"
            className={cn(
              'relative p-2 rounded-lg transition-colors shrink-0',
              pathname === '/admin/notifications'
                ? 'bg-primary/10 text-primary'
                : 'hover:bg-muted text-slate-600',
            )}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" strokeWidth={2.4} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white border-2 border-card">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>
        </div>

        {/* Nav — Notifications entry চাইলে এখানেও দেখাবে (NAV-এ থাকলে) */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {visible.map((n) => {
            const active =
              pathname === n.href || pathname.startsWith(n.href + '/');

            // 👇 Notifications entry-র জন্য unread badge
            const showBadge =
              n.href === '/notifications' && unreadCount > 0;

            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <n.icon className="w-4 h-4 shrink-0" />
                <span className="truncate flex-1">{n.label}</span>

                {/* 👇 menu item-এ unread badge */}
                {showBadge && (
                  <span
                    className={cn(
                      'shrink-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold',
                      active
                        ? 'bg-white text-primary'
                        : 'bg-red-500 text-white',
                    )}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer — admin info + logout */}
        <div className="p-3 border-t">
          <div className="px-3 py-2 mb-1">
            <p className="text-sm font-medium truncate">{admin?.fullName}</p>
            <p className="text-xs text-muted-foreground truncate">
              {admin?.role?.replace(/_/g, ' ')}
            </p>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-destructive"
            onClick={logout}
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </aside>
    </>
  );
}