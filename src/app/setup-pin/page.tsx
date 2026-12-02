'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck } from 'lucide-react';
import {
  setAppPin,
  validateStrongPin,
  markJustSetup,
  hasAppPin,
} from '@/components/lib/appLock';

export default function SetupPinPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState('User');
  const [userPhone, setUserPhone] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  // Account Info (AppLock এর মতো)
  useEffect(() => {
    try {
      const acc = JSON.parse(localStorage.getItem('account') || '{}');
      if (acc.fullName) setUserName(acc.fullName);
      if (acc.phone) setUserPhone(acc.phone);
    } catch {}
  }, []);

  // PIN আগেই সেট থাকলে dashboard এ
  useEffect(() => {
    if (typeof window !== 'undefined' && hasAppPin()) {
      router.replace('/dashboard');
    }
  }, [router]);

  const currentValue = step === 'enter' ? pin : confirmPin;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (loading) return;
    const val = e.target.value.replace(/\D/g, '').slice(0, 4);

    if (step === 'enter') {
      setPin(val);
      if (val.length === 4) {
        // ✅ প্রথম ধাপ: PIN validate
        setTimeout(() => {
          const result = validateStrongPin(val);
          if (!result.isValid) {
            setError(result.message || 'দুর্বল পিন');
            setPin('');
            return;
          }
          setError('');
          setStep('confirm');
        }, 150);
      }
    } else {
      setConfirmPin(val);
      if (val.length === 4) {
        setTimeout(() => handleSave(val), 150);
      }
    }
  };

  const handleSave = async (confirmValue: string) => {
    setError('');

    if (pin !== confirmValue) {
      setError('পিন মিলছে না। আবার চেষ্টা করুন।');
      setConfirmPin('');
      return;
    }

    setLoading(true);
    try {
      await setAppPin(pin);
      markJustSetup();

      // ✅ Verify
      console.log('PIN SAVED:', localStorage.getItem('qp_app_pin'));

      router.replace('/dashboard');
    } catch {
      setError('পিন সেভ করা যায়নি। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep('enter');
    setPin('');
    setConfirmPin('');
    setError('');
  };

  // ---------------- UI (AppLock এর ডিজাইনে) ----------------
  return (
    <div
      className="fixed inset-0 z-[9997] min-h-[100dvh] overflow-y-auto bg-white flex flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex-1 w-full max-w-md mx-auto px-6 pt-12 flex flex-col">
        {/* Header Card */}
        <div className="w-full border border-[#0F766E] rounded-2xl p-4 flex items-center justify-between mb-16">
          <div>
            <h2 className="text-[#0F766E] text-[18px] font-extrabold uppercase truncate max-w-[200px]">
              {userName}
            </h2>
            <p className="text-[#0F766E] text-[14px] font-bold mt-1 tracking-wide">
              {userPhone ? userPhone.replace(/^\+?880/, '0') : '01XXXXXXXXX'}
            </p>
          </div>
          <div className="w-14 h-14 rounded-full border-2 border-[#6B21A8] flex items-center justify-center bg-white">
            <span className="text-[#6B21A8] font-black text-[10px]">
              QuickPay
            </span>
          </div>
        </div>

        <p className="text-[16px] font-bold text-slate-800 text-center mb-10">
          {step === 'enter' ? 'নতুন পিন সেট করুন।' : 'পিন নিশ্চিত করুন।'}
        </p>

        {/* PIN Boxes Container */}
        <div className="relative flex justify-center gap-3 mb-8">
          <input
            ref={inputRef}
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={currentValue}
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-text z-20"
            autoFocus
            disabled={loading}
          />

          {[0, 1, 2, 3].map((i) => {
            const isFilled = currentValue.length > i;
            const isActive = currentValue.length === i;
            const hasError = !!error;

            return (
              <div
                key={i}
                className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center text-3xl font-bold transition-all duration-200 z-10
                  ${
                    hasError
                      ? 'border-rose-500 bg-rose-50'
                      : isFilled || isActive
                      ? 'border-[#0F766E]'
                      : 'border-slate-300'
                  }
                  ${isActive && !hasError ? 'ring-4 ring-[#0F766E]/20' : ''}
                `}
              >
                {isFilled ? (
                  <span className="text-slate-800 tracking-tighter">•</span>
                ) : isActive ? (
                  <div className="w-[2px] h-8 bg-[#0F766E] animate-pulse" />
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="min-h-[60px]">
          {error && (
            <p className="text-center text-[14px] font-bold text-rose-600">
              {error}
            </p>
          )}
          {loading && (
            <div className="flex items-center justify-center gap-2 mt-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#0F766E]" />
              <span className="text-[13px] font-bold text-[#0F766E]">
                পিন সেভ করা হচ্ছে...
              </span>
            </div>
          )}
        </div>

        {/* Step indicator + back button */}
        <div className="text-center mt-6">
          {step === 'confirm' ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleBack();
              }}
              className="text-[15px] font-semibold text-slate-600"
            >
              ←{' '}
              <span className="text-[#0F766E] font-bold hover:underline">
                পিন পরিবর্তন করুন
              </span>
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck
                className="w-4 h-4 text-[#0F766E]"
                strokeWidth={2}
              />
              <p className="text-[13px] font-semibold text-slate-500">
                ৪ সংখ্যার শক্তিশালী পিন দিন
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}