'use client';

import { Wallet, Clock, Headphones, User } from 'lucide-react';
import { BKASH_PINK } from './constants';

interface Props {
  active?: 'home' | 'history' | 'support' | 'profile';
  onNavigate: (href: string) => void;
}

const NAV = [
  { id: 'home',    label: 'Home',    icon: Wallet,     href: '/home'        },
  { id: 'history', label: 'History', icon: Clock,      href: '/history' },
  { id: 'support', label: 'Support', icon: Headphones, href: '/support' },
  { id: 'profile', label: 'Profile', icon: User,       href: '/profile'        },
] as const;

export function SupportBottomNav({ active = 'support', onNavigate }: Props) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
        {NAV.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.href)}
              className="flex flex-col items-center gap-0.5 py-1.5 px-3 min-w-[60px]"
            >
              <item.icon
                className="w-5 h-5"
                style={{ color: isActive ? BKASH_PINK : '#94a3b8' }}
                strokeWidth={isActive ? 2.6 : 2.2}
              />
              <span
                className="text-[9.5px] font-bold"
                style={{ color: isActive ? BKASH_PINK : '#94a3b8' }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}