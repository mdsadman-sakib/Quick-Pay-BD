
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Loader2,
  User,
  Hash,
  ShieldCheck,
  Landmark,
  Clock,
  ChevronRight,
  AlertCircle,
  Copy,
  Check,
  BadgeCheck,
  Wallet,
  Info,
  Lock,
  ArrowRight,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api, getErrMsg } from '@/components/lib/api';

import {
  AgraniLogo,
  KrishiLogo,
  JanataLogo,
  PubaliLogo,
  SonaliLogo,
  BracLogo,
  DbblLogo,
  CityLogo,
  IbblLogo,
} from '../icons/bank-logos';

const BRAND = '#1455C0';
const BRAND_DARK = '#0B3678';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const BANKS = [
  { id: 'agrani', name: 'Agrani Bank', short: 'Agrani', Logo: AgraniLogo },
  { id: 'krishi', name: 'Bangladesh Krishi Bank', short: 'Krishi', Logo: KrishiLogo },
  { id: 'janata', name: 'Janata Bank', short: 'Janata', Logo: JanataLogo },
  { id: 'pubali', name: 'Pubali Bank', short: 'Pubali', Logo: PubaliLogo },
  { id: 'sonali', name: 'Sonali Bank', short: 'Sonali', Logo: SonaliLogo },
  { id: 'brac', name: 'BRAC Bank', short: 'BRAC', Logo: BracLogo },
  { id: 'dbbl', name: 'Dutch-Bangla Bank', short: 'DBBL', Logo: DbblLogo },
  { id: 'city', name: 'City Bank', short: 'City', Logo: CityLogo },
  { id: 'ibbl', name: 'Islami Bank Bangladesh', short: 'IBBL', Logo: IbblLogo },
];

type Step = 'form' | 'review' | 'success';

export function BankingModal({ isOpen, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<Step>('form');
  const [selectedBank, setSelectedBank] = useState('agrani');
  const [customerName, setCustomerName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txnRef, setTxnRef] = useState('');
  const [copied, setCopied] = useState(false);

  const bank = BANKS.find((b) => b.id === selectedBank) || BANKS[0];
  const SelectedBankLogo = bank.Logo;

  const amountNum = Number(amount) || 0;

  const fee = 0;
  const total = amountNum;



  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setSelectedBank('agrani');
      setCustomerName('');
      setAccountNo('');
      setAmount('');
      setPin('');
      setError('');
      setTxnRef('');
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = (): string | null => {
    if (!customerName.trim() || customerName.trim().length < 2) {
      return 'Please enter the account holder name.';
    }

    if (!accountNo.trim() || accountNo.length < 4) {
      return 'Please enter a valid account number.';
    }

    if (!amountNum || amountNum < 1 || !Number.isFinite(amountNum)) {
      return 'Please enter a valid amount.';
    }

    if (!/^\d{4}$/.test(pin)) {
      return 'Transaction PIN must be 4 digits.';
    }

    return null;
  };

  const goReview = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setStep('review');
  };

  const confirmSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/banking', {
        bankName: bank.name,
        accountNumber: accountNo,
        accountName: customerName.trim(),
        amount: Number(amountNum),
        pin,
      });

      setTxnRef(res.data?.data?.reference || `REQ${Date.now()}`);
      setStep('success');
    } catch (err) {
      setError(getErrMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(txnRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Unable to copy reference. Please copy it manually.');
    }
  };

  const primaryButtonStyle = {
    background: `linear-gradient(135deg, ${BRAND} 0%, ${BRAND_DARK} 100%)`,
  };

  const headerClass =
    'shrink-0 border-b border-slate-200 bg-white px-5 pb-5 pt-5';

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">

      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close banking modal"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[3px]"
      />

      {/* Main Modal */}
      <div className="relative flex h-[96dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-slate-200 bg-white shadow-2xl sm:h-auto sm:max-h-[92dvh] sm:rounded-[28px]">

        {/* ================= FORM STEP ================= */}
        {step === 'form' && (
          <>
            <div className={headerClass}>
              <div className="mb-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 transition hover:bg-slate-50 active:scale-95"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>

                <div className="text-center">
                  <p className="text-sm font-extrabold text-slate-900">
                    Bank Transfer
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-slate-500">
                    Secure banking service
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50">
                  <Landmark className="h-5 w-5 text-blue-700" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50">
                  <Building2 className="h-6 w-6 text-blue-700" />
                </div>

                <div className="min-w-0">
                  <h1 className="text-lg font-extrabold tracking-tight text-slate-950">
                    Deposit to Bank
                  </h1>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Send a deposit request to your bank account.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-5">

              {/* Bank Selection */}
              <section className="mb-6">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Select receiving bank
                    </h2>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Choose your bank from the list
                    </p>
                  </div>

                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-600">
                    {BANKS.length} BANKS
                  </span>
                </div>

                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-3 scrollbar-hide">
                  {BANKS.map((b) => {
                    const Logo = b.Logo;
                    const isSelected = selectedBank === b.id;

                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBank(b.id)}
                        className={`relative flex h-[94px] w-[82px] shrink-0 flex-col items-center justify-center rounded-2xl border transition-all ${isSelected
                            ? 'border-blue-600 bg-blue-50 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                      >
                        <div className="mb-2 flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white">
                          <Logo size={40} />
                        </div>

                        <span className="max-w-full truncate px-1 text-[10px] font-bold text-slate-800">
                          {b.short}
                        </span>

                        {isSelected && (
                          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-blue-700">
                            <Check className="h-3 w-3 text-white" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Selected Bank */}
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <SelectedBankLogo size={44} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Selected bank
                  </p>
                  <p className="mt-1 truncate text-sm font-extrabold text-slate-950">
                    {bank.name}
                  </p>
                </div>

                <BadgeCheck className="h-5 w-5 shrink-0 text-blue-700" />
              </div>

              {/* Account Form */}
              <form onSubmit={goReview} className="space-y-5">

                <div>
                  <h2 className="mb-4 text-sm font-extrabold text-slate-900">
                    Account information
                  </h2>

                  <div className="space-y-4">
                    <Field
                      label="Account holder name"
                      required
                      icon={<User className="h-5 w-5" />}
                      value={customerName}
                      onChange={setCustomerName}
                      placeholder="Enter account holder name"
                    />

                    <Field
                      label="Bank account number"
                      required
                      icon={<Hash className="h-5 w-5" />}
                      value={accountNo}
                      onChange={(v) => setAccountNo(v.replace(/\D/g, '').slice(0, 20))}
                      placeholder="Enter account number"
                      inputMode="numeric"
                      maxLength={20}
                    />
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Deposit amount <span className="text-red-600">*</span>
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-700">
                      ৳
                    </span>

                    <Input
                      type="number"
                      min="1"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-16 rounded-2xl border border-slate-300 bg-white pl-11 pr-4 text-2xl font-extrabold text-slate-950 placeholder:text-slate-300 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/10"
                      required
                    />
                  </div>


                  <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500">
                    <Info className="h-3.5 w-3.5" />
                    Final fee is subject to server calculation.
                  </p>
                </div>

                {/* Transaction PIN */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Transaction PIN <span className="text-red-600">*</span>
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="Enter 4-digit PIN"
                      value={pin}
                      onChange={(e) =>
                        setPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      className="h-14 rounded-2xl border border-slate-300 bg-white pl-12 pr-4 text-center text-lg font-extrabold tracking-[0.5em] text-slate-950 placeholder:text-slate-400 placeholder:tracking-normal focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/10"
                      required
                    />
                  </div>

                  <p className="mt-2 text-[11px] text-slate-500">
                    Enter your app transaction PIN, not your bank PIN.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <ErrorMessage message={error} />
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  className="h-14 w-full rounded-2xl text-sm font-extrabold text-white shadow-sm transition active:scale-[0.99]"
                  style={primaryButtonStyle}
                >
                  Review deposit
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                {/* Security */}
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Security information
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      We never ask for your bank PIN, password or OTP. Your transaction PIN is used only for this app.
                    </p>
                  </div>
                </div>
              </form>
            </div>
          </>
        )}

        {/* ================= REVIEW STEP ================= */}
        {step === 'review' && (
          <>
            <div className={headerClass}>
              <div className="mb-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('form');
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>

                <div className="text-center">
                  <p className="text-sm font-extrabold text-slate-900">
                    Review transaction
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Step 2 of 3
                  </p>
                </div>

                <div className="h-10 w-10" />
              </div>

              <h1 className="text-lg font-extrabold text-slate-950">
                Confirm your deposit
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                Please check your information carefully.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-6 pt-5">

              {/* Amount Card */}
              <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Total payable
                </p>

                <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
                  ৳{total.toLocaleString()}
                </p>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  <SummaryRow
                    label="Deposit amount"
                    value={`৳${amountNum.toLocaleString()}`}
                  />
                  <SummaryRow
                    label="Service fee"
                    value={`৳${fee.toLocaleString()}`}
                  />
                </div>
              </div>

              {/* Bank Information */}
              <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <SelectedBankLogo size={40} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Receiving bank
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-slate-950">
                      {bank.name}
                    </p>
                  </div>
                </div>

                <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Account details
                </h3>

                <Row
                  icon={<User className="h-4 w-4" />}
                  label="Account holder"
                  value={customerName}
                />

                <Row
                  icon={<Hash className="h-4 w-4" />}
                  label="Account number"
                  value={accountNo}
                  mono
                />
              </div>

              {/* Processing Notice */}
              <div className="mb-4 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Processing information
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    Your request will be reviewed by the admin team. You will receive a notification when your request is approved or rejected.
                  </p>
                </div>
              </div>

              {error && <ErrorMessage message={error} />}

              {/* Actions */}
              <div className="mt-5 flex gap-3">
                <Button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('form');
                  }}
                  disabled={loading}
                  className="h-14 flex-1 rounded-2xl border border-slate-300 bg-white text-sm font-extrabold text-slate-800 shadow-none hover:bg-slate-50"
                >
                  Edit details
                </Button>

                <Button
                  type="button"
                  onClick={confirmSubmit}
                  disabled={loading}
                  className="h-14 flex-[1.5] rounded-2xl text-sm font-extrabold text-white shadow-sm"
                  style={primaryButtonStyle}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Confirm
                      <CheckCircle2 className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </>
        )}

        {/* ================= SUCCESS STEP ================= */}
        {step === 'success' && (
          <div className="flex flex-1 flex-col overflow-hidden bg-white">

            <div className="border-b border-slate-200 bg-white px-5 pb-7 pt-8">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>

                <h2 className="mt-4 text-xl font-extrabold text-slate-950">
                  Request submitted
                </h2>

                <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-slate-600">
                  Your bank deposit request has been submitted successfully.
                </p>

                <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  Awaiting verification
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-6 pt-5">

              {/* Reference */}
              <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Transaction reference
                  </span>

                  <button
                    type="button"
                    onClick={copyRef}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-50"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <p className="break-all font-mono text-sm font-extrabold text-slate-950">
                  {txnRef}
                </p>

                <div className="my-4 border-t border-slate-100" />

                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <SelectedBankLogo size={36} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-500">
                      Receiving bank
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                      {bank.name}
                    </p>
                  </div>
                </div>

                <Row
                  icon={<User className="h-4 w-4" />}
                  label="Account holder"
                  value={customerName}
                />

                <Row
                  icon={<Hash className="h-4 w-4" />}
                  label="Account number"
                  value={accountNo}
                  mono
                />

                <Row
                  icon={<Wallet className="h-4 w-4" />}
                  label="Deposit amount"
                  value={`৳${amountNum.toLocaleString()}`}
                />

                <Row
                  icon={<Landmark className="h-4 w-4" />}
                  label="Total payable"
                  value={`৳${total.toLocaleString()}`}
                />
              </div>

              {/* Notice */}
              <div className="mb-5 flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Your request is awaiting verification. Please wait for the admin team's decision. You will be notified about the status.
                </p>
              </div>

              <Button
                type="button"
                onClick={() => {
                  onSuccess();
                  onClose();
                }}
                className="h-14 w-full rounded-2xl text-sm font-extrabold text-white shadow-sm active:scale-[0.99]"
                style={primaryButtonStyle}
              >
                Done
                <CheckCircle2 className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= REUSABLE FIELD ================= */

function Field({
  label,
  required,
  icon,
  value,
  onChange,
  placeholder,
  inputMode,
  maxLength,
}: {
  label: string;
  required?: boolean;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputMode?: 'text' | 'numeric' | 'decimal';
  maxLength?: number;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
        {required && <span className="text-red-600">*</span>}
      </label>

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
          {icon}
        </span>

        <Input
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode={inputMode}
          maxLength={maxLength}
          className="h-14 rounded-2xl border border-slate-300 bg-white pl-12 pr-4 text-sm font-semibold text-slate-950 placeholder:text-slate-400 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/10"
        />
      </div>
    </div>
  );
}

/* ================= REUSABLE ROW ================= */

function Row({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="flex shrink-0 items-center gap-2 text-[11px] font-medium text-slate-500">
        {icon}
        {label}
      </span>

      <span
        className={`max-w-[62%] truncate text-right text-xs font-bold text-slate-900 ${mono ? 'font-mono' : ''
          }`}
      >
        {value}
      </span>
    </div>
  );
}

/* ================= SUMMARY ROW ================= */

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-slate-600">{label}</span>
      <span className="font-bold text-slate-900">{value}</span>
    </div>
  );
}

/* ================= ERROR MESSAGE ================= */

function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
