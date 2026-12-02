'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { api } from '@/components/lib/api';
import { BKASH_PINK, BKASH_RED } from './constants';

export function PasswordChangeModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setShowCurrent(false); setShowNew(false); setShowConfirm(false);
      setError(''); setSuccess(false); setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setError('');
    if (currentPassword.length < 6) return setError('Current password must be at least 6 characters');
    if (newPassword.length < 8) return setError('New password must be at least 8 characters');
    if (newPassword !== confirmPassword) return setError('New passwords do not match');
    if (newPassword === currentPassword) return setError('New password must be different from current password');
    try {
      setLoading(true);
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to change password. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <Lock className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Change Password</h3>
          <p className="text-[12px] text-white/85 mt-1">Update your login password</p>
        </div>
        {success ? (
          <div className="p-6 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" strokeWidth={2.2} />
            </div>
            <h4 className="text-base font-bold text-slate-800 mb-1">Password Changed</h4>
            <p className="text-[12px] text-slate-500 mb-6">Your new password has been set.</p>
            <button onClick={onClose} className="w-full h-11 rounded-xl text-white font-bold text-[13px]" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>Done</button>
          </div>
        ) : (
          <div className="p-5 space-y-3">
            {[
              { label: 'Current Password', value: currentPassword, set: setCurrentPassword, show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
              { label: 'New Password', value: newPassword, set: setNewPassword, show: showNew, toggle: () => setShowNew(!showNew) },
              { label: 'Confirm New Password', value: confirmPassword, set: setConfirmPassword, show: showConfirm, toggle: () => setShowConfirm(!showConfirm) },
            ].map((f, i) => (
              <div key={i}>
                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">{f.label}</label>
                <div className="relative">
                  <input type={f.show ? 'text' : 'password'} value={f.value} onChange={(e) => f.set(e.target.value)}
                    placeholder={i === 0 ? 'Enter current password' : i === 1 ? 'Min 8 characters' : 'Re-type new password'}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 pr-12 text-[14px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:border-pink-500 focus:ring-pink-500/20" />
                  <button type="button" onClick={f.toggle} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                    {f.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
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