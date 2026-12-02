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

  // ✅ Password এবং PIN দেখার জন্য state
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

      // ✅ await যোগ করা হয়েছে — PIN সেভ হওয়া নিশ্চিত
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
    <div className="min-h-[100dvh] bg-white flex flex-col items-center pt-10 px-4 pb-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] p-8 border border-slate-100">
        <div className="text-center mb-8 mt-2">
          <h1 className="text-[24px] font-black text-slate-900 tracking-tight">
            Open an Account
          </h1>
          <p className="text-[14px] text-slate-500 mt-2 font-medium">
            Secure & trusted banking
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Division */}
          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] focus-within:border-slate-400 focus-within:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4 flex items-center justify-center">
                <Compass className="w-5 h-5 text-slate-400" strokeWidth={2} />
              </div>
              <select
                className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 outline-none appearance-none cursor-pointer pl-1"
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
              <div className="pr-4 pl-2 flex items-center justify-center pointer-events-none">
                <ChevronDown
                  className="w-5 h-5 text-slate-400"
                  strokeWidth={2.5}
                />
              </div>
            </div>
            {errors.division && (
              <p className="text-[12px] text-rose-600 mt-1 ml-1">
                {errors.division.message}
              </p>
            )}
          </div>

          {/* Full Name */}
          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] focus-within:border-slate-400 focus-within:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4 flex items-center justify-center">
                <User className="w-5 h-5 text-slate-400" strokeWidth={2} />
              </div>
              <input
                type="text"
                placeholder="Full Name"
                className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 placeholder:text-slate-400 outline-none pl-1"
                {...register('fullName')}
              />
            </div>
            {errors.fullName && (
              <p className="text-[12px] text-rose-600 mt-1 ml-1">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] focus-within:border-slate-400 focus-within:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4 flex items-center justify-center">
                <Smartphone
                  className="w-5 h-5 text-slate-400"
                  strokeWidth={2}
                />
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

          {/* Password with Eye Icon */}
          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] focus-within:border-slate-400 focus-within:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4 flex items-center justify-center">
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
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 transition-colors"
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

          {/* PIN with Eye Icon */}
          <div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] focus-within:border-slate-400 focus-within:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] transition-all overflow-hidden">
              <div className="pl-4 pr-3 py-4 flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-slate-400" strokeWidth={2} />
              </div>
              <input
                type={showPin ? 'text' : 'password'}
                placeholder="4-digit Transaction PIN"
                maxLength={4}
                className="w-full h-14 bg-transparent text-[15px] font-semibold text-slate-700 placeholder:text-slate-400 outline-none pl-1 pr-12 tracking-widest"
                {...register('transactionPin')}
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 transition-colors"
              >
                {showPin ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            {errors.transactionPin && (
              <p className="text-[12px] text-rose-600 mt-1 ml-1">
                {errors.transactionPin.message}
              </p>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 mt-2">
              <p className="text-[13px] text-rose-700 font-bold text-center">
                {error}
              </p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={busy}
            className="w-full h-14 mt-6 rounded-xl text-white text-[16px] font-bold bg-slate-900 hover:bg-slate-800 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.4)] active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2 tracking-wide"
          >
            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'CREATE ACCOUNT'
            )}
          </button>

          <div className="text-center pt-4 border-t border-slate-100 mt-4">
            <p className="text-[14px] text-slate-600 font-medium">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-bold text-slate-900 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}