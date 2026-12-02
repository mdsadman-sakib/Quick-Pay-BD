'use client';

import { useEffect } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

const PINK = '#E2136E';
const PINK_DARK = '#C80230';

interface WelcomeModalProps {
  duration?: number;      // ms — কতক্ষণ দেখাবে (default 1800)
  onClose: () => void;    // modal শেষ হলে call হবে
  userName?: string;      // optional — welcome message এ দেখাবে
}

export default function WelcomeModal({
  duration = 1800,
  onClose,
  userName,
}: WelcomeModalProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className="fixed inset-0 z-[9998] flex flex-col items-center justify-center bg-white">
      {/* decorative circles */}
      <div
        className="absolute -top-32 -right-32 w-72 h-72 rounded-full opacity-10"
        style={{ background: PINK }}
      />
      <div
        className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-10"
        style={{ background: PINK_DARK }}
      />

      <div className="relative max-w-md mx-auto px-6 flex flex-col items-center text-center">
        {/* icon */}
        <div
          className="w-28 h-28 rounded-3xl flex items-center justify-center shadow-2xl mb-8"
          style={{
            background: `linear-gradient(135deg, ${PINK} 0%, ${PINK_DARK} 100%)`,
            animation: 'welcomePop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <Sparkles className="w-14 h-14 text-white" strokeWidth={1.8} />
        </div>

        {/* welcome text */}
        <h1
          className="text-[32px] font-black text-slate-900 tracking-tight leading-tight"
          style={{ animation: 'fadeUp 0.6s ease 0.1s both' }}
        >
          Welcome Back!
        </h1>

        <p
          className="text-[15px] text-slate-500 mt-3 leading-relaxed font-medium max-w-xs"
          style={{ animation: 'fadeUp 0.6s ease 0.2s both' }}
        >
          {userName
            ? `Hi ${userName}, your secure wallet is ready. Let's make your day easier with QuickPay.`
            : "Your secure wallet is ready. Let's make your day easier with QuickPay."}
        </p>

        {/* progress bar */}
        <div
          className="mt-10 w-40 h-1 bg-slate-100 rounded-full overflow-hidden"
          style={{ animation: 'fadeUp 0.6s ease 0.3s both' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${PINK} 0%, ${PINK_DARK} 100%)`,
              animation: `progressFill ${duration}ms ease-in-out forwards`,
            }}
          />
        </div>

        {/* trust */}
        <div
          className="absolute -bottom-16 flex items-center gap-2"
          style={{ animation: 'fadeUp 0.6s ease 0.4s both' }}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.4} />
          <p className="text-slate-400 text-[10px] font-bold tracking-wider uppercase">
            256-bit SSL Secured
          </p>
        </div>
      </div>

      <style>{`
        @keyframes welcomePop {
          0% { transform: scale(0.3); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeUp {
          0% { transform: translateY(15px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes progressFill {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
}