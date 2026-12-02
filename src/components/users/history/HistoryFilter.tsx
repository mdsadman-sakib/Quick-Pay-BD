'use client';

import { BKASH_PINK, BKASH_RED } from './constants';

type FilterType = 'all' | 'in' | 'out';

interface Props {
  filter: FilterType;
  onChange: (f: FilterType) => void;
}

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in', label: 'Received' },
  { id: 'out', label: 'Sent' },
];

export function HistoryFilter({ filter, onChange }: Props) {
  return (
    <div className="px-4 mt-4">
      <div className="flex bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onChange(f.id)}
            className={`flex-1 h-9 rounded-lg text-[12px] font-bold transition-all ${
              filter === f.id ? 'text-white shadow-sm' : 'text-slate-500'
            }`}
            style={
              filter === f.id
                ? {
                    background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
                  }
                : undefined
            }
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}