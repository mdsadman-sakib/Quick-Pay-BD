'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  getRefreshToken,
  setRefreshToken,
  fullLogout,
  isPinTokenValid,
  setPinToken,
  clearPinToken,
  consumeJustSetup,
  shouldShowWelcome,
  markWelcomeShown,
  markRateModalPending,
  verifyPinOnServer,
} from '@/components/lib/appLock';
import { api } from '@/components/lib/api';
import { subscribeToPush } from '@/components/lib/push';
import { setToken } from '@/components/lib/auth';
import { Loader2, ShieldCheck, Lock } from 'lucide-react';
import Loading from '@/app/loading';

const PUBLIC_ROUTES = [
  '/login',
  '/register',
  '/forgot-pin',
  '/forgot-password',
];

const SPLASH_MS = 1200;
const WELCOME_MS = 1800;
const MAX_ATTEMPTS = 5;
const PIN_SESSION_MS = 12 * 60 * 60 * 1000;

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
  const lockedRef = useRef(false);
  const unlockGraceRef = useRef(0);
  const isPublicRef = useRef(false);

  const isPublic = PUBLIC_ROUTES.some((p) => pathname?.startsWith(p));
  isPublicRef.current = isPublic;

  /* ---------------- Lock helper ---------------- */
  const lockNow = useCallback(() => {
    if (isPublicRef.current) return;
    if (!getRefreshToken()) return;
    if (lockedRef.current) return;

    lockedRef.current = true;
    setLocked(true);
    setPin('');
    setError('');
    setAttempts(0);
    attemptsRef.current = 0;
    setLoading(false);
    setUnlocking(false);
    busyRef.current = false;
    clearPinToken();
  }, []);

  /* ---------------- Account info ---------------- */
  useEffect(() => {
    try {
      const acc = JSON.parse(localStorage.getItem('account') || '{}');
      if (acc.fullName) setUserName(acc.fullName);
      if (acc.phone) setUserPhone(acc.phone);
    } catch {}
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
      } catch {}
      setSplashDone(true);
    }, SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  /* ---------------- Session check ---------------- */
  useEffect(() => {
    if (!splashDone) return;

    if (isPublic) {
      lockedRef.current = false;
      setLocked(false);
      lastRedirect.current = null;
      setSessionChecked(true);
      return;
    }

    const hasSession = !!getRefreshToken();
    const pinValid = isPinTokenValid();

    let justSetup = false;
    if (!justSetupConsumed.current) {
      justSetup = consumeJustSetup();
      justSetupConsumed.current = true;
    }

    if (!hasSession) {
      lockedRef.current = false;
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
      unlockGraceRef.current = Date.now() + 3000;
      lockedRef.current = false;
      setLocked(false);
      lastRedirect.current = null;
      if (shouldShowWelcome()) setShowWelcome(true);
      setSessionChecked(true);
      return;
    }

    if (pinValid) {
      lockedRef.current = false;
      setLocked(false);
      lastRedirect.current = null;
      setSessionChecked(true);
      return;
    }

    lockedRef.current = true;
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

  /* ---------------- LOCK ON LEAVE ---------------- */
  useEffect(() => {
    if (isPublic) return;
    if (!splashDone || !sessionChecked) return;

    const onVisibility = () => {
      if (document.hidden) lockNow();
    };

    const onBlur = () => {
      if (Date.now() < unlockGraceRef.current) return;
      lockNow();
    };

    const onPageHide = () => {
      lockNow();
    };

    const onPopState = () => {
      lockNow();
    };

    const onFreeze = () => {
      lockNow();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('popstate', onPopState);
    document.addEventListener('freeze', onFreeze as any);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('freeze', onFreeze as any);
    };
  }, [isPublic, splashDone, sessionChecked, lockNow]);

  /* ---------------- Push ---------------- */
  useEffect(() => {
    if (isPublic || locked || showWelcome) return;
    try {
      const account = JSON.parse(localStorage.getItem('account') || '{}');
      const role = ['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(account.role)
        ? 'ADMIN'
        : 'USER';
      subscribeToPush(role).catch((e) =>
        console.warn('[push] failed:', e?.message),
      );
    } catch {}
  }, [locked, isPublic, showWelcome]);

  /* ---------------- Unlock ---------------- */
  const doUnlock = useCallback(
    async (entered: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setLoading(true);
      setError('');

      const result = await verifyPinOnServer(entered);

      if (!result.ok) {
        const next = attemptsRef.current + 1;
        attemptsRef.current = next;
        setAttempts(next);
        setPin('');

        if (result.locked || next >= MAX_ATTEMPTS) {
          fullLogout();
          router.replace('/login');
          return;
        }

        setError(
          result.message ||
            `ভুল পিন। আর ${MAX_ATTEMPTS - next} বার চেষ্টা করতে পারবেন।`,
        );
        setLoading(false);
        busyRef.current = false;
        inputRef.current?.focus();
        return;
      }

      setUnlocking(true);
      const rt = getRefreshToken();
      if (!rt) {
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

        if (!accessToken) throw new Error('Access token missing');

        setToken(accessToken);
        if (newRefresh) setRefreshToken(newRefresh);

        setPinToken('ok', Date.now() + PIN_SESSION_MS);
        unlockGraceRef.current = Date.now() + 1500;
        markRateModalPending();

        lockedRef.current = false;
        setPin('');
        attemptsRef.current = 0;
        setAttempts(0);
        setLocked(false);
        setUnlocking(false);
        setLoading(false);
        busyRef.current = false;
        if (shouldShowWelcome()) setShowWelcome(true);
      } catch (err) {
        console.error('[unlock] refresh failed:', err);
        setUnlocking(false);
        setLoading(false);
        setPin('');
        busyRef.current = false;
        fullLogout();
        router.replace('/login');
      }
    },
    [router],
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

  /* ---------------- Lock screen (Banking Style) ---------------- */
  if (locked && !isPublic) {
    return (
      <div
        className="fixed inset-0 z-[9997] min-h-[100dvh] overflow-y-auto bg-slate-50 flex flex-col font-sans"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Top Bank Bar */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-900 via-blue-700 to-blue-900" />

        <div className="flex-1 w-full max-w-[400px] mx-auto px-4 pt-16 pb-10 flex flex-col justify-center">
          
          {/* Brand Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-white border-2 border-blue-900 flex items-center justify-center shadow-sm mb-4">
              <Lock className="w-6 h-6 text-blue-900" strokeWidth={2.2} />
            </div>
            <h1 className="text-[22px] font-black text-slate-900 tracking-tight">
              Secure Login
            </h1>
            <p className="text-[13px] font-semibold text-slate-500 mt-1">
              আপনার পিন দিয়ে অ্যাকাউন্ট আনলক করুন
            </p>
          </div>

          {/* Lock Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6">
            
            {/* User Info Row */}
            <div className="w-full border border-slate-100 rounded-lg p-3 flex items-center justify-between mb-8 bg-slate-50">
              <div className="min-w-0 pr-2">
                <h2 className="text-slate-800 text-[14px] font-bold uppercase truncate max-w-[180px]">
                  {userName}
                </h2>
                <p className="text-slate-500 text-[12px] font-semibold mt-0.5 tracking-wide">
                  {userPhone ? userPhone.replace(/^\+?880/, '0') : '01XXXXXXXXX'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* PIN Boxes */}
            <div className="relative flex justify-center gap-3 mb-6">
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
                    className={`w-14 h-16 rounded-lg border-2 flex items-center justify-center text-3xl font-bold transition-all duration-200 z-10 ${
                      hasError
                        ? 'border-rose-500 bg-rose-50'
                        : isFilled || isActive
                        ? 'border-blue-900'
                        : 'border-slate-300'
                    } ${
                      isActive && !hasError ? 'ring-2 ring-blue-900/20' : ''
                    }`}
                  >
                    {isFilled ? (
                      <span className="text-slate-800 tracking-tighter">•</span>
                    ) : isActive ? (
                      <div className="w-[2px] h-6 bg-blue-900 animate-pulse" />
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Status / Error */}
            <div className="min-h-[40px] flex flex-col items-center justify-center">
              {error && (
                <p className="text-center text-[12px] font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-md">
                  {error}
                </p>
              )}
              {(loading || unlocking) && (
                <div className="flex items-center justify-center gap-2 mt-1">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-900" />
                  <span className="text-[12px] font-bold text-blue-900">
                    {unlocking ? 'আনলক করা হচ্ছে...' : 'যাচাই করা হচ্ছে...'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Forgot PIN */}
          <div className="text-center mt-6">
            <p className="text-[12px] font-semibold text-slate-500">
              পিন ভুলে গিয়েছেন?{' '}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fullLogout();
                  router.replace('/login');
                }}
                className="text-blue-900 font-bold hover:underline"
              >
                পুনরায় লগইন করুন
              </button>
            </p>
          </div>

          {/* Footer Security Badge */}
          <div className="mt-8 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500 bg-white w-fit mx-auto px-3 py-1 rounded-full border border-slate-200 shadow-sm tracking-wide">
              <Lock className="w-3 h-3 text-green-600" /> 256-BIT SSL SECURED
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- Welcome ---------------- */
  if (showWelcome) {
    return (
      <div className="fixed inset-0 z-[9998] min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center px-5 font-sans">
        <div className="relative z-10 w-full max-w-[400px] flex flex-col items-center text-center">
          
          <div
            className="w-20 h-20 rounded-2xl bg-white border-2 border-blue-900 flex items-center justify-center shadow-sm mb-6"
            style={{
              animation: 'welcomePop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <ShieldCheck
              className="w-10 h-10 text-blue-900"
              strokeWidth={2.2}
            />
          </div>

          <div className="w-full bg-white rounded-xl border border-slate-200 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h1 className="text-[20px] font-black text-slate-900 tracking-tight">
              Welcome Back!
            </h1>
            <p className="text-[13px] text-slate-500 mt-2 leading-relaxed font-semibold">
              আপনার অ্যাকাউন্টে সফলভাবে লগইন হয়েছে। ব্যাংকিং সেবা ব্যবহার করতে প্রস্তুত।
            </p>
            <div className="mt-6 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-900"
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