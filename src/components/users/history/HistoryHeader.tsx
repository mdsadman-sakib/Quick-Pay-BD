'use client';

import { ArrowLeft, RefreshCw } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';

interface Props {
  refreshing: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

export function HistoryHeader({ refreshing, onBack, onRefresh }: Props) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
      }}
    >
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl" />

      <div className="relative px-4 pt-4 pb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5 text-white" strokeWidth={2.4} />
          </button>

          <h1 className="text-[16px] font-bold text-white">
            Transaction History
          </h1>

          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={2.4}
            />
          </button>
        </div>
      </div>
    </div>
  );
}