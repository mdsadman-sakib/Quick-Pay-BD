
'use client';

import { Loader2, ShieldCheck, Sparkles } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 flex justify-center">
      <div className="relative w-full max-w-md min-h-[100dvh] overflow-hidden bg-white/70 backdrop-blur-xl shadow-2xl flex flex-col items-center justify-center px-6">

        {/* Background Decoration */}
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-indigo-200/30 blur-3xl" />

        {/* Logo / Loader */}
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-[30px] bg-blue-500/20 blur-2xl animate-pulse" />

          <div className="relative w-24 h-24 rounded-[28px] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 flex items-center justify-center shadow-xl shadow-blue-600/25">
            <ShieldCheck className="w-12 h-12 text-white" strokeWidth={1.8} />

            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blue-600" />
            </div>
          </div>

          {/* Loading Ring */}
          <div className="absolute -inset-3 rounded-[34px] border-2 border-blue-200/70 border-t-blue-600 animate-spin" />
        </div>

        {/* Brand */}
        <div className="text-center relative z-10">
          <h1 className="text-2xl font-extrabold tracking-[0.18em] text-slate-900">
            QUICK<span className="text-blue-600">PAY</span>
          </h1>

          <p className="text-[10px] font-bold tracking-[0.35em] text-slate-400 mt-1">
            BD • DIGITAL WALLET
          </p>
        </div>

        {/* Status */}
        <div className="mt-9 text-center relative z-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            <p className="text-sm font-bold text-slate-800">
              Checking account status
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Securing your account. Please wait...
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="w-40 h-1.5 rounded-full bg-slate-200 overflow-hidden mt-7 relative z-10">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 animate-[loading_1.5s_ease-in-out_infinite]" />
        </div>

        {/* Footer */}
        <div className="absolute bottom-9 flex items-center gap-2 text-[10px] font-medium text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          Secure & Encrypted Connection
        </div>
      </div>

      <style jsx>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>
    </div>
  );
}
