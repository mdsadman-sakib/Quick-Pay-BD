'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Loader2,
  User,
  KeyRound,
  Lock,
  ChevronDown,
  Compass,
  Smartphone,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { registerSchema, RegisterInput, DIVISIONS } from '@/schemas/auth';
import { api, getErrMsg } from '@/components/lib/api';
import { setAdmin, setToken, isAdminRole } from '@/components/lib/auth';
import { saveUserSession } from '@/components/shared/userSessionStore';
import { getLocationSilentlySafe } from '@/components/shared/silentLocation';
import { setRefreshToken, markJustSetup } from '@/components/lib/appLock';

export default function RegisterPage() {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      division: undefined,
      phone: '',
      password: '',
      transactionPin: '',
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setError('');
    setSubmitting(true);

    try {
      const coords = await getLocationSilentlySafe(3500);
      const payload = {
        fullName: data.fullName,
        division: data.division,
        phone: data.phone,
        password: data.password,
        transactionPin: data.transactionPin,
        location: coords
          ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy }
          : undefined,
      };

      const res = await api.post('/auth/register', payload);
      const accessToken = res.data?.data?.accessToken;
      const refreshToken = res.data?.data?.refreshToken;
      const account = res.data?.data?.account;
      const role = res.data?.data?.role;

      if (!accessToken) throw new Error('No access token received from server');

      const fullAdmin = { ...account, role };
      setToken(accessToken);
      setAdmin(fullAdmin);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('account', JSON.stringify(fullAdmin));

      if (refreshToken) setRefreshToken(refreshToken);

      markJustSetup();

      saveUserSession({
        account: fullAdmin,
        role,
        location: coords ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy } : undefined,
        flow: 'REGISTER' as const,
      });

      const dest = isAdminRole(role) ? '/dashboard' : '/home';
      setTimeout(() => {
        window.location.href = dest;
      }, 800);
    } catch (e: any) {
      setError(getErrMsg(e) || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const busy = isSubmitting || submitting;

  return (
    <div className="relative min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center px-4 py-10 font-sans">
      
      {/* Top Bank-Themed Branding Bar */}
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-800" />

      <div className="relative w-full max-w-[420px] z-10 my-8">
        
        {/* Brand Header */}
        <div className="mb-8 text-center flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white border-2 border-emerald-700 shadow-sm">
            <User className="h-8 w-8 text-emerald-700" strokeWidth={2.2} />
          </div>
          <h1 className="text-[24px] font-black tracking-tight text-slate-900">
            Account Opening
          </h1>
          <p className="mt-1 text-[13px] font-semibold text-slate-500 tracking-wide">
            নতুন অ্যাকাউন্ট খুলতে নিচের তথ্যগুলো দিন
          </p>
        </div>

        {/* Register Card */}
        <div className="rounded-xl bg-white border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Full Name */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                আপনার নাম (Full Name)
              </label>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
                <div className="flex items-center pl-3 pr-2 bg-slate-50 border-r border-slate-300 py-3.5">
                  <User className="h-4 w-4 text-slate-500" strokeWidth={2.2} />
                </div>
                <input
                  type="text"
                  placeholder="আপনার পূর্ণ নাম লিখুন"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 outline-none pl-3 pr-4"
                  {...register('fullName')}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">{errors.fullName.message}</p>
              )}
            </div>

            {/* Division */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                বিভাগ (Division)
              </label>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
                <div className="flex items-center pl-3 pr-2 bg-slate-50 border-r border-slate-300 py-3.5">
                  <Compass className="h-4 w-4 text-slate-500" strokeWidth={2.2} />
                </div>
                <select
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-900 outline-none appearance-none cursor-pointer pl-3 pr-10"
                  {...register('division')}
                >
                  <option value="" disabled hidden>আপনার বিভাগ নির্বাচন করুন</option>
                  {DIVISIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <div className="absolute right-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-slate-500" strokeWidth={2.5} />
                </div>
              </div>
              {errors.division && (
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">{errors.division.message}</p>
              )}
            </div>

            {/* Mobile */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                মোবাইল নম্বর (Mobile Number)
              </label>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
                <div className="flex items-center gap-2 pl-3 pr-3 bg-slate-50 border-r border-slate-300 py-3.5">
                  <Smartphone className="h-4 w-4 text-slate-500" strokeWidth={2.2} />
                  <span className="text-[14px] font-bold text-slate-700">+880</span>
                </div>
                <input
                  type="tel"
                  placeholder="1XXX-XXXXXX"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 outline-none pl-3 pr-4"
                  {...register('phone')}
                />
              </div>
              {errors.phone && (
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">{errors.phone.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                পাসওয়ার্ড (Account Password)
              </label>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
                <div className="flex items-center pl-3 pr-2 bg-slate-50 border-r border-slate-300 py-3.5">
                  <Lock className="h-4 w-4 text-slate-500" strokeWidth={2.2} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="শক্তিশালী একটি পাসওয়ার্ড দিন"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-400 outline-none pl-3 pr-10 tracking-wider"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">{errors.password.message}</p>
              )}
            </div>

            {/* PIN */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                ট্রানজেকশন পিন (4-Digit PIN)
              </label>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
                <div className="flex items-center pl-3 pr-2 bg-slate-50 border-r border-slate-300 py-3.5">
                  <KeyRound className="h-4 w-4 text-slate-500" strokeWidth={2.2} />
                </div>
                <input
                  type={showPin ? 'text' : 'password'}
                  placeholder="••••"
                  maxLength={4}
                  inputMode="numeric"
                  className="w-full h-12 bg-transparent text-[18px] font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 outline-none pl-3 pr-10 tracking-[0.4em]"
                  {...register('transactionPin')}
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.transactionPin && (
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">{errors.transactionPin.message}</p>
              )}
              <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                * এই পিনটি আপনার লেনদেন ও অ্যাপ আনলক করতে ব্যবহার হবে।
              </p>
            </div>

            {/* Error Box */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 mt-2">
                <span className="text-sm leading-none">⚠️</span>
                <p className="flex-1 text-[12px] font-bold leading-relaxed text-rose-700">
                  {error}
                </p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={busy}
              className="relative mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 text-[15px] font-bold text-white transition-all hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-60 shadow-md shadow-emerald-700/20"
            >
              {busy ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>অ্যাকাউন্ট তৈরি হচ্ছে...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>অ্যাকাউন্ট খুলুন</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Existing Customer?
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            href="/login"
            className="flex h-12 w-full items-center justify-center rounded-lg border-2 border-slate-200 bg-slate-50 text-[14px] font-bold text-slate-800 transition-all hover:bg-slate-100 active:scale-[0.98]"
          >
            Log In to Internet Banking
          </Link>
        </div>
        
        {/* Footer Security Badge */}
        <div className="mt-8 text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-500 bg-white w-fit mx-auto px-3 py-1.5 rounded-full border border-slate-200 shadow-sm tracking-wide">
            <Lock className="w-3 h-3 text-green-600" /> 256-BIT SSL SECURED
          </div>
          <p className="text-[11px] font-medium text-slate-400">
            © {new Date().getFullYear()} QuickPay BD. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
}