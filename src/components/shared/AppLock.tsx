'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  hasAppPin,
  getRefreshToken,
  verifyAppPin,
  setRefreshToken,
  fullLogout,
  isPinTokenValid,
  setPinToken,
  consumeJustSetup,
  shouldShowWelcome,
  markWelcomeShown,
  markRateModalPending,
} from '@/components/lib/appLock';
import { api } from '@/components/lib/api';
import { subscribeToPush } from '@/components/lib/push';
import { getToken, setToken } from '@/components/lib/auth';
import { Loader2, ShieldCheck } from 'lucide-react';
import Loading from '@/app/loading';

const PUBLIC_ROUTES = ['/login', '/register'];
const SPLASH_MS = 1200;
const WELCOME_MS = 1800;
const MAX_ATTEMPTS = 5;
const PIN_SESSION_MS = 12 * 60 * 60 * 1000; // 12h

export function AppLock({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [splashDone, setSplashDone] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [unlocking, setUnlocking] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [userName, setUserName] = useState('User');
  const [userPhone, setUserPhone] = useState('');

  const justSetupConsumed = useRef(false);
  const lastRedirect = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const attemptsRef = useRef(0);
  const busyRef = useRef(false);

  const isPublic = PUBLIC_ROUTES.some((p) => pathname?.startsWith(p));

  /* ---------------- Account info ---------------- */
  useEffect(() => {
    try {
      const acc = JSON.parse(localStorage.getItem('account') || '{}');
      if (acc.fullName) setUserName(acc.fullName);
      if (acc.phone) setUserPhone(acc.phone);
    } catch {
      /* ignore */
    }
  }, [locked]);

  /* ---------------- Splash ---------------- */
  useEffect(() => {
    if (sessionStorage.getItem('splash_seen')) {
      setSplashDone(true);
      return;
    }
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem('splash_seen', '1');
      } catch {
        /* ignore */
      }
      setSplashDone(true);
    }, SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  /* ---------------- Session check ---------------- */
  useEffect(() => {
    if (!splashDone) return;

    if (isPublic) {
      setLocked(false);
      lastRedirect.current = null;
      setSessionChecked(true);
      return;
    }

    const hasPin = hasAppPin();
    const hasSession = !!getRefreshToken(); // access token lagbe na
    const pinValid = isPinTokenValid();

    let justSetup = false;
    if (!justSetupConsumed.current) {
      justSetup = consumeJustSetup();
      justSetupConsumed.current = true;
    }

    if (!hasSession) {
      setLocked(false);
      if (pathname !== '/login' && lastRedirect.current !== '/login') {
        lastRedirect.current = '/login';
        router.replace('/login');
      }
      setSessionChecked(true);
      return;
    }

    if (justSetup) {
      setPinToken('ok', Date.now() + PIN_SESSION_MS);
      setLocked(false);
      lastRedirect.current = null;
      if (shouldShowWelcome()) setShowWelcome(true);
      setSessionChecked(true);
      return;
    }

    if (!hasPin || pinValid) {
      setLocked(false);
      lastRedirect.current = null;
      setSessionChecked(true);
      return;
    }

    setLocked(true);
    lastRedirect.current = null;
    setSessionChecked(true);
  }, [splashDone, isPublic, pathname, router]);

  /* ---------------- Welcome timer ---------------- */
  useEffect(() => {
    if (!showWelcome) return;
    const t = setTimeout(() => {
      setShowWelcome(false);
      markWelcomeShown();
    }, WELCOME_MS);
    return () => clearTimeout(t);
  }, [showWelcome]);

  /* ---------------- Visibility lock ---------------- */
  useEffect(() => {
    if (isPublic) return;

    const onVisibility = () => {
      if (!document.hidden) return;
      if (locked) return; // ইতিমধ্যে lock screen-এ, typed PIN নষ্ট করো না
      if (hasAppPin() && !isPinTokenValid()) {
        setLocked(true);
        setPin('');
        setError('');
        setAttempts(0);
        attemptsRef.current = 0;
        setLoading(false);
        setUnlocking(false);
        busyRef.current = false;
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isPublic, locked]);

  /* ---------------- Push ---------------- */
  useEffect(() => {
    if (isPublic || locked || showWelcome) return;
    try {
      const account = JSON.parse(localStorage.getItem('account') || '{}');
      const role = ['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(account.role)
        ? 'ADMIN'
        : 'USER';
      subscribeToPush(role).catch((e) =>
        console.warn('[push] failed:', e?.message)
      );
    } catch {
      /* ignore */
    }
  }, [locked, isPublic, showWelcome]);

  /* ---------------- Unlock ---------------- */
  const doUnlock = useCallback(
    async (entered: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setLoading(true);
      setError('');

      let ok = false;
      try {
        ok = await verifyAppPin(entered);
      } catch (e) {
        console.error('[unlock] PIN verify threw:', e);
        setLoading(false);
        setPin('');
        setError('পিন যাচাই করা যায়নি। আবার চেষ্টা করুন।');
        busyRef.current = false;
        return;
      }

      if (!ok) {
        const next = attemptsRef.current + 1;
        attemptsRef.current = next;
        setAttempts(next);
        setPin('');
        if (next >= MAX_ATTEMPTS) {
          fullLogout();
          router.replace('/login');
          return;
        }
        setError(`ভুল পিন। আর ${MAX_ATTEMPTS - next} বার চেষ্টা করতে পারবেন।`);
        setLoading(false);
        busyRef.current = false;
        inputRef.current?.focus();
        return;
      }

      setUnlocking(true);
      const rt = getRefreshToken();
      if (!rt) {
        console.warn('[unlock] no refresh token — logging out');
        fullLogout();
        router.replace('/login');
        return;
      }

      try {
        const res = await api.post('/auth/refresh', {
          refreshToken: rt,
          refresh_token: rt,
        });

        const data = res.data?.data ?? res.data ?? {};
        const accessToken = data.accessToken || data.access_token;
        const newRefresh = data.refreshToken || data.refresh_token;

        if (!accessToken) {
          console.error('[unlock] refresh missing accessToken:', res.data);
          throw new Error('Access token missing');
        }

        setToken(accessToken);
        if (newRefresh) setRefreshToken(newRefresh);

        setPinToken('ok', Date.now() + PIN_SESSION_MS);
        markRateModalPending();

        setPin('');
        attemptsRef.current = 0;
        setAttempts(0);
        setLocked(false);
        setUnlocking(false);
        setLoading(false);
        busyRef.current = false;
        if (shouldShowWelcome()) setShowWelcome(true);
      } catch (err: unknown) {
        const e = err as {
          response?: { status?: number; data?: unknown };
          message?: string;
        };
        console.error(
          '[unlock] refresh failed:',
          e?.response?.status,
          e?.response?.data,
          e?.message
        );
        setUnlocking(false);
        setLoading(false);
        setPin('');
        busyRef.current = false;
        fullLogout();
        router.replace('/login');
      }
    },
    [router]
  );

  /* ---------------- Input ---------------- */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (loading || unlocking) return;
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 4) {
      setPin(val);
      if (val.length === 4) {
        setTimeout(() => doUnlock(val), 150);
      }
    }
  };

  /* ---------------- Splash render ---------------- */
  if (!splashDone || !sessionChecked) {
    return (
      <div>
       <Loading />
      </div>
    );
  }

  /* ---------------- Lock screen ---------------- */
  if (locked && !isPublic) {
    return (
      <div
        className="fixed inset-0 z-[9997] min-h-[100dvh] overflow-y-auto bg-white flex flex-col"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="flex-1 w-full max-w-md mx-auto px-6 pt-12 flex flex-col">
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
            পিন দিয়ে লগইন করুন।
          </p>

          <div className="relative flex justify-center gap-3 mb-8">
            <input
              ref={inputRef}
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              value={pin}
              onChange={handleInputChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-text z-20"
              autoFocus
              disabled={loading || unlocking}
            />

            {[0, 1, 2, 3].map((i) => {
              const isFilled = pin.length > i;
              const isActive = pin.length === i;
              const hasError = !!error;
              return (
                <div
                  key={i}
                  className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center text-3xl font-bold transition-all duration-200 z-10 ${
                    hasError
                      ? 'border-rose-500 bg-rose-50'
                      : isFilled || isActive
                      ? 'border-[#0F766E]'
                      : 'border-slate-300'
                  } ${
                    isActive && !hasError ? 'ring-4 ring-[#0F766E]/20' : ''
                  }`}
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
            {(loading || unlocking) && (
              <div className="flex items-center justify-center gap-2 mt-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#0F766E]" />
                <span className="text-[13px] font-bold text-[#0F766E]">
                  {unlocking ? 'আনলক করা হচ্ছে...' : 'পিন যাচাই করা হচ্ছে...'}
                </span>
              </div>
            )}
          </div>

          <div className="text-center mt-6">
            <p className="text-[15px] font-semibold text-slate-600">
              পিন ভুলে গিয়েছেন?{' '}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fullLogout();
                  router.replace('/login');
                }}
                className="text-[#0F766E] font-bold hover:underline"
              >
                Click Now
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- Welcome ---------------- */
  if (showWelcome) {
    return (
      <div className="fixed inset-0 z-[9998] min-h-[100dvh] bg-white flex flex-col items-center justify-center px-5">
        <div className="relative z-10 w-full max-w-[400px] flex flex-col items-center text-center">
          <div
            className="w-[100px] h-[100px] rounded-[30px] bg-slate-50 border border-slate-100 flex items-center justify-center shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] mb-8"
            style={{
              animation: 'welcomePop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <ShieldCheck
              className="w-12 h-12 text-[#0F766E]"
              strokeWidth={1.7}
            />
          </div>
          <div className="w-full bg-white rounded-[30px] p-7 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] border border-slate-100">
            <h1 className="text-[27px] font-black text-slate-900 tracking-tight">
              Welcome Back!
            </h1>
            <p className="text-[13px] text-slate-500 mt-3 leading-relaxed font-medium">
              Your secure wallet is ready. Enjoy a simple and secure banking
              experience.
            </p>
            <div className="mt-8 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0F766E]"
                style={{
                  animation: `progressFill ${WELCOME_MS}ms ease-in-out forwards`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}