'use client';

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

/* ─────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────── */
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

/* ─────────────────────────────────────────────────
 * UserAvatar — logo / image / initials
 * ───────────────────────────────────────────────── */
function UserAvatar({ user }: { user: any }) {
  const src: string | undefined = user?.profileImage;
  const initials = getInitials(user?.fullName);

  // 1) Base64 → plain <img> (Next.js <Image> doesn't support data URI)
  if (src && isDataUri(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={user?.fullName || 'Profile'}
        className="h-full w-full object-cover"
        loading="lazy"
        decoding="async"
      />
    );
  }

  // 2) HTTP(s) URL → next/image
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

  // 3) No image → initials (fallback to logo if no name)
  if (user?.fullName) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 to-blue-700 text-[13px] font-bold text-white">
        {initials}
      </div>
    );
  }

  // 4) Ultimate fallback → default logo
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

/* ─────────────────────────────────────────────────
 * HomeHeader
 * ───────────────────────────────────────────────── */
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

  return (
    <div className="relative overflow-hidden rounded-b-[26px] bg-[#F4F7FB]">
      {/* BANKING HEADER */}
      <div className="relative isolate overflow-hidden rounded-b-[26px] bg-[#102B46] px-4 pb-5 pt-4 text-white sm:px-5">
        {/* BACKGROUND DECORATION */}
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-blue-400/[0.08] blur-3xl" />

        {/* TOP BAR */}
        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            {/* ✅ USER PROFILE IMAGE */}
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white shadow-lg">
              <UserAvatar user={user} />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-semibold tracking-[1.5px] text-blue-200">
                QUICKPAY BD
              </p>

              <p className="max-w-[165px] truncate text-[14px] font-bold text-white">
                {user?.fullName || 'QuickPay User'}
              </p>

              <div className="mt-0.5 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-300" />
                <span className="text-[9px] text-blue-100/80">
                  Secure Banking
                </span>
                <ChevronRight className="h-3 w-3 text-blue-100/60" />
              </div>
            </div>
          </button>

          {/* ACTIONS */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] transition hover:bg-white/15 active:scale-95"
            >
              <Search className="h-4 w-4" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08]">
              {rightAction !== undefined ? rightAction : <NotificationBell />}
            </div>
          </div>
        </div>

        {/* WELCOME SECTION */}
        <div className="relative z-10 mt-5 flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold tracking-[1.8px] text-blue-200/80">
              MY ACCOUNT
            </p>

            <h2 className="mt-0.5 text-base font-bold">Welcome Back!</h2>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

            <span className="text-[9px] font-semibold text-emerald-200">
              Account Active
            </span>
          </div>
        </div>

        {/* COMPACT UNIFIED BANKING CARD */}
        <div className="relative z-10 mt-3.5 overflow-hidden rounded-[23px] border border-white/15 bg-gradient-to-br from-[#244D70] via-[#193D5F] to-[#102B46] p-4 shadow-xl shadow-black/15 sm:p-5">
          {/* CARD DECORATIONS */}
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -right-4 -top-6 h-24 w-24 rounded-full border border-white/[0.07]" />

          {/* BALANCE HEADER */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Wallet className="h-[18px] w-[18px] text-blue-200" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[1.2px] text-blue-100/75">
                  Available Balance
                </p>

                <p className="text-[9px] text-white/50">
                  QuickPay Digital Wallet
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleBalance}
              aria-label="Toggle balance visibility"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] transition hover:bg-white/15 active:scale-90"
            >
              {showBalance ? (
                <Eye className="h-4 w-4 text-blue-100" />
              ) : (
                <EyeOff className="h-4 w-4 text-blue-100" />
              )}
            </button>
          </div>

          {/* BALANCE AMOUNT */}
          <div className="relative mt-4">
            <p className="mb-1.5 text-[9px] font-medium tracking-wide text-blue-100/60">
              TOTAL WALLET BALANCE
            </p>

            <div className="flex min-w-0 items-baseline gap-1.5">
              <span className="text-xl font-semibold text-blue-100">৳</span>

              <h1 className="break-all text-[32px] font-extrabold leading-none tracking-tight text-white sm:text-[38px]">
                {loading ? '••••••' : showBalance ? formattedBalance : '••••••'}
              </h1>
            </div>
          </div>

          {/* SECURITY STATUS */}
          <div className="relative mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <LockKeyhole className="h-3 w-3 text-emerald-300" />

              <span className="text-[9px] font-medium text-blue-100/75">
                Protected Wallet
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-emerald-300" />

              <span className="text-[9px] font-semibold text-emerald-200">
                Verified Account
              </span>
            </div>
          </div>

          {/* COMPACT DIVIDER */}
          <div className="relative my-3.5 border-t border-dashed border-white/20" />

          {/* REWARD POINTS - SAME CARD */}
          <div className="relative overflow-hidden rounded-xl border border-[#E9C979]/25 bg-gradient-to-r from-[#D6A94D]/15 via-[#EBCB7A]/10 to-transparent px-3 py-2.5">
            <div className="relative flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F1D38A]/30 bg-[#E9BD62]/15">
                  <Crown className="h-[18px] w-[18px] text-[#F6D58A]" />
                </div>

                <div className="min-w-0">
                  <p className="text-[9px] font-extrabold tracking-[1.2px] text-[#F6D58A]">
                    BONUS REWARDS
                  </p>

                  <p className="mt-0.5 text-[9px] text-white/55">
                    Your loyalty points
                  </p>
                </div>
              </div>

              {/* POINTS */}
              <div className="shrink-0 text-right">
                <p className="text-[20px] font-extrabold leading-none text-[#FFE3A0]">
                  {rewardLoading ? '••••' : formattedPoints}
                </p>

                <p className="mt-1 text-[8px] font-bold tracking-wider text-[#EBCB7A]">
                  POINTS
                </p>
              </div>
            </div>
          </div>

          {/* CARD FOOTER */}
          <div className="relative mt-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#F6D58A]" />

              <span className="text-[9px] font-medium text-white/60">
                Enjoy your QuickPay rewards
              </span>
            </div>

            <span className="text-[8px] font-bold tracking-wider text-white/45">
              QUICKPAY BD
            </span>
          </div>
        </div>

        {/* BOTTOM BRANDING */}
        <div className="relative z-10 mt-3 flex items-center justify-between px-1">
          <div>
            <p className="text-[9px] font-extrabold tracking-[1.4px] text-white/80">
              QUICKPAY BD
            </p>

            <p className="mt-0.5 text-[8px] text-blue-100/50">
              Smart • Secure • Simple
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />

            <span className="text-[8px] font-semibold text-white/70">
              Wallet Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}