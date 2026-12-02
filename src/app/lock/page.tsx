'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, Delete } from 'lucide-react';

import { api } from '@/components/lib/api';
import { fullLogout, getRefreshToken, setRefreshToken, verifyAppPin } from '@/components/lib/appLock';
import LoadingPage from '@/components/shared/LoadingPAge';

export default function LockPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const doUnlock = async (enteredPin: string) => {
    setLoading(true);
    setError('');

    const ok = await verifyAppPin(enteredPin);
    if (!ok) {
      const next = attempts + 1;
      setAttempts(next);
      setPin('');

      if (next >= 5) {
        fullLogout();
        router.replace('/login');
        return;
      }
      setError(`Wrong PIN. ${5 - next} attempts left.`);
      setLoading(false);
      return;
    }

    try {
      const rt = getRefreshToken();
      if (!rt) throw new Error('No session');

      const res = await api.post('/auth/refresh', { refreshToken: rt });
      const { accessToken, refreshToken } = res.data.data;

      localStorage.setItem('token', accessToken);
      if (refreshToken) setRefreshToken(refreshToken);

      const account = JSON.parse(localStorage.getItem('account') || '{}');
      const role = account?.role;
      const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'MANAGER';
      router.replace(isAdmin ? '/dashboard' : '/home');
    } catch {
      fullLogout();
      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  const press = (key: string) => {
    if (loading) return;
    if (key === 'del') {
      setPin(pin.slice(0, -1));
      return;
    }
    if (pin.length >= 4) return;
    const next = pin + key;
    setPin(next);
    if (next.length === 4) setTimeout(() => doUnlock(next), 150);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
      <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mb-6 shadow-lg">
        <Lock className="w-8 h-8 text-white" />
      </div>

      <h1 className="text-xl font-bold text-slate-900">Enter your PIN</h1>
      <p className="text-sm text-slate-500 mt-1">Unlock QuickPayBD</p>

      <div className="flex gap-3 mt-8">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-all ${
              pin.length > i ? 'bg-blue-600 scale-110' : 'bg-slate-300'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3 mt-10 w-full max-w-xs">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, i) => (
          <button
            key={i}
            onClick={() => k && press(k)}
            disabled={!k || loading}
            className={`h-16 rounded-xl text-xl font-semibold transition ${
              !k
                ? 'invisible'
                : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-100 active:scale-95'
            }`}
          >
            {k === 'del' ? <Delete className="w-5 h-5 mx-auto" /> : k}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600 mt-4 text-center">{error}</p>}
      {loading && <LoadingPage />}

      <button
        onClick={() => {
          fullLogout();
          router.replace('/login');
        }}
        className="mt-6 text-xs text-slate-500 hover:text-slate-700"
      >
        Forgot PIN? Log out instead
      </button>
    </div>
  );
}