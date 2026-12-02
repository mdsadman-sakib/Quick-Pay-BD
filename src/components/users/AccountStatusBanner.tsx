'use client';
import { LogOut } from 'lucide-react';

interface Props {
  status: 'BLOCKED' | 'SUSPENDED' | 'PENDING';
  reason?: string;
  onLogout: () => void;
}

export function AccountStatusBanner({ status, reason, onLogout }: Props) {
  const config = {
    BLOCKED: {
      title: 'Account Blocked',
      subtitle: reason || 'Your account has been blocked. Contact support.',
      icon: '🚫',
      gradient: 'from-rose-600 via-red-600 to-rose-700',
    },
    SUSPENDED: {
      title: 'Account Suspended',
      subtitle: reason || 'Your account has been temporarily suspended.',
      icon: '⏸️',
      gradient: 'from-amber-500 via-orange-500 to-red-500',
    },
    PENDING: {
      title: 'Account Under Review',
      subtitle: 'Your account is pending approval.',
      icon: '⏳',
      gradient: 'from-blue-500 via-indigo-500 to-purple-600',
    },
  }[status];

  return (
    <div
      className={`mx-3 mt-3 rounded-xl overflow-hidden shadow-lg border border-white/10 bg-gradient-to-r ${config.gradient}`}
    >
      <div className="px-4 py-3 flex items-start gap-2.5">
        <div className="w-9 h-9 rounded-lg bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center flex-shrink-0 text-lg">
          {config.icon}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-sm text-white leading-tight">
            {config.title}
          </h3>
          <p className="text-[11px] text-white/90 mt-0.5 leading-snug">
            {config.subtitle}
          </p>
          <p className="text-[10px] text-white/70 mt-1 leading-snug">
            ⚠️ সার্ভিসগুলো বন্ধ — কোনো লেনদেন করতে পারবেন না।
          </p>
        </div>
        <button
          onClick={onLogout}
          className="h-8 px-2.5 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white font-semibold text-[10px] flex items-center gap-1 transition-colors active:scale-95 flex-shrink-0"
        >
          <LogOut className="w-3 h-3" /> Logout
        </button>
      </div>
    </div>
  );
}