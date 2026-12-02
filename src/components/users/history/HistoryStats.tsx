'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';
import { formatBDT } from '@/components/lib/format';

interface Props {
  totalReceived: number;
  totalSent: number;
}

export function HistoryStats({ totalReceived, totalSent }: Props) {
  return (
    <div className="px-4 -mt-4 relative z-10">
      <div className="grid grid-cols-2 gap-3">
        {/* Received */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-2">
            <TrendingUp className="w-4 h-4 text-white" strokeWidth={2.4} />
          </div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Received
          </p>
          <p className="text-[16px] font-bold text-emerald-600 mt-0.5 truncate">
            {formatBDT(totalReceived)}
          </p>
        </div>

        {/* Sent */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center mb-2"
            style={{
              background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
            }}
          >
            <TrendingDown className="w-4 h-4 text-white" strokeWidth={2.4} />
          </div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Sent
          </p>
          <p
            className="text-[16px] font-bold mt-0.5 truncate"
            style={{ color: BKASH_PINK }}
          >
            {formatBDT(totalSent)}
          </p>
        </div>
      </div>
    </div>
  );
}