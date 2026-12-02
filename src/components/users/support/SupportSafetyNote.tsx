'use client';

import { ShieldCheck } from 'lucide-react';

export function SupportSafetyNote() {
  return (
    <div className="mt-5 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/70 p-4">
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center flex-shrink-0">
          <ShieldCheck className="w-4 h-4 text-blue-700" strokeWidth={2.4} />
        </div>
        <div>
          <p className="text-[12.5px] font-bold text-blue-900">
            Your safety first
          </p>
          <p className="text-[11px] text-blue-700/80 mt-0.5 leading-relaxed">
            We <b>never</b> ask for your PIN, OTP, or password. Stay protected
            from fraud.
          </p>
        </div>
      </div>
    </div>
  );
}