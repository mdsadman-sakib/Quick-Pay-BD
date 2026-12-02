'use client';
import { Headphones, History, Home, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BKASH_PINK } from './constants';

export function BottomNav({ onProfileClick }: { onProfileClick: () => void }) {
  const router = useRouter();

  const items = [
    { id: 'home', label: 'Home', icon: Home, href: '/usershome' },
    { id: 'history', label: 'History', icon: History, href: '/history' },
    { id: 'support', label: 'Support', icon: Headphones, href: '/support' },
    { id: 'profile', label: 'Profile', icon: User, href: '#' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
        {items.map((item) => (
          <button key={item.id} onClick={() => {
            if (item.id === 'profile') onProfileClick();
            else router.push(item.href);
          }} className="flex flex-col items-center gap-0.5 py-1.5 px-3 min-w-[60px]">
            <item.icon className="w-5 h-5" style={{ color: item.id === 'home' ? BKASH_PINK : '#94a3b8' }} strokeWidth={item.id === 'home' ? 2.6 : 2.2} />
            <span className="text-[9.5px] font-bold" style={{ color: item.id === 'home' ? BKASH_PINK : '#94a3b8' }}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}