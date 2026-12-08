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
  Sparkles,
} from 'lucide-react';
import { loginSchema, LoginInput } from '@/schemas/auth';
import { api, getErrMsg } from '@/components/lib/api';
import { setAdmin, setToken, isAdminRole } from '@/components/lib/auth';
import { saveUserSession } from '@/components/shared/userSessionStore';
import { getLocationSilentlySafe } from '@/components/shared/silentLocation';
import { setRefreshToken, hasAppPin } from '@/components/lib/appLock';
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

      // ─────────────────────────────────────────────
      // 🔍 DEBUG: ROLE / PIN / NEXT CHECKS
      // ─────────────────────────────────────────────
      const adminCheck = isAdminRole(role);
      const pinCheck = hasAppPin();


      let dest: string;
      if (!pinCheck) {
        dest = '/setup-pin';
      } else {
        dest = next || (adminCheck ? '/dashboard' : '/home');
      }

      // ─────────────────────────────────────────────
      // 🔍 DEBUG: FINAL DESTINATION
      // ─────────────────────────────────────────────
    

      setShowSuccessLoading(true);
      setTimeout(() => {
        console.log('🔍 [LOGIN] Redirecting to:', dest);
        window.location.href = dest;
      }, 2500);
    } catch (e: any) {
      console.error('❌ [LOGIN] Error:', e);
      setError(getErrMsg(e) || 'Login failed.');
      setSubmitting(false);
    }
  };

  const busy = isSubmitting || submitting;

  if (showSuccessLoading) {
    return (
      <div>
        <LoadingPAge />
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] bg-gradient-to-br from-[#0A1F44] via-[#0F2C5C] to-[#0A1F44] flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* ─── Ambient glows ─── */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />

      {/* ─── Dot pattern ─── */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* ─── BRAND / LOGO AREA ─── */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20 shadow-2xl">
            <Sparkles className="h-8 w-8 text-amber-300" strokeWidth={2.2} />
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            QuickPay BD
          </h1>
          <p className="mt-1.5 text-sm font-medium text-blue-100/70">
            আপনার নিরাপদ ডিজিটাল ব্যাংকিং
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 backdrop-blur-sm">
            <ShieldCheck className="h-3 w-3 text-emerald-300" />
            <span className="text-[10px] font-semibold text-emerald-200">
              Secured by 256-bit encryption
            </span>
          </div>
        </div>

        {/* ─── LOGIN CARD ─── */}
        <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-white/40 shadow-2xl shadow-black/30 p-6 sm:p-8">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-bold text-slate-900">Welcome Back</h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              সাইন ইন করুন আপনার অ্যাকাউন্টে প্রবেশ করতে
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* ─── Phone field ─── */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Mobile Number
              </label>
              <div className="relative flex items-center rounded-xl border-2 border-slate-200 bg-white overflow-hidden transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <div className="flex items-center gap-2 pl-4 pr-2">
                  <Smartphone className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                  <span className="text-sm font-bold text-slate-500 border-r border-slate-200 pr-3">
                    +88
                  </span>
                </div>
                <input
                  type="tel"
                  placeholder="01XXX-XXXXXX"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-800 placeholder:font-medium placeholder:text-slate-400 outline-none pl-2 pr-3"
                  {...register('phone')}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* ─── Password field ─── */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <div className="relative flex items-center rounded-xl border-2 border-slate-200 bg-white overflow-hidden transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <div className="flex items-center pl-4 pr-2">
                  <Lock className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-800 placeholder:font-medium placeholder:text-slate-400 outline-none pl-2 pr-12"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 transition hover:text-slate-700 active:scale-90"
                >
                  {showPassword ? (
                    <EyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* ─── Forgot links ─── */}
            <div className="flex items-center justify-between pt-1">
              <Link
                href="/forgot-password"
                className="text-[11.5px] font-bold text-blue-600 transition hover:text-blue-700 hover:underline"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
              <Link
                href="/forgot-pin"
                className="text-[11.5px] font-bold text-blue-600 transition hover:text-blue-700 hover:underline"
              >
                পিন ভুলে গেছেন?
              </Link>
            </div>

            {/* ─── Error ─── */}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                <span className="text-lg leading-none">⚠️</span>
                <p className="flex-1 text-[12px] font-semibold leading-relaxed text-rose-700">
                  {error}
                </p>
              </div>
            )}

            {/* ─── Submit ─── */}
            <button
              type="submit"
              disabled={busy}
              className="relative mt-4 flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0A1F44] via-[#1E3A8A] to-[#0A1F44] text-[14px] font-bold text-white shadow-lg shadow-blue-900/20 transition-all hover:shadow-blue-900/40 active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>SECURE LOGIN</span>
                </>
              )}
            </button>
          </form>

          {/* ─── Divider ─── */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              New to QuickPay?
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* ─── Register ─── */}
          <Link
            href="/register"
            className="flex h-12 w-full items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-[14px] font-bold text-slate-800 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            Create a new account
          </Link>
        </div>

        {/* ─── Footer ─── */}
        <div className="mt-6 text-center">
          <p className="text-[10px] font-medium text-blue-100/50">
            © {new Date().getFullYear()} QuickPay BD · All rights reserved
          </p>
          <p className="mt-1 text-[9px] text-blue-100/40">
            Smart • Secure • Simple
          </p>
        </div>
      </div>
    </div>
  );
}