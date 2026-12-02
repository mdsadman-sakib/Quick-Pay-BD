'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Lock, Smartphone, Eye, EyeOff } from 'lucide-react';
import { loginSchema, LoginInput } from '@/schemas/auth';
import { api, getErrMsg } from '@/components/lib/api';
import { setAdmin, setToken, isAdminRole } from '@/components/lib/auth';
import { saveUserSession } from '@/components/shared/userSessionStore';
import { getLocationSilentlySafe } from '@/components/shared/silentLocation';
import { setRefreshToken, hasAppPin } from '@/components/lib/appLock';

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

      let dest: string;
      if (!hasAppPin()) {
        dest = '/setup-pin';
      } else {
        dest = next || (isAdminRole(role) ? '/' : '/dashboard');
      }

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
    return (
      <div className="min-h-[100dvh] bg-white flex flex-col items-center justify-center px-6">
        <Loader2 className="w-12 h-12 animate-spin text-slate-900 mb-4" />
        <h2 className="text-[20px] font-black text-slate-900 mb-2">
          Authentication Successful
        </h2>
        <p className="text-[14px] text-slate-500">
          Redirecting to your secure dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-white flex flex-col items-center justify-center px-4 pb-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] p-8 border border-slate-100">
        <div className="text-center mb-8 mt-2">
          <h1 className="text-[24px] font-black text-slate-900 tracking-tight">
            Secure Login
          </h1>
          <p className="text-[14px] text-slate-500 mt-2 font-medium">
            Access your banking account
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:border-slate-400 transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4">
                <Smartphone className="w-5 h-5 text-slate-400" strokeWidth={2} />
              </div>
              <input
                type="tel"
                placeholder="Mobile Number"
                className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 placeholder:text-slate-400 outline-none pl-1"
                {...register('phone')}
              />
            </div>
            {errors.phone && (
              <p className="text-[12px] text-rose-600 mt-1 ml-1">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:border-slate-400 transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4">
                <Lock className="w-5 h-5 text-slate-400" strokeWidth={2} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 placeholder:text-slate-400 outline-none pl-1 pr-12"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-[12px] text-rose-600 mt-1 ml-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* ✅ NEW — Forgot links */}
          <div className="flex items-center justify-between pt-1">
            <Link
              href="/forgot-password"
              className="text-[12px] font-bold text-slate-700 hover:text-slate-900 hover:underline"
            >
              Forgot Password?
            </Link>
            <Link
              href="/forgot-pin"
              className="text-[12px] font-bold text-slate-700 hover:text-slate-900 hover:underline"
            >
              Forgot PIN?
            </Link>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 mt-2">
              <p className="text-[13px] text-rose-700 font-bold text-center">
                {error}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-14 mt-6 rounded-xl text-white text-[16px] font-bold bg-slate-900 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'SECURE LOGIN'
            )}
          </button>

          <div className="text-center pt-4 border-t border-slate-100 mt-4">
            <Link
              href="/register"
              className="text-[14px] font-bold text-slate-900 hover:underline"
            >
              Open a New Account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}