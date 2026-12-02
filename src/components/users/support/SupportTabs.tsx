'use client';

import { Headphones, HelpCircle } from 'lucide-react';

type Tab = 'contact' | 'faq';

interface Props {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

export function SupportTabs({ activeTab, onChange }: Props) {
  return (
    <div className="px-4 mt-5">
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100">
        <button
          onClick={() => onChange('contact')}
          className={`flex-1 h-10 rounded-lg text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'contact'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500'
          }`}
        >
          <Headphones className="w-3.5 h-3.5" />
          Contact Us
        </button>
        <button
          onClick={() => onChange('faq')}
          className={`flex-1 h-10 rounded-lg text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'faq'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          FAQ
        </button>
      </div>
    </div>
  );
}