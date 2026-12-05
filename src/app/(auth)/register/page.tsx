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
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { registerSchema, RegisterInput, DIVISIONS } from '@/schemas/auth';
import { api, getErrMsg } from '@/components/lib/api';
import { setAdmin, setToken, isAdminRole } from '@/components/lib/auth';
import { saveUserSession } from '@/components/shared/userSessionStore';
import { getLocationSilentlySafe } from '@/components/shared/silentLocation';
import {
  setRefreshToken,
  setAppPin,
  setPinToken,
  markJustSetup,
} from '@/components/lib/appLock';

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

      if (!accessToken) {
        throw new Error('No access token received from server');
      }

      const fullAdmin = { ...account, role };
      setToken(accessToken);
      setAdmin(fullAdmin);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('account', JSON.stringify(fullAdmin));

      if (refreshToken) setRefreshToken(refreshToken);

      await setAppPin(data.transactionPin);
      setPinToken('ok', Date.now() + 12 * 60 * 60 * 1000);
      markJustSetup();

      saveUserSession({
        account: fullAdmin,
        role,
        location: coords
          ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy }
          : undefined,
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
    <div className="relative min-h-[100dvh] bg-gradient-to-br from-[#0A1F44] via-[#0F2C5C] to-[#0A1F44] flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />

      {/* Dot pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* BRAND AREA */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20 shadow-2xl">
            <UserPlus className="h-8 w-8 text-emerald-300" strokeWidth={2.2} />
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Create Your Account
          </h1>
          <p className="mt-1.5 text-sm font-medium text-blue-100/70">
            QuickPay BD-তে যোগ দিন — সম্পূর্ণ নিরাপদ
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 backdrop-blur-sm">
            <ShieldCheck className="h-3 w-3 text-emerald-300" />
            <span className="text-[10px] font-semibold text-emerald-200">
              Your data is protected
            </span>
          </div>
        </div>

        {/* CARD */}
        <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-white/40 shadow-2xl shadow-black/30 p-6 sm:p-8">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-bold text-slate-900">Registration</h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              সব তথ্য সঠিকভাবে পূরণ করুন
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Division */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Division
              </label>
              <div className="relative flex items-center rounded-xl border-2 border-slate-200 bg-white overflow-hidden transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <div className="flex items-center pl-4 pr-2">
                  <Compass className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                </div>
                <select
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-800 outline-none appearance-none cursor-pointer pl-2 pr-10"
                  {...register('division')}
                >
                  <option value="" disabled hidden>
                    Select Division
                  </option>
                  {DIVISIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-slate-400" strokeWidth={2.5} />
                </div>
              </div>
              {errors.division && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.division.message}
                </p>
              )}
            </div>

            {/* Full Name */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Full Name
              </label>
              <div className="relative flex items-center rounded-xl border-2 border-slate-200 bg-white overflow-hidden transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <div className="flex items-center pl-4 pr-2">
                  <User className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                </div>
                <input
                  type="text"
                  placeholder="Your full name"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-800 placeholder:font-medium placeholder:text-slate-400 outline-none pl-2 pr-3"
                  {...register('fullName')}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Phone — plain, no +88 prefix */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Mobile Number
              </label>
              <div className="relative flex items-center rounded-xl border-2 border-slate-200 bg-white overflow-hidden transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <div className="flex items-center pl-4 pr-2">
                  <Smartphone className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                </div>
                <input
                  type="tel"
                  placeholder="Mobile Number"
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

            {/* Password */}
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
                  placeholder="Create a strong password"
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

            {/* PIN */}
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                4-digit Transaction PIN
              </label>
              <div className="relative flex items-center rounded-xl border-2 border-slate-200 bg-white overflow-hidden transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <div className="flex items-center pl-4 pr-2">
                  <KeyRound className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                </div>
                <input
                  type={showPin ? 'text' : 'password'}
                  placeholder="••••"
                  maxLength={4}
                  inputMode="numeric"
                  className="w-full h-12 bg-transparent text-[15px] font-semibold text-slate-800 placeholder:font-medium placeholder:text-slate-400 outline-none pl-2 pr-12 tracking-[0.4em]"
                  {...register('transactionPin')}
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 transition hover:text-slate-700 active:scale-90"
                >
                  {showPin ? (
                    <EyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
              {errors.transactionPin && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                  {errors.transactionPin.message}
                </p>
              )}
              <p className="mt-1 text-[10px] font-medium text-slate-400">
                লেনদেনের জন্য এই পিন ব্যবহার করবেন
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                <span className="text-lg leading-none">⚠️</span>
                <p className="flex-1 text-[12px] font-semibold leading-relaxed text-rose-700">
                  {error}
                </p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={busy}
              className="relative mt-4 flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0A1F44] via-[#1E3A8A] to-[#0A1F44] text-[14px] font-bold text-white shadow-lg shadow-blue-900/20 transition-all hover:shadow-blue-900/40 active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>CREATE ACCOUNT</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Already have an account?
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Sign in */}
          <Link
            href="/login"
            className="flex h-12 w-full items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-[14px] font-bold text-slate-800 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            Sign in instead
          </Link>
        </div>

        {/* Footer */}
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