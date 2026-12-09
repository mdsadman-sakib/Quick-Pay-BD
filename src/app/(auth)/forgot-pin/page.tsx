'use client';

import { useState } from 'react';
import Link from 'next/link';
import { KeyRound, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';
import {
  clearPinToken,
  clearRefreshToken,
  fullLogout,
} from '@/components/lib/appLock';

type Step = 'identify' | 'reset' | 'done';

/* ─── Strong PIN validation (backend এর সাথে consistent) ─── */
function validateStrongPin(pin: string): string | null {
  if (!/^\d{4}$/.test(pin)) {
    return 'পিন অবশ্যই ৪ সংখ্যার হতে হবে।';
  }
  if (/^(\d)\1{3}$/.test(pin)) {
    return 'একই সংখ্যা ৪ বার ব্যবহার করা যাবে না।';
  }

  const d = pin.split('').map(Number);
  let asc = true;
  let desc = true;
  for (let i = 0; i < d.length - 1; i++) {
    if (d[i + 1] !== d[i] + 1) asc = false;
    if (d[i + 1] !== d[i] - 1) desc = false;
  }
  if (asc || desc) {
    return 'সিরিয়াল সংখ্যা (যেমন 1234) ব্যবহার করা যাবে না।';
  }
  if (d[0] === d[2] && d[1] === d[3]) {
    return 'প্যাটার্নযুক্ত সংখ্যা (যেমন 1212) ব্যবহার করা যাবে না।';
  }
  const year = parseInt(pin, 10);
  if (year >= 1900 && year <= 2030) {
    return 'জন্মসাল বা সহজে অনুমানযোগ্য সংখ্যা ব্যবহার করা যাবে না।';
  }
  return null;
}

export default function ForgotPinPage() {
  const [step, setStep] = useState<Step>('identify');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [newPin, setNewPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');

  /* ─── Step 1: Send reset code ─── */
  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const id = identifier.trim();
    if (!id) {
      setError('ফোন নম্বর অথবা ইমেইল দিন');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-pin', {
        phoneOrEmail: id,
      });
      setMaskedEmail(res.data?.data?.email || '');
      setStep('reset');
    } catch (e: any) {
      setError(getErrMsg(e) || 'PIN reset code পাঠানো যায়নি');
    } finally {
      setLoading(false);
    }
  };

  /* ─── Step 2: Reset PIN ─── */
  const resetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (code.length !== 6) {
      setError('৬ সংখ্যার কোড দিন');
      return;
    }

    const pinErr = validateStrongPin(newPin);
    if (pinErr) {
      setError(pinErr);
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-pin', {
        phoneOrEmail: identifier.trim(),
        code,
        newPin,
      });

      // ✅ নতুন PIN সেট → পুরানো session/token বাতিল
      clearPinToken();
      clearRefreshToken();
      fullLogout();

      setStep('done');
    } catch (e: any) {
      setError(getErrMsg(e) || 'PIN reset ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-white flex flex-col items-center justify-center px-4 pb-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] p-8 border border-slate-100">
        <Link
          href="/login"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to login
        </Link>

        {/* ─── STEP 1: Identify ─── */}
        {step === 'identify' && (
          <>
            <div className="text-center mb-6">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <KeyRound className="w-7 h-7 text-slate-700" />
              </div>
              <h1 className="text-[22px] font-black text-slate-900">
                Forgot PIN?
              </h1>
              <p className="text-[13px] text-slate-500 mt-2 font-medium">
                আপনার ফোন নম্বর অথবা ইমেইল দিন। PIN reset code পাঠানো হবে।
              </p>
            </div>

            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:border-slate-400 transition-all overflow-hidden">
                  <div className="pl-4 pr-3 py-4">
                    <KeyRound className="w-5 h-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Phone or Email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 placeholder:text-slate-400 outline-none pl-1 pr-3"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5">
                  <p className="text-[13px] text-rose-700 font-bold text-center">
                    {error}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 mt-4 rounded-xl text-white text-[16px] font-bold bg-slate-900 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Send Reset Code'
                )}
              </button>
            </form>
          </>
        )}

        {/* ─── STEP 2: Reset ─── */}
        {step === 'reset' && (
          <>
            <div className="text-center mb-6">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mb-3">
                <KeyRound className="w-7 h-7 text-emerald-600" />
              </div>
              <h1 className="text-[22px] font-black text-slate-900">
                Reset PIN
              </h1>
              <p className="text-[13px] text-slate-500 mt-2 font-medium">
                {maskedEmail
                  ? `কোড পাঠানো হয়েছে ${maskedEmail}-এ`
                  : 'ইমেইলে পাঠানো কোড দিন'}
              </p>
            </div>

            <form onSubmit={resetPin} className="space-y-4">
              <div>
                <label className="text-[12px] font-bold text-slate-600 mb-1 block">
                  6-digit Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••••"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  className="w-full h-14 px-4 rounded-xl bg-white border border-slate-200 focus:border-slate-400 outline-none text-[22px] font-bold text-center tracking-[0.5em] text-slate-800"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-600 mb-1 block">
                  New 4-digit PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="••••"
                  value={newPin}
                  onChange={(e) =>
                    setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  className="w-full h-14 px-4 rounded-xl bg-white border border-slate-200 focus:border-slate-400 outline-none text-[22px] font-bold text-center tracking-[0.5em] text-slate-800"
                  required
                  disabled={loading}
                />
                <p className="mt-1 text-[10px] font-medium text-slate-400">
                  1234, 1111, 1212, জন্মসাল — ব্যবহার করবেন না
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5">
                  <p className="text-[13px] text-rose-700 font-bold text-center">
                    {error}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 mt-4 rounded-xl text-white text-[16px] font-bold bg-slate-900 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Reset PIN'
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('identify');
                  setCode('');
                  setNewPin('');
                  setError('');
                }}
                disabled={loading}
                className="w-full text-[13px] text-slate-500 font-semibold hover:text-slate-800 py-2 disabled:opacity-50"
              >
                Didn't get code? Try again
              </button>
            </form>
          </>
        )}

        {/* ─── STEP 3: Done ─── */}
        {step === 'done' && (
          <div className="text-center py-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <ShieldCheck className="w-9 h-9 text-emerald-600" />
            </div>
            <h2 className="text-[22px] font-black text-slate-900 mb-2">
              PIN Reset!
            </h2>
            <p className="text-[14px] text-slate-500 mb-6 font-medium">
              নতুন PIN সেট হয়েছে। এখন লগইন করুন।
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center w-full h-14 rounded-xl text-white font-bold bg-slate-900 hover:bg-slate-800 transition-all"
            >
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}