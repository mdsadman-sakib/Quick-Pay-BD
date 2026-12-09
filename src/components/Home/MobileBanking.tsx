'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { MOBILE_BANKING } from './constants';

export function MobileBanking({
  onServiceClick,
}: {
  onServiceClick: (id: string, providerId?: string) => void;
}) {
  return (
    <div className="px-4 mt-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-bold text-slate-900 tracking-tight">
          Mobile Banking
        </h2>

        <Link
          href="#"
          className="text-[10px] font-bold flex items-center gap-0.5 text-blue-900 hover:text-blue-800 transition-colors"
        >
          View All
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} />
        </Link>
      </div>

      {/* Grid Container */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-4 gap-y-5 gap-x-2">
          {MOBILE_BANKING.map((m) => (
            <button
              key={m.id}
              onClick={() => onServiceClick(m.id, m.id)}
              className="flex flex-col items-center gap-2 outline-none group"
            >
              {/* ✅ আইকন বক্স (56x56) */}
              <div className={`w-[56px] h-[56px] flex items-center justify-center rounded-2xl ${m.bg || 'bg-slate-50'} transition-all group-active:scale-95 group-hover:shadow-sm p-1`}>
                
                {/* ✅ bKash-এর জন্য আরও বড় সাইজ (w-[50px]) এবং অন্যগুলোর জন্য (w-10) */}
                <m.SvgIcon 
                  className={`${m.id === 'bKash' ? 'w-[50px]' : 'w-10'} h-auto object-contain`} 
                />
                
              </div>

              {/* Label */}
              <p className="text-[10px] text-center font-bold text-slate-700 leading-tight px-0.5">
                {m.name}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}