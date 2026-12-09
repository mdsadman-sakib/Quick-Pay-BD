'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Eye,
  EyeOff,
  Search,
  ShieldCheck,
  Wallet,
  ChevronRight,
  LockKeyhole,
  Crown,
  Sparkles,
} from 'lucide-react';

import NotificationBell from '@/components/NotificationBell';

interface HomeHeaderProps {
  user: any;
  displayBalance: number;
  showBalance: boolean;
  onToggleBalance: () => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  loading: boolean;
  rightAction?: React.ReactNode;
  rewardPoints?: number;
  rewardLoading?: boolean;
}

function isDataUri(src?: string): boolean {
  return typeof src === 'string' && src.startsWith('data:image/');
}

function getInitials(name?: string): string {
  if (!name) return 'QP';
  return name
    .trim()
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function UserAvatar({ user }: { user: any }) {
  const src: string | undefined = user?.profileImage;
  const initials = getInitials(user?.fullName);

  if (src && isDataUri(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={user?.fullName || 'Profile'}
        className="h-full w-full object-cover"
        loading="lazy"
        decoding="async"
      />
    );
  }

  if (src) {
    return (
      <Image
        src={src}
        alt={user?.fullName || 'Profile'}
        width={40}
        height={40}
        priority
        className="h-full w-full object-cover"
      />
    );
  }

  if (user?.fullName) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 to-blue-700 text-[14px] font-bold text-white">
        {initials}
      </div>
    );
  }

  return (
    <Image
      src="/qpaybd.png"
      alt="QuickPay BD"
      width={40}
      height={40}
      priority
      className="h-full w-full object-cover"
    />
  );
}

export function HomeHeader({
  user,
  displayBalance,
  showBalance,
  onToggleBalance,
  onOpenSearch,
  onOpenProfile,
  loading,
  rightAction,
  rewardPoints,
  rewardLoading,
}: HomeHeaderProps) {
  const formattedBalance = displayBalance.toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formattedPoints = (rewardPoints ?? 0).toLocaleString('en-BD');

  const [amountVisible, setAmountVisible] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (showBalance) {
      setAmountVisible(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setAmountVisible(false), 2000);
    } else {
      setAmountVisible(false);
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [showBalance]);

  const handleAmountClick = () => {
    if (amountVisible) {
      setAmountVisible(false);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    } else {
      setAmountVisible(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setAmountVisible(false), 2000);
    }
    try {
      onToggleBalance();
    } catch {}
  };

  return (
    <div className="relative overflow-hidden rounded-b-[32px] bg-[#F4F7FB]">
      {/* BANKING HEADER BACKGROUND */}
      <div className="relative isolate overflow-hidden rounded-b-[32px] bg-[#0F172A] px-4 pb-5 pt-4 text-white sm:px-5">
        
        {/* Decorative Elements */}
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/[0.05]" />
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-blue-500/[0.1] blur-3xl" />

        {/* TOP BAR (Profile & Actions) */}
        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex min-w-0 items-center gap-3 text-left transition-opacity active:opacity-80"
          >
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white shadow-lg">
              <UserAvatar user={user} />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-bold tracking-[1.8px] text-blue-200/80 uppercase">
                QuickPay BD
              </p>
              <p className="max-w-[170px] truncate text-[15px] font-bold leading-tight text-white mt-0.5">
                {user?.fullName || 'QuickPay User'}
              </p>
              <div className="mt-1 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-[10px] font-medium text-blue-100/70">
                  Secure Banking
                </span>
                <ChevronRight className="h-3 w-3 text-blue-100/50" />
              </div>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] transition hover:bg-white/15 active:scale-95"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08]">
              {rightAction !== undefined ? rightAction : <NotificationBell />}
            </div>
          </div>
        </div>

        {/* MAIN BALANCE CARD */}
        <div className="relative z-10 mt-5 overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br from-[#1E293B] to-[#0F172A] p-5 shadow-2xl shadow-black/40">
          
          {/* Card Decorations */}
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-white/[0.05]" />
          <div className="pointer-events-none absolute -right-4 -top-6 h-24 w-24 rounded-full border border-white/[0.08]" />

          {/* Balance Header */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 border border-white/5">
                <Wallet className="h-[18px] w-[18px] text-blue-300" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-slate-300">
                  Available Balance
                </p>
                <p className="text-[10px] font-medium text-slate-400/80 mt-0.5">
                  QuickPay Digital Wallet
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAmountClick}
              aria-label={amountVisible ? 'Hide balance' : 'Show balance'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] transition hover:bg-white/10 active:scale-90"
            >
              {amountVisible ? (
                <Eye className="h-[18px] w-[18px] text-slate-300" />
              ) : (
                <EyeOff className="h-[18px] w-[18px] text-slate-300" />
              )}
            </button>
          </div>

          {/* Amount */}
          <div className="relative mt-4">
            <p className="mb-1.5 text-[9px] font-bold tracking-[1.8px] text-slate-400">
              TOTAL WALLET BALANCE
            </p>

            <button
              type="button"
              onClick={handleAmountClick}
              className="flex min-w-0 items-baseline gap-1.5 text-left transition active:scale-[0.99]"
            >
              <span className="text-xl font-semibold text-slate-300">৳</span>
              <h1 className="break-all text-[34px] font-black leading-none tracking-tight text-white sm:text-[38px]">
                {loading ? '••••••' : amountVisible ? formattedBalance : '••••••'}
              </h1>
            </button>
          </div>

          {/* Security Badges */}
          <div className="relative mt-5 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1">
              <LockKeyhole className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-[9px] font-bold tracking-wide text-emerald-300 uppercase">
                Protected
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-[9px] font-bold tracking-wide text-emerald-300 uppercase">
                Verified
              </span>
            </div>
          </div>

          <div className="relative my-4 border-t border-dashed border-white/10" />

          {/* Reward Points Section */}
          <div className="relative overflow-hidden rounded-xl border border-[#E9C979]/20 bg-gradient-to-r from-[#D6A94D]/10 via-[#EBCB7A]/5 to-transparent px-3.5 py-3">
            <div className="relative flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F1D38A]/20 bg-[#E9BD62]/10">
                  <Crown className="h-[18px] w-[18px] text-[#F6D58A]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold tracking-[1.2px] text-[#F6D58A] uppercase">
                    Bonus Rewards
                  </p>
                  <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                    Your loyalty points
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-[22px] font-black leading-none text-[#FFE3A0]">
                  {rewardLoading ? '••••' : formattedPoints}
                </p>
                <p className="mt-1 text-[9px] font-bold tracking-wider text-[#EBCB7A]/70">
                  POINTS
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="relative mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#F6D58A]" />
              <span className="text-[9.5px] font-medium text-slate-400">
                Enjoy your QuickPay rewards
              </span>
            </div>
            <span className="text-[9px] font-bold tracking-[1.5px] text-slate-500">
              QUICKPAY BD
            </span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 mt-4 flex items-center justify-between px-1">
          <div>
            <p className="text-[9px] font-extrabold tracking-[1.8px] text-slate-400">
              QUICKPAY BD
            </p>
            <p className="mt-0.5 text-[9px] font-medium text-slate-500">
              Smart • Secure • Simple
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] font-bold tracking-wide text-slate-400">
              Wallet Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}