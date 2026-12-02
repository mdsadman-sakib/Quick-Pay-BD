'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const MIN_LOADING_MS = 5000; // ✅ সবসময় অন্তত ৫ সেকেন্ড চলবে

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  showDots?: boolean;
  /** বাহির থেকে ডেটা/অ্যাকশন লোডিং স্টেট পাঠাতে চাইলে */
  isLoading?: boolean;
  /** কোনোভাবে যেন অনন্তকাল আটকে না থাকে, সেজন্য সর্বোচ্চ সময় (ms) */
  maxDurationMs?: number;
  onComplete?: () => void;
}

const imageBoxSizeMap = {
  sm: 'w-28 h-28',
  md: 'w-36 h-36',
  lg: 'w-44 h-44',
};

export default function LoadingPAge({
  size = 'lg',
  fullScreen = true,
  showDots = true,
  isLoading,
  maxDurationMs = 30000,
  onComplete,
}: LoadingProps) {
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  // ১. সর্বনিম্ন ৫ সেকেন্ড টাইমার
  useEffect(() => {
    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, MIN_LOADING_MS);

    return () => clearTimeout(minTimer);
  }, []);

  // ২. সর্বোচ্চ সেফটি টাইমআউট
  useEffect(() => {
    if (!maxDurationMs || maxDurationMs <= 0) return;

    const maxTimer = setTimeout(() => {
      setTimedOut(true);
    }, maxDurationMs);

    return () => clearTimeout(maxTimer);
  }, [maxDurationMs]);

  // বাহির থেকে isLoading === undefined হলে ৫ সেকেন্ড পরই শেষ ধরা হবে;
  // আর isLoading বুলিয়ান হলে ৫ সেকেন্ড পার হওয়ার পর isLoading === false হলে শেষ হবে
  const externalFinished = isLoading === undefined ? true : !isLoading;
  const isFinished = timedOut || (minTimeElapsed && externalFinished);

  useEffect(() => {
    if (isFinished) {
      onComplete?.();
    }
  }, [isFinished, onComplete]);

  if (isFinished) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`${
        fullScreen ? 'min-h-screen w-full' : 'w-full py-10'
      } flex items-center justify-center relative overflow-hidden bg-[#0d1b2a] text-white select-none`}
    >
      <style>{`
        @keyframes bkash-breathe {
          0%, 100% { transform: scale(0.98); }
          50% { transform: scale(1.03); }
        }
        @keyframes bkash-dot-sync {
          0%, 100% { transform: translateY(0) scale(0.9); opacity: 0.45; }
          50% { transform: translateY(-5px) scale(1.12); opacity: 1; }
        }
        .bkash-logo-breathe {
          animation: bkash-breathe 2s ease-in-out infinite;
        }
        .bkash-dot-sync {
          animation: bkash-dot-sync 1.1s ease-in-out infinite;
        }
      `}</style>

      {/* Center Brand + 5 Synced Dots */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-5 px-6">
        <div
          className={`relative ${imageBoxSizeMap[size]} bkash-logo-breathe flex items-center justify-center rounded-full overflow-hidden bg-[#13263a] p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.3)] ring-1 ring-white/10`}
        >
          <Image
            src="/qpaybd.png"
            alt="QuickPayBD"
            width={200}
            height={200}
            priority
            className="w-full h-full object-cover rounded-full"
          />
        </div>

        {/* 5 Dots - সবগুলো একসাথে চলবে */}
        {showDots && (
          <div className="flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400 bkash-dot-sync" />
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400 bkash-dot-sync" />
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400 bkash-dot-sync" />
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400 bkash-dot-sync" />
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400 bkash-dot-sync" />
          </div>
        )}
      </div>
    </div>
  );
}