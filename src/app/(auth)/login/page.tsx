'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Loader2,
  Lock,
  Smartphone,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Fingerprint,
} from 'lucide-react';
import { loginSchema, LoginInput } from '@/schemas/auth';
import { api, getErrMsg } from '@/components/lib/api';
import { setAdmin, setToken, isAdminRole } from '@/components/lib/auth';
import { saveUserSession } from '@/components/shared/userSessionStore';
import { getLocationSilentlySafe } from '@/components/shared/silentLocation';
import { setRefreshToken } from '@/components/lib/appLock';
import LoadingPAge from '@/components/shared/LoadingPAge';

export default function LoginPage() {
  const params = useSearchParams();
  const next = params.get('next');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessLoading, setShowSuccessLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setError('');
    setSubmitting(true);

    try {
      const coords = await getLocationSilentlySafe(3500);
      const payload = {
        phone: data.phone,
        password: data.password,
        location: coords
          ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy }
          : undefined,
      };

      const res = await api.post('/auth/login', payload);

      const role = res.data.data.role;
      const account = res.data.data.account;
      const accessToken = res.data.data.accessToken;
      const refreshToken = res.data.data.refreshToken;

      const fullAdmin = { ...account, role };
      setToken(accessToken);
      setAdmin(fullAdmin);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('account', JSON.stringify(fullAdmin));
      if (refreshToken) setRefreshToken(refreshToken);

      saveUserSession({
        account: fullAdmin,
        role,
        location: coords
          ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy }
          : undefined,
        flow: 'LOGIN',
      });

      const adminCheck = isAdminRole(role);
      const dest = next || (adminCheck ? '/dashboard' : '/home');

      setShowSuccessLoading(true);
      setTimeout(() => {
        window.location.href = dest;
      }, 2500);
    } catch (e: any) {
      setError(getErrMsg(e) || 'Login failed.');
      setSubmitting(false);
    }
  };

  const busy = isSubmitting || submitting;

  if (showSuccessLoading) {
    return <div><LoadingPAge /></div>;
  }

  return (
    <div className="relative min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center px-4 py-10 font-sans">
      
      {/* Top Bank-Themed Branding Bar */}
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-900 via-blue-700 to-blue-900" />

      <div className="relative w-full max-w-[400px] z-10">
        
        {/* Brand Header */}
        <div className="mb-10 text-center flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white border-2 border-blue-900 shadow-sm">
            <ShieldCheck className="h-8 w-8 text-blue-900" strokeWidth={2.2} />
          </div>
          <h1 className="text-[26px] font-black tracking-tight text-slate-900">
            QuickPay <span className="text-blue-900">BD</span>
          </h1>
          <p className="mt-1 text-[13px] font-semibold text-slate-500 uppercase tracking-widest">
            Secure Internet Banking
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-xl bg-white border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8">
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h2 className="text-[20px] font-bold text-slate-900">Log In</h2>
            <p className="mt-1 text-[13px] font-medium text-slate-500">
              আপনার অ্যাকাউন্টে প্রবেশ করতে তথ্য দিন
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Phone Field */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                মোবাইল নম্বর (Mobile Number)
              </label>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-blue-900 focus-within:ring-2 focus-within:ring-blue-900/20">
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
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[12px] font-bold text-slate-600 uppercase tracking-wide">
                  পাসওয়ার্ড (Password)
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-bold text-blue-900 hover:underline"
                >
                  পাসওয়ার্ড ভুলে গেছেন?
                </Link>
              </div>
              <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden transition-all focus-within:border-blue-900 focus-within:ring-2 focus-within:ring-blue-900/20">
                <div className="flex items-center pl-3 pr-2 bg-slate-50 border-r border-slate-300 py-3.5">
                  <Lock className="h-4 w-4 text-slate-500" strokeWidth={2.2} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="আপনার পাসওয়ার্ড দিন"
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
                <p className="mt-1.5 text-[12px] font-semibold text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* PIN Link */}
            <div className="flex justify-end pt-1">
               <Link
                href="/forgot-pin"
                className="text-[11px] font-bold text-slate-600 hover:text-blue-900 flex items-center gap-1.5 transition-colors"
              >
                <Fingerprint className="w-3.5 h-3.5" /> পিন ভুলে গেছেন?
              </Link>
            </div>

            {/* Error Box */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3">
                <span className="text-sm leading-none">⚠️</span>
                <p className="flex-1 text-[12px] font-bold leading-relaxed text-rose-700">
                  {error}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={busy}
              className="relative mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-900 text-[15px] font-bold text-white transition-all hover:bg-blue-800 active:scale-[0.98] disabled:opacity-60 shadow-md shadow-blue-900/20"
            >
              {busy ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>যাচাই করা হচ্ছে...</span>
                </>
              ) : (
                <>
                  <span>লগইন করুন</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              New to QuickPay?
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            href="/register"
            className="flex h-12 w-full items-center justify-center rounded-lg border-2 border-slate-200 bg-slate-50 text-[14px] font-bold text-slate-800 transition-all hover:bg-slate-100 active:scale-[0.98]"
          >
            নতুন অ্যাকাউন্ট খুলুন
          </Link>
        </div>

        {/* Footer */}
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