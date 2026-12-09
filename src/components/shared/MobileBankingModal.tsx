'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft, Phone, Banknote, CheckCircle2, Loader2,
  User, Hash, Lock, ShieldCheck, TrendingUp, 
  AlertCircle, Clock, ArrowUpRight, Check
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api, getErrMsg } from '@/components/lib/api';

import { Bkash, Nagad, Rocket, Upay, Tap } from 'react-bangla-pay-icons';
import { MCashIcon, SureCashIcon, SelfAccountIcon } from '../Home';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  providerName: string;
  contacts?: any[];
}

// ✅ International Banking Theme
const NAVY_BLUE = '#0F172A'; // Slate 900
const NAVY_BLUE_LIGHT = '#1E293B'; // Slate 800

const PROVIDER_THEMES: Record<string, {
  name: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = {
  bKash: { name: 'bKash', Icon: Bkash },
  Nagad: { name: 'Nagad', Icon: Nagad },
  Rocket: { name: 'Rocket', Icon: Rocket },
  Upay: { name: 'Upay', Icon: Upay },
  MCash: { name: 'MCash', Icon: MCashIcon },
  SureCash: { name: 'SureCash', Icon: SureCashIcon },
  Tap: { name: 'Tap', Icon: Tap },
  Self: { name: 'Self', Icon: SelfAccountIcon },
};

export function MobileBankingModal({
  isOpen, onClose, onSuccess, providerName, contacts = [],
}: Props) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [actionType, setActionType] = useState<'SEND' | 'CASH_OUT'>('SEND');

  const [customerName, setCustomerName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txnRef, setTxnRef] = useState('');

  const theme = PROVIDER_THEMES[providerName] || PROVIDER_THEMES.bKash;
  const ProviderIcon = theme.Icon;

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setActionType('SEND');
      setCustomerName('');
      setAccountNo('');
      setAmount('');
      setPin('');
      setError('');
      setTxnRef('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !accountNo) return setError('Please fill all required fields');
    if (!amount || Number(amount) <= 0) return setError('Please enter a valid amount');
    if (pin.length !== 4) return setError('PIN must be exactly 4 digits');
    if (accountNo.length !== 11) return setError('Account number must be 11 digits');

    setLoading(true);
    try {
      const res = await api.post('/transactions/request', {
        type: 'MOBILE_BANKING',
        amount: Number(amount),
        pin,
        details: {
          provider: providerName,
          action: actionType,
          customerName,
          accountNumber: accountNo,
          receiver: accountNo,
        },
      });

      setTxnRef(res.data?.data?.transactionId || `TXN${Date.now()}`);
      setStep('success');
    } catch (err) {
      setError(getErrMsg(err) || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm sm:p-4 font-sans animate-in fade-in">
      
      <div className="relative bg-[#F8FAFC] sm:rounded-[24px] rounded-t-[24px] w-full max-w-md h-[92vh] sm:h-auto sm:max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-200">

        {/* ================= FORM ================= */}
        {step === 'form' && (
          <>
            {/* CLEAN HEADER */}
            <div className="bg-white px-5 pt-6 pb-6 border-b border-slate-200 shrink-0">
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all"
                >
                  <ArrowLeft className="w-5 h-5" strokeWidth={2.2} />
                </button>

                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-100">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Secure Transfer</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-2 flex items-center justify-center shadow-sm">
                  <ProviderIcon className="w-full h-full" />
                </div>
                <div>
                  <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                    {theme.name} Transfer
                  </h1>
                  <p className="text-[13px] text-slate-500 font-medium mt-0.5">
                    Send money securely to any account.
                  </p>
                </div>
              </div>
            </div>

            {/* FORM CONTENT */}
            <div className="flex-1 overflow-y-auto px-5 pt-6 pb-8">
              
              {/* Action Selector (Minimal) */}
              <div className="mb-6">
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setActionType('SEND')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg transition-all font-semibold text-[13px] ${
                      actionType === 'SEND'
                        ? `bg-white text-slate-900 shadow-sm border border-slate-200/50`
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Phone className="w-4 h-4" />
                    Send Money
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionType('CASH_OUT')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg transition-all font-semibold text-[13px] ${
                      actionType === 'CASH_OUT'
                        ? `bg-white text-slate-900 shadow-sm border border-slate-200/50`
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    Cash Out
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* Customer Name */}
                <div>
                  <label className="text-[12px] font-semibold text-slate-600 mb-1.5 block">
                    Receiver Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Enter receiver name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="h-12 pl-11 pr-4 bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl text-[14px] font-semibold focus-visible:ring-4 focus-visible:ring-slate-900/5 focus-visible:border-slate-900 transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Account Number */}
                <div>
                  <label className="text-[12px] font-semibold text-slate-600 mb-1.5 block">
                    {theme.name} Account Number
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="tel"
                      inputMode="numeric"
                      placeholder="01XXXXXXXXX"
                      value={accountNo}
                      onChange={(e) => setAccountNo(e.target.value.replace(/\D/g, ''))}
                      className="h-12 pl-11 pr-4 bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl text-[14px] font-semibold focus-visible:ring-4 focus-visible:ring-slate-900/5 focus-visible:border-slate-900 transition-all"
                      required
                      maxLength={11}
                    />
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[12px] font-semibold text-slate-600">
                      Amount
                    </label>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <TrendingUp className="w-3.5 h-3.5" />
                      Fee: ৳0.00
                    </div>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px] font-semibold">৳</span>
                    <Input
                      type="number"
                      min="1"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-14 pl-10 pr-4 bg-white text-slate-900 placeholder:text-slate-300 border border-slate-300 rounded-xl text-[20px] font-bold focus-visible:ring-4 focus-visible:ring-slate-900/5 focus-visible:border-slate-900 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      required
                    />
                  </div>
                </div>

                {/* PIN */}
                <div>
                  <label className="text-[12px] font-semibold text-slate-600 mb-1.5 block">
                    Transaction PIN
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                      className="h-12 pl-11 pr-4 bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl text-[18px] tracking-[0.5em] font-bold focus-visible:ring-4 focus-visible:ring-slate-900/5 focus-visible:border-slate-900 transition-all"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 bg-rose-50 text-rose-700 p-3 rounded-xl text-[12px] font-semibold border border-rose-100">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 text-white font-bold text-[15px] rounded-xl transition-all active:scale-[0.98] disabled:opacity-60 shadow-lg shadow-slate-900/20"
                    style={{ background: `linear-gradient(135deg, ${NAVY_BLUE} 0%, ${NAVY_BLUE_LIGHT} 100%)` }}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Processing...</span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <ArrowUpRight className="w-5 h-5" />
                        Confirm Transfer
                      </span>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </>
        )}

        {/* ================= SUCCESS ================= */}
        {step === 'success' && (
          <div className="flex-1 flex flex-col bg-white overflow-hidden animate-in fade-in">
            
            <div className="flex-1 overflow-y-auto px-5 pt-10 pb-6 flex flex-col items-center">
              
              {/* Success Icon */}
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-5 border-[6px] border-white shadow-[0_0_20px_rgba(16,185,129,0.15)] relative">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" strokeWidth={2.2} />
                <div className="absolute inset-0 rounded-full border border-emerald-100 animate-ping opacity-20" />
              </div>

              <h2 className="text-[22px] font-bold text-slate-900 mb-2 text-center">
                Transfer Successful
              </h2>
              <p className="text-[13px] text-slate-500 font-medium text-center leading-relaxed mb-8 px-4">
                Your transaction of <strong className="text-slate-800">৳{Number(amount).toLocaleString()}</strong> to {customerName} is being processed.
              </p>

              {/* Receipt Box */}
              <div className="w-full bg-slate-50 rounded-2xl border border-slate-200 p-5 mb-6">
                <div className="space-y-4">
                  
                  <div className="flex justify-between items-center">
                    <span className="text-[12px] text-slate-500 font-semibold">Provider</span>
                    <span className="font-bold text-slate-800 text-[13px] flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded bg-white border border-slate-200 p-0.5 flex items-center justify-center">
                        <ProviderIcon className="w-full h-full" />
                      </span>
                      {theme.name}
                    </span>
                  </div>

                  <div className="h-px bg-slate-200/60 w-full" />

                  <div className="flex justify-between items-center">
                    <span className="text-[12px] text-slate-500 font-semibold">Account Number</span>
                    <span className="font-bold text-slate-800 text-[13px] font-mono">{accountNo}</span>
                  </div>

                  <div className="h-px bg-slate-200/60 w-full" />

                  <div className="flex justify-between items-center">
                    <span className="text-[12px] text-slate-500 font-semibold">Transaction Type</span>
                    <span className="font-bold text-slate-800 text-[13px]">{actionType === 'SEND' ? 'Send Money' : 'Cash Out'}</span>
                  </div>

                  {txnRef && (
                    <>
                      <div className="h-px bg-slate-200/60 w-full" />
                      <div className="flex justify-between items-center">
                        <span className="text-[12px] text-slate-500 font-semibold">Reference ID</span>
                        <span className="font-bold text-slate-600 text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200">{txnRef}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-600 px-3 py-2.5 rounded-xl border border-slate-200 mb-8">
                <Clock className="w-4 h-4" />
                <span className="text-[11px] font-semibold">Awaiting confirmation from {theme.name}</span>
              </div>

              <Button
                onClick={() => { onSuccess(); onClose(); }}
                className="w-full h-12 text-white font-bold text-[15px] rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-slate-900/20 mt-auto"
                style={{ background: `linear-gradient(135deg, ${NAVY_BLUE} 0%, ${NAVY_BLUE_LIGHT} 100%)` }}
              >
                Back to Home
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}