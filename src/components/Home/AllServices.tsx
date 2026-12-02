
import React from 'react';
import { SERVICES } from './constants';

export function AllServices({
  onServiceClick,
}: {
  onServiceClick: (id: string) => void;
}) {
  return (
    <div className="px-4 mt-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold text-slate-900">
          All Services
        </h2>

        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          {SERVICES.length} Services
        </span>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100">
        <div className="grid grid-cols-4 gap-y-6 gap-x-2">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              onClick={() => onServiceClick(s.id)}
              className="flex flex-col items-center gap-2 outline-none group"
            >
              <div className="w-[72px] h-[72px] flex items-center justify-center transition-transform group-active:scale-95">
                <s.SvgIcon className="w-full h-full" />
              </div>

              <span className="text-[10px] text-center font-bold text-slate-700 leading-tight">
                {s.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
