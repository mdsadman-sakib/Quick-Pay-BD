'use client';
import { Phone, ShieldCheck, User, X } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';

export function ProfileModal({ isOpen, onClose, user, userInitials }: {
  isOpen: boolean; onClose: () => void; user: any; userInitials: string;
}) {
  if (!isOpen) return null;

  const items = [
    { label: 'Full Name', value: user?.fullName, icon: User },
    { label: 'Phone', value: user?.phone, icon: Phone },
    ...(user?.role ? [{ label: 'Role', value: user.role, icon: ShieldCheck }] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="relative px-6 pt-10 pb-16 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
            <X className="w-5 h-5" strokeWidth={2.4} />
          </button>
          <div className="relative z-10">
            <div className="mx-auto w-24 h-24 rounded-full bg-white/20 ring-2 ring-white/40 flex items-center justify-center text-white font-bold text-3xl mb-3 shadow-xl">
              {userInitials}
            </div>
            <h3 className="text-xl font-bold text-white">{user?.fullName || 'QuickPay User'}</h3>
            <div className="inline-flex items-center gap-1.5 mt-2 bg-white/20 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-yellow-300" strokeWidth={2.6} />
              <p className="text-[10px] font-bold text-white uppercase">Verified Account</p>
            </div>
          </div>
        </div>
        <div className="px-5 pb-6 -mt-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg p-5 space-y-4 relative z-20">
            {items.map((item, i) => (
              <div key={i}>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5" style={{ color: BKASH_PINK }} strokeWidth={2.4} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                    <p className="text-[14px] font-bold text-slate-800 mt-0.5 truncate capitalize">{item.value || '—'}</p>
                  </div>
                </div>
                {i < items.length - 1 && <div className="h-px bg-slate-100 mt-4" />}
              </div>
            ))}
          </div>
          <button onClick={onClose} className="w-full mt-5 h-12 rounded-xl text-white font-bold text-[14px] active:scale-95 transition-transform" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>Close</button>
        </div>
      </div>
    </div>
  );
}