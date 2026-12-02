'use client';
import { AlertTriangle, PlusCircle, XCircle } from 'lucide-react';
import { formatBDT } from '@/components/lib/format';
import { BKASH_PINK, BKASH_RED } from './constants';

export function InsufficientBalanceDialog({ open, onClose, onAddMoney, currentBalance, attemptedAmount, serviceName }: {
  open: boolean; onClose: () => void; onAddMoney: () => void;
  currentBalance: number; attemptedAmount?: number; serviceName?: string;
}) {
  if (!open) return null;
  const balanceTaka = currentBalance / 100;
  const attemptTaka = attemptedAmount ? attemptedAmount / 100 : 0;
  const shortageTaka = attemptTaka > balanceTaka ? attemptTaka - balanceTaka : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <XCircle className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Insufficient Balance</h3>
          <p className="text-[12px] text-white/90 mt-1">Your account does not have enough balance</p>
        </div>
        <div className="p-5">
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 mb-4">
            <div className="flex items-center justify-between py-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Balance</span>
              <span className="text-[14px] font-bold text-slate-800">{formatBDT(balanceTaka)}</span>
            </div>
            {attemptTaka > 0 && (
              <>
                <div className="h-px bg-rose-200/50 my-1" />
                <div className="flex items-center justify-between py-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Required</span>
                  <span className="text-[14px] font-bold text-rose-600">{formatBDT(attemptTaka)}</span>
                </div>
                <div className="h-px bg-rose-200/50 my-1" />
                <div className="flex items-center justify-between py-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Shortage</span>
                  <span className="text-[14px] font-bold text-rose-700">−{formatBDT(shortageTaka)}</span>
                </div>
              </>
            )}
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" strokeWidth={2.4} />
            <p className="text-[12px] text-amber-900 leading-relaxed font-medium">
              {serviceName ? `Please add money before using ${serviceName}.` : 'Please add money before sending.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] active:scale-95 transition-transform">Cancel</button>
            <button onClick={onAddMoney} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] active:scale-95 transition-transform flex items-center justify-center gap-1.5" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
              <PlusCircle className="w-4 h-4" strokeWidth={2.5} /> Add Money
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}