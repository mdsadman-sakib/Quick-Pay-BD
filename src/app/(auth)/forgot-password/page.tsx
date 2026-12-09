'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  ArrowLeft,
  Loader2,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';
import { fullLogout } from '@/components/lib/appLock';

type Step = 'identify' | 'reset' | 'done';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('identify');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      const res = await api.post('/auth/forgot-password', {
        phoneOrEmail: id,
      });
      const email = res.data?.data?.email || '';
      setMaskedEmail(email);
      setStep('reset');
    } catch (e: any) {
      setError(getErrMsg(e) || 'Reset code পাঠানো যায়নি');
    } finally {
      setLoading(false);
    }
  };

  /* ─── Step 2: Reset password ─── */
  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (code.length !== 6) {
      setError('৬ সংখ্যার কোড দিন');
      return;
    }
    if (newPassword.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        phoneOrEmail: identifier.trim(),
        code,
        newPassword,
      });

      // ✅ Password বদলেছে → পুরানো session বাতিল
      fullLogout();

      setStep('done');
    } catch (e: any) {
      setError(getErrMsg(e) || 'Password reset ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-white flex flex-col items-center px-4 py-8 sm:py-12 overflow-y-auto">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] p-6 sm:p-8 border border-slate-100 my-auto">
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
                <Mail className="w-7 h-7 text-slate-700" />
              </div>
              <h1 className="text-[22px] font-black text-slate-900">
                Forgot Password?
              </h1>
              <p className="text-[13px] text-slate-500 mt-2 font-medium">
                আপনার ফোন নম্বর অথবা ইমেইল দিন। রিসেট কোড পাঠানো হবে।
              </p>
            </div>

            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:border-slate-400 transition-all overflow-hidden">
                  <div className="pl-4 pr-3 py-4">
                    <Mail className="w-5 h-5 text-slate-400" />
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
                className="w-full h-14 rounded-xl text-white text-[16px] font-bold bg-slate-900 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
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
                Reset Password
              </h1>
              <p className="text-[13px] text-slate-500 mt-2 font-medium">
                {maskedEmail
                  ? `কোড পাঠানো হয়েছে ${maskedEmail}-এ`
                  : 'ইমেইলে পাঠানো কোড দিন'}
              </p>
            </div>

            <form onSubmit={resetPassword} className="space-y-4">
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
                  New Password
                </label>
                <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:border-slate-400 transition-all overflow-hidden">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 placeholder:text-slate-400 outline-none px-4 pr-12"
                    required
                    minLength={6}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 p-2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[10px] font-medium text-slate-400">
                  কমপক্ষে ৬ অক্ষরের শক্তিশালী পাসওয়ার্ড দিন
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
                className="w-full h-14 rounded-xl text-white text-[16px] font-bold bg-slate-900 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Reset Password'
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('identify');
                  setCode('');
                  setNewPassword('');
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
              Password Reset!
            </h2>
            <p className="text-[14px] text-slate-500 mb-6 font-medium">
              নতুন পাসওয়ার্ড দিয়ে এখন লগইন করুন।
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