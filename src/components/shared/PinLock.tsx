// components/shared/PinLock.tsx
'use client';
import { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import { verifyAppPin, setPinToken, fullLogout } from '@/components/lib/appLock';

export default function PinLock({ onSuccess }: { onSuccess: () => void }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr('');
    if (pin.length !== 4) {
      setErr('Enter 4-digit PIN');
      return;
    }
    setBusy(true);
    const valid = await verifyAppPin(pin);
    if (valid) {
      // 12 hours valid for this tab session
      setPinToken('ok', Date.now() + 12 * 60 * 60 * 1000);
      onSuccess();
    } else {
      setErr('Wrong PIN');
      setPin('');
    }
    setBusy(false);
  };

  const logout = () => {
    fullLogout();
    window.location.href = '/login';
  };

  return (
    <div className="w-full max-w-[380px] mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
      <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mb-4 mx-auto">
        {/* <Lock className="w-6 h-6 text-white" /> */}
      </div>
      <h2 className="text-xl font-bold text-center text-slate-900">Enter your PIN</h2>
      <p className="text-sm text-slate-500 text-center mt-1">to unlock the app</p>

      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={pin}
        autoFocus
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder="••••"
        className="mt-6 h-14 w-full text-center text-2xl tracking-[0.5em] rounded-lg border-2 border-slate-200 focus:outline-none focus:border-blue-600"
      />

      {err && <p className="text-red-600 text-sm text-center mt-3">{err}</p>}

      <button
        onClick={submit}
        disabled={busy || pin.length !== 4}
        className="mt-5 w-full h-11 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50 flex items-center justify-center"
      >
        {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Unlock'}
      </button>

      <button
        onClick={logout}
        className="mt-3 w-full text-xs text-slate-500 hover:underline"
      >
        Forgot PIN? Log out
      </button>
    </div>
  );
}