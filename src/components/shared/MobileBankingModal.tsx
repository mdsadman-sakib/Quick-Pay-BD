
'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Phone,
  Banknote,
  CheckCircle2,
  Loader2,
  User,
  Hash,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Wallet,
  Clock,
  ArrowUpRight,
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

const PROVIDER_THEMES: Record<string, {
  gradient: string;
  solid: string;
  text: string;
  light: string;
  ring: string;
  name: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = {
  bKash: {
    gradient: 'from-pink-600 to-rose-500',
    solid: 'bg-pink-600',
    text: 'text-pink-700',
    light: 'bg-pink-50',
    ring: 'focus-visible:ring-pink-500/20 focus-visible:border-pink-500',
    name: 'bKash',
    Icon: Bkash,
  },
  Nagad: {
    gradient: 'from-orange-600 to-amber-500',
    solid: 'bg-orange-600',
    text: 'text-orange-700',
    light: 'bg-orange-50',
    ring: 'focus-visible:ring-orange-500/20 focus-visible:border-orange-500',
    name: 'Nagad',
    Icon: Nagad,
  },
  Rocket: {
    gradient: 'from-purple-600 to-violet-500',
    solid: 'bg-purple-600',
    text: 'text-purple-700',
    light: 'bg-purple-50',
    ring: 'focus-visible:ring-purple-500/20 focus-visible:border-purple-500',
    name: 'Rocket',
    Icon: Rocket,
  },
  Upay: {
    gradient: 'from-sky-600 to-cyan-500',
    solid: 'bg-sky-600',
    text: 'text-sky-700',
    light: 'bg-sky-50',
    ring: 'focus-visible:ring-sky-500/20 focus-visible:border-sky-500',
    name: 'Upay',
    Icon: Upay,
  },
  MCash: {
    gradient: 'from-amber-600 to-yellow-500',
    solid: 'bg-amber-600',
    text: 'text-amber-700',
    light: 'bg-amber-50',
    ring: 'focus-visible:ring-amber-500/20 focus-visible:border-amber-500',
    name: 'MCash',
    Icon: MCashIcon,
  },
  SureCash: {
    gradient: 'from-emerald-600 to-green-500',
    solid: 'bg-emerald-600',
    text: 'text-emerald-700',
    light: 'bg-emerald-50',
    ring: 'focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500',
    name: 'SureCash',
    Icon: SureCashIcon,
  },
  Tap: {
    gradient: 'from-teal-600 to-cyan-500',
    solid: 'bg-teal-600',
    text: 'text-teal-700',
    light: 'bg-teal-50',
    ring: 'focus-visible:ring-teal-500/20 focus-visible:border-teal-500',
    name: 'Tap',
    Icon: Tap,
  },
  Self: {
    gradient: 'from-slate-700 to-slate-500',
    solid: 'bg-slate-700',
    text: 'text-slate-800',
    light: 'bg-slate-100',
    ring: 'focus-visible:ring-slate-500/20 focus-visible:border-slate-500',
    name: 'Self',
    Icon: SelfAccountIcon,
  },
};

export function MobileBankingModal({
  isOpen,
  onClose,
  onSuccess,
  providerName,
  contacts = [],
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

    if (!customerName.trim() || !accountNo) {
      return setError('Please fill all required fields');
    }

    if (!amount || Number(amount) <= 0) {
      return setError('Please enter a valid amount');
    }

    if (pin.length !== 4) {
      return setError('PIN must be exactly 4 digits');
    }

    if (accountNo.length !== 11) {
      return setError('Account number must be 11 digits');
    }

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

      setTxnRef(
        res.data?.data?.transactionId || `TXN${Date.now()}`
      );

      setStep('success');
    } catch (err) {
      setError(getErrMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const primaryButtonClass = `w-full h-14 bg-gradient-to-r ${theme.gradient} text-white font-extrabold text-base rounded-2xl shadow-none active:scale-[0.98] transition-all`;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white sm:rounded-3xl rounded-t-3xl w-full max-w-md h-[95vh] sm:h-auto sm:max-h-[92vh] flex flex-col shadow-xl overflow-hidden">

        {/* ================= FORM ================= */}
        {step === 'form' && (
          <>
            {/* Header */}
            <div className="bg-white px-5 pt-5 pb-5 border-b border-slate-200">

              <div className="flex items-center justify-between mb-5">
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-black active:scale-95 transition"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-xl ${theme.light} p-1.5 flex items-center justify-center`}>
                    <ProviderIcon className="w-full h-full" />
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-black">
                      {theme.name}
                    </p>
                    <p className="text-[10px] text-slate-600 font-medium">
                      Mobile Banking
                    </p>
                  </div>
                </div>

                <div className="w-10" />
              </div>

              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Secure Transaction
                </span>
              </div>

              <h1 className="text-2xl font-extrabold text-black">
                {actionType === 'SEND' ? 'Send Money' : 'Cash Out'}
              </h1>

              <p className="text-xs text-slate-700 mt-1">
                Transfer using your {theme.name} account.
              </p>
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto px-5 pt-5 pb-8 bg-white">

              {/* Action Selector */}
              <div className="mb-6">
                <p className="text-xs font-extrabold text-black mb-3">
                  Select Transaction Type
                </p>

                <div className="grid grid-cols-2 gap-3">

                  <button
                    type="button"
                    onClick={() => setActionType('SEND')}
                    className={`flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all ${actionType === 'SEND'
                        ? `${theme.light} border-current ${theme.text}`
                        : 'bg-white border-slate-200 text-black'
                      }`}
                  >
                    <Phone className="w-4 h-4" />
                    <span className="text-xs font-extrabold">
                      Send Money
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActionType('CASH_OUT')}
                    className={`flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all ${actionType === 'CASH_OUT'
                        ? `${theme.light} border-current ${theme.text}`
                        : 'bg-white border-slate-200 text-black'
                      }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span className="text-xs font-extrabold">
                      Cash Out
                    </span>
                  </button>

                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Customer Name */}
                <div>
                  <label className="text-xs font-extrabold text-black mb-2 block">
                    Customer Name
                    <span className="text-red-600 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />

                    <Input
                      placeholder="Enter customer name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className={`h-14 pl-12 pr-4 bg-white text-black placeholder:text-slate-400 border border-slate-300 rounded-2xl text-sm font-bold ${theme.ring}`}
                      required
                    />
                  </div>
                </div>

                {/* Account Number */}
                <div>
                  <label className="text-xs font-extrabold text-black mb-2 block">
                    {theme.name} Account Number
                    <span className="text-red-600 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />

                    <Input
                      type="tel"
                      inputMode="numeric"
                      placeholder="01XXXXXXXXX"
                      value={accountNo}
                      onChange={(e) =>
                        setAccountNo(e.target.value.replace(/\D/g, ''))
                      }
                      className={`h-14 pl-12 pr-4 bg-white text-black placeholder:text-slate-400 border border-slate-300 rounded-2xl text-sm font-bold ${theme.ring}`}
                      required
                      maxLength={11}
                    />
                  </div>

                  <p className="text-[10px] text-slate-600 mt-2">
                    Enter the 11-digit mobile banking number.
                  </p>
                </div>

                {/* Amount */}
                <div>
                  <label className="text-xs font-extrabold text-black mb-2 block">
                    Transaction Amount
                    <span className="text-red-600 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-extrabold ${theme.text}`}>
                      ৳
                    </span>

                    <Input
                      type="number"
                      min="1"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className={`h-[68px] pl-12 pr-4 bg-white text-black placeholder:text-slate-400 border-2 border-slate-200 rounded-2xl text-2xl font-extrabold ${theme.ring}`}
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between mt-3 px-1">
                    <div className="flex items-center gap-1.5 text-xs text-black">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span>Transfer Fee</span>
                    </div>

                    <span className="text-xs font-extrabold text-emerald-700">
                      ৳0.00
                    </span>
                  </div>
                </div>

                {/* PIN */}
                <div>
                  <label className="text-xs font-extrabold text-black mb-2 block">
                    Security PIN
                    <span className="text-red-600 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />

                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      value={pin}
                      onChange={(e) =>
                        setPin(e.target.value.replace(/\D/g, ''))
                      }
                      className={`h-14 pl-12 pr-4 bg-white text-black placeholder:text-slate-400 border border-slate-300 rounded-2xl text-xl text-center tracking-[0.6em] font-extrabold ${theme.ring}`}
                      required
                    />
                  </div>

                  <p className="text-[10px] text-slate-600 mt-2">
                    Enter your 4-digit QuickPAY BD transaction PIN.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-2 bg-red-50 text-red-800 p-3 rounded-2xl text-xs font-bold border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit */}
                <div className="pt-1">
                  <Button
                    type="submit"
                    className={primaryButtonClass}
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <ArrowUpRight className="w-5 h-5" />
                        Confirm {actionType === 'SEND' ? 'Transfer' : 'Cash Out'}
                      </span>
                    )}
                  </Button>
                </div>

                {/* Security Notice */}
                <div className="flex items-center justify-center gap-2 pt-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-[10px] font-semibold text-black">
                    Secure transaction protection
                  </span>
                </div>

              </form>
            </div>
          </>
        )}

        {/* ================= SUCCESS ================= */}
        {step === 'success' && (
          <div className="flex-1 flex flex-col bg-white overflow-hidden">

            {/* Success Header */}
            <div className="bg-white border-b border-slate-200 px-5 pt-7 pb-10">
              <div className="flex justify-center">
                <div className={`w-14 h-14 rounded-2xl ${theme.light} p-2 flex items-center justify-center`}>
                  <ProviderIcon className="w-full h-full" />
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 -mt-7 pb-6">

              {/* Success Icon */}
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-white shadow-sm">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                </div>
              </div>

              {/* Success Message */}
              <div className="text-center mb-6">
                <h2 className="text-2xl font-extrabold text-black mb-2">
                  {actionType === 'SEND'
                    ? 'Amount Deducted!'
                    : 'Cash Out Requested!'}
                </h2>

                <p className="text-xs text-slate-700 leading-relaxed">
                  Amount has been deducted. Please wait a few minutes.
                </p>
              </div>

              {/* Amount Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 mb-4 text-center">
                <p className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  Transaction Amount
                </p>

                <p className={`text-4xl font-extrabold ${theme.text} mb-2`}>
                  ৳{Number(amount).toLocaleString()}
                </p>

                <p className="text-xs font-semibold text-black">
                  To {customerName}
                </p>

                <div className={`mt-4 inline-flex items-center gap-2 ${theme.light} px-4 py-2 rounded-full`}>
                  <Clock className={`w-3.5 h-3.5 ${theme.text}`} />
                  <span className={`text-[10px] font-extrabold ${theme.text}`}>
                    Awaiting For Few Minit
                  </span>
                </div>
              </div>

              {/* Transaction Details */}
              <div className="bg-white rounded-3xl p-5 border border-slate-200 mb-5">

                <h3 className="text-xs font-extrabold text-black uppercase tracking-wider mb-4">
                  Transaction Details
                </h3>

                <div className="space-y-3 text-sm">

                  <DetailRow
                    label="Account"
                    value={accountNo}
                  />

                  <div className="h-px bg-slate-200" />

                  <div className="flex justify-between items-center gap-3">
                    <span className="text-xs font-semibold text-slate-700">
                      Provider
                    </span>

                    <span className="font-extrabold text-black text-xs flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-md ${theme.light} p-1 flex items-center justify-center`}>
                        <ProviderIcon className="w-full h-full" />
                      </span>
                      {theme.name}
                    </span>
                  </div>

                  <div className="h-px bg-slate-200" />

                  <DetailRow
                    label="Transaction Type"
                    value={actionType === 'SEND' ? 'Send Money' : 'Cash Out'}
                  />

                  <div className="h-px bg-slate-200" />

                  <DetailRow
                    label="Transfer Fee"
                    value="৳0.00"
                    valueClass="text-emerald-700"
                  />

                  {txnRef && (
                    <>
                      <div className="h-px bg-slate-200" />

                      <DetailRow
                        label="Transaction ID"
                        value={txnRef}
                        mono
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Done */}
              <Button
                onClick={() => {
                  onSuccess();
                  onClose();
                }}
                className="w-full h-14 bg-slate-900 hover:bg-black text-white font-extrabold text-base rounded-2xl shadow-none active:scale-[0.98]"
              >
                Done
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </Button>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= REUSABLE DETAIL ROW ================= */

function DetailRow({
  label,
  value,
  mono,
  valueClass = 'text-black',
}: {
  label: string;
  value: string;
  mono?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="flex justify-between items-center gap-3">
      <span className="text-xs font-semibold text-slate-700 shrink-0">
        {label}
      </span>

      <span
        className={`text-xs font-extrabold text-right break-all ${valueClass} ${mono ? 'font-mono text-[10px]' : ''
          }`}
      >
        {value}
      </span>
    </div>
  );
}
