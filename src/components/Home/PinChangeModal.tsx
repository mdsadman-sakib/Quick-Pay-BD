'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { api } from '@/components/lib/api';
import { BKASH_PINK, BKASH_RED } from './constants';

export function PinChangeModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) { setCurrentPin(''); setNewPin(''); setConfirmPin(''); setError(''); setSuccess(false); setLoading(false); }
  }, [isOpen]);
  if (!isOpen) return null;

  const handleSubmit = async () => {
    setError('');
    if (!/^\d{4,6}$/.test(currentPin)) return setError('Current PIN must be 4-6 digits');
    if (!/^\d{4,6}$/.test(newPin)) return setError('New PIN must be 4-6 digits');
    if (newPin !== confirmPin) return setError('New PIN and confirm PIN do not match');
    if (newPin === currentPin) return setError('New PIN must be different from current PIN');
    try {
      setLoading(true);
      await api.post('/auth/change-pin', { currentPin, newPin });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to change PIN. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <KeyRound className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Change PIN</h3>
          <p className="text-[12px] text-white/85 mt-1">Update your transaction PIN</p>
        </div>
        {success ? (
          <div className="p-6 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" strokeWidth={2.2} />
            </div>
            <h4 className="text-base font-bold text-slate-800 mb-1">PIN Changed</h4>
            <p className="text-[12px] text-slate-500 mb-6">Your new PIN has been set.</p>
            <button onClick={onClose} className="w-full h-11 rounded-xl text-white font-bold text-[13px]" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>Done</button>
          </div>
        ) : (
          <div className="p-5 space-y-3">
            {['Current PIN', 'New PIN', 'Confirm New PIN'].map((label, i) => (
              <div key={i}>
                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">{label}</label>
                <input type="password" inputMode="numeric" maxLength={6}
                  value={i === 0 ? currentPin : i === 1 ? newPin : confirmPin}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '');
                    if (i === 0) setCurrentPin(v); else if (i === 1) setNewPin(v); else setConfirmPin(v);
                  }}
                  placeholder="••••"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-[15px] font-bold tracking-widest text-slate-800 focus:outline-none focus:ring-2 focus:border-pink-500 focus:ring-pink-500/20" />
              </div>
            ))}
            {error && <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5"><p className="text-[11.5px] text-rose-800 font-semibold">{error}</p></div>}
            <div className="flex gap-2 pt-2">
              <button onClick={onClose} disabled={loading} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] disabled:opacity-50">Cancel</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] disabled:opacity-60" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>{loading ? 'Saving...' : 'Update'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}