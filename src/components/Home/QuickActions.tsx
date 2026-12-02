'use client';
import { PlusCircle, Receipt, Send, Smartphone } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';

const QUICK_ACTIONS = [
  { id: 'Send Money', label: 'Send Money', Icon: Send },
  { id: 'Add Money', label: 'Add Money', Icon: PlusCircle },
  { id: 'Recharge', label: 'Recharge', Icon: Smartphone },
  { id: 'Pay Bill', label: 'Pay Bill', Icon: Receipt },
];

export function QuickActions({ onServiceClick }: { onServiceClick: (id: string) => void }) {
  return (
    <div className="px-4 -mt-14 relative z-10">
      <div className="bg-white rounded-2xl p-3 shadow-lg border border-slate-100">
        <div className="grid grid-cols-4 gap-2">
          {QUICK_ACTIONS.map((action) => (
            <button key={action.id} onClick={() => onServiceClick(action.id)} className="flex flex-col items-center gap-2 group active:scale-95 transition-transform py-2">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                <action.Icon className="w-6 h-6 text-white" strokeWidth={2.4} />
              </div>
              <span className="text-[10px] font-bold text-slate-700 text-center leading-tight">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}