
'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  BellOff,
  CheckCheck,
  X,
  ChevronRight,
} from 'lucide-react';

import { useNotifications } from '@/contexts/NotificationContext';
import NotificationItem from './NotificationItem';
import { autoUnlockOnFirstInteraction } from '@/components/lib/notificationSound';

interface NotificationBellProps {
  bellClassName?: string;
  badgeClassName?: string;
  isAdmin?: boolean;
}

export default function NotificationBell({
  bellClassName,
  badgeClassName,
  isAdmin: forcedAdmin,
}: NotificationBellProps) {
  const pathname = usePathname();

  const { notifications, unreadCount, markAllRead } =
    useNotifications();

  const [open, setOpen] = useState(false);
  const [animate, setAnimate] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isAdmin =
    forcedAdmin !== undefined
      ? forcedAdmin
      : pathname?.startsWith('/dashboard') ||
        pathname?.startsWith('/admin') ||
        pathname?.startsWith('/notifications');

  const resolvedBellClass =
    bellClassName ?? (isAdmin ? 'text-gray-700' : 'text-white');

  const resolvedBadgeClass =
    badgeClassName ??
    (isAdmin
      ? 'bg-red-500 text-white border-white'
      : 'bg-yellow-400 text-black border-white');

  const buttonWrapperClass = isAdmin
    ? 'relative w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors'
    : 'relative w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform';

  const allLink = '/notifications';

  useEffect(() => {
    autoUnlockOnFirstInteraction();
  }, []);

  // Animate when unread notifications increase
  const prev = useRef(unreadCount);

  useEffect(() => {
    if (unreadCount > prev.current) {
      setAnimate(true);

      const timer = setTimeout(() => {
        setAnimate(false);
      }, 1000);

      prev.current = unreadCount;

      return () => clearTimeout(timer);
    }

    prev.current = unreadCount;
  }, [unreadCount]);

  // Close when clicking outside the button and panel
  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;

      const clickedButton = boxRef.current?.contains(target);
      const clickedPanel = panelRef.current?.contains(target);

      if (!clickedButton && !clickedPanel) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
    };
  }, [open]);

  // Close with Escape
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  // Lock background scroll while notification panel is open
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const recent = notifications.slice(0, 8);

  return (
    <>
      {/* Notification Bell */}
      <div className="relative" ref={boxRef}>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={`${buttonWrapperClass} ${
            animate ? 'animate-bounce' : ''
          }`}
          aria-label="Notifications"
          aria-expanded={open}
        >
          <Bell
            className={`h-4 w-4 ${resolvedBellClass}`}
            strokeWidth={2.4}
          />

          {unreadCount > 0 && (
            <span
              className={`absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 px-1 text-[10px] font-bold ${resolvedBadgeClass}`}
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Render panel directly inside document.body */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            {/* Background Overlay */}
            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[99998] cursor-default bg-black/45 backdrop-blur-[2px]"
            />

            {/* Notification Panel */}
            <section
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Notifications"
              className="
                fixed z-[99999]
                inset-0
                flex h-[100dvh] w-full
                flex-col
                overflow-hidden
                bg-white
                shadow-2xl

                sm:inset-auto
                sm:right-4
                sm:top-16
                sm:h-auto
                sm:max-h-[calc(100dvh-5rem)]
                sm:w-[390px]
                sm:rounded-2xl
                sm:border
                sm:border-slate-200
              "
            >
              {/* Header */}
              <div className="shrink-0 border-b border-slate-200 bg-white px-4 pb-4 pt-[max(16px,env(safe-area-inset-top))] sm:rounded-t-2xl sm:pt-4">

                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50">
                      <Bell className="h-5 w-5 text-blue-700" />
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Notifications
                      </h3>

                      <p className="mt-0.5 text-xs text-slate-500">
                        Your latest account updates
                      </p>
                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close notifications"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95"
                  >
                    <X className="h-4 w-4" />
                  </button>

                </div>

                {/* Unread Count */}
                <div className="mt-4 flex items-center justify-between gap-2">

                  <div className="flex min-w-0 items-center gap-2">

                    <span className="text-sm font-bold text-slate-900">
                      All notifications
                    </span>

                    {unreadCount > 0 && (
                      <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        {unreadCount} unread
                      </span>
                    )}

                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}

                </div>

              </div>

              {/* Scrollable Notification List */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50">

                {recent.length === 0 ? (
                  <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">

                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                      <BellOff className="h-9 w-9 text-slate-400" />
                    </div>

                    <h4 className="mt-4 text-base font-bold text-slate-800">
                      No notifications yet
                    </h4>

                    <p className="mt-1 max-w-[240px] text-sm leading-relaxed text-slate-500">
                      নতুন আপডেট বা লেনদেনের তথ্য এলে এখানে দেখতে পাবেন।
                    </p>

                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 bg-white">

                    {recent.map((notification) => (
                      <NotificationItem
                        key={notification._id}
                        n={notification}
                        onClose={() => setOpen(false)}
                        compact
                      />
                    ))}

                  </div>
                )}

              </div>

              {/* Fixed Footer */}
              <div className="shrink-0 border-t border-slate-200 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:rounded-b-2xl sm:pb-3">


                <p className="mt-2 text-center text-[10px] text-slate-400">
                  QUICKPAY BD • Notification Center
                </p>

              </div>

            </section>
          </>,
          document.body
        )}
    </>
  );
}
