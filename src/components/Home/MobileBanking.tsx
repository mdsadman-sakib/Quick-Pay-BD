
'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { BKASH_PINK, MOBILE_BANKING } from './constants';

export function MobileBanking({
  onServiceClick,
}: {
  onServiceClick: (id: string, providerId?: string) => void;
}) {
  return (
    <div className="px-4 mt-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold text-slate-900">
          Mobile Banking
        </h2>

        <Link
          href="#"
          className="text-[11px] font-bold flex items-center gap-0.5"
          style={{ color: BKASH_PINK }}
        >
          View All
          <ChevronRight className="w-3 h-3" strokeWidth={3} />
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {MOBILE_BANKING.map((m) => (
          <button
            key={m.id}
            onClick={() => onServiceClick(m.id, m.id)}
            className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-none active:scale-95 transition-transform"
          >
            <div className="w-[52px] h-[52px] mx-auto flex items-center justify-center mb-2 p-0 bg-transparent rounded-none shadow-none">
              <m.SvgIcon className="w-full h-full" />
            </div>

            <p className="text-[10.5px] font-bold text-slate-700 text-center leading-tight">
              {m.name}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
