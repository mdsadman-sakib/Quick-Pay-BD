'use client';

import { ArrowLeft, Headphones, MessageCircle } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';

interface Props {
  onBack: () => void;
}

export function SupportHeader({ onBack }: Props) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
      }}
    >
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-yellow-300/10 blur-3xl" />

      <div className="relative px-4 pt-4 pb-24">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5 text-white" strokeWidth={2.4} />
          </button>

          <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <Headphones className="w-3.5 h-3.5 text-white" />
            <span className="text-[11px] font-bold text-white">Help Center</span>
          </div>

          <div className="w-10" />
        </div>

        {/* Hero */}
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/15 backdrop-blur-md ring-1 ring-white/25 flex items-center justify-center mb-3">
            <MessageCircle
              className="w-8 h-8 text-yellow-300"
              strokeWidth={2.2}
            />
          </div>
          <h1 className="text-[22px] font-black text-white leading-tight">
            How can we help?
          </h1>
          <p className="text-[12px] text-white/80 mt-1">
            We're here for you 24/7
          </p>
        </div>
      </div>
    </div>
  );
}