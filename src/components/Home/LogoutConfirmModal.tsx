'use client';
import { LogOut } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';

export function LogoutConfirmModal({ isOpen, onClose, onConfirm, loading }: {
  isOpen: boolean; onClose: () => void; onConfirm: () => void; loading?: boolean;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <LogOut className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Log Out?</h3>
          <p className="text-[12px] text-white/90 mt-1">Are you sure you want to log out?</p>
        </div>
        <div className="p-5">
          <p className="text-[13px] text-slate-600 leading-relaxed mb-4 text-center">You will need to log in again to use the app.</p>
          <div className="flex gap-2">
            <button onClick={onClose} disabled={loading} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] disabled:opacity-50">Stay</button>
            <button onClick={onConfirm} disabled={loading} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] disabled:opacity-60 flex items-center justify-center gap-1.5" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
              <LogOut className="w-4 h-4" strokeWidth={2.5} />{loading ? 'Logging...' : 'Log Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}