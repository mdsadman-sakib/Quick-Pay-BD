import React from 'react';
import { SERVICES } from './constants';

export function AllServices({
  onServiceClick,
}: {
  onServiceClick: (id: string) => void;
}) {
  return (
    <div className="px-4 mt-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-bold text-slate-900 tracking-tight">
          All Services
        </h2>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          {SERVICES.length} Services
        </span>
      </div>

      {/* Grid Container */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-4 gap-y-5 gap-x-2">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              onClick={() => onServiceClick(s.id)}
              className="flex flex-col items-center gap-2 outline-none group"
            >
              {/* ✅ পারফেক্ট সাইজ (52x52) এবং আইকন (24x24) */}
              <div className={`w-[52px] h-[52px] flex items-center justify-center rounded-2xl ${s.bg || 'bg-slate-50'} transition-all group-active:scale-95 group-hover:shadow-sm`}>
                <s.SvgIcon className="w-6 h-6" />
              </div>

              {/* Label */}
              <span className="text-[10px] text-center font-bold text-slate-700 leading-tight px-0.5">
                {s.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}