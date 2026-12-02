'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, FileText, CheckCircle2, Loader2, ChevronDown, Hash, Banknote, Lock } from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

interface Props { isOpen: boolean; onClose: () => void; onSuccess: () => void; }

const CATEGORIES = [
  { id: 'Electricity', label: 'Electricity', emoji: '⚡', color: '#F59E0B' },
  { id: 'Gas',         label: 'Gas',         emoji: '🔥', color: '#EF4444' },
  { id: 'Water',       label: 'Water',       emoji: '💧', color: '#3B82F6' },
  { id: 'Internet',    label: 'Internet',    emoji: '🌐', color: '#8B5CF6' },
];

const BILLERS: Record<string, string[]> = {
  Electricity: ['DESCO', 'DPDC', 'BREB', 'NESCO'],
  Gas: ['Titas Gas', 'Bakhrabad Gas', 'Karnaphuli Gas'],
  Water: ['Dhaka WASA', 'Chattogram WASA', 'Khulna WASA'],
  Internet: ['Link3', 'Amber IT', 'Carnival Internet'],
};

export function PayBillModal({ isOpen, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<'category' | 'form' | 'success'>('category');
  const [category, setCategory] = useState('');
  const [biller, setBiller] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('category'); setCategory(''); setBiller('');
      setAccountNo(''); setAmount(''); setPin(''); setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentCat = CATEGORIES.find(c => c.id === category);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!biller) return setError('Please select a biller');
    if (!accountNo) return setError('Please enter account/meter number');
    if (!amount || Number(amount) <= 0) return setError('Please enter a valid amount');
    if (pin.length !== 4) return setError('PIN must be exactly 4 digits');
    setLoading(true);
    try {
      await api.post('/bill-payments/pay', {
        category, accountNumber: accountNo, amount: Number(amount) * 100, pin,
      });
      setStep('success');
    } catch (err) { setError(getErrMsg(err)); } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-md mx-auto flex items-center gap-3 px-4 h-[56px]">
          <button
            onClick={step === 'category' ? onClose : () => setStep('category')}
            className="w-9 h-9 rounded-full bg-gray-100 active:scale-95 flex items-center justify-center text-gray-700"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>
          <h1 className="text-[16px] font-semibold text-gray-900">
            {step === 'category' ? 'Pay Bill' : step === 'form' ? `${category} Bill` : 'Success'}
          </h1>
          {step === 'form' && currentCat && (
            <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100">
              <span className="text-[13px] leading-none">{currentCat.emoji}</span>
              <span className="text-[10px] font-semibold text-gray-700">{category}</span>
            </div>
          )}
        </div>
      </div>

      {/* STEP 1: Category */}
      {step === 'category' && (
        <div className="max-w-md mx-auto px-4 pt-4 pb-6">
          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
            Select Bill Type
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setCategory(cat.id); setStep('form'); }}
                className="flex items-center gap-2.5 rounded-xl bg-white border border-gray-200 px-3 py-3 active:scale-[0.98] transition-all hover:border-pink-300 text-left"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-[18px]"
                  style={{ background: `${cat.color}15` }}
                >
                  {cat.emoji}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-gray-900 leading-tight">{cat.label}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{BILLERS[cat.id]?.length} billers</p>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-xl bg-blue-50 border border-blue-100 p-3 flex gap-2">
            <FileText className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" strokeWidth={2.4} />
            <p className="text-[11px] text-blue-900 leading-relaxed">
              Select your bill type to see available billers and pay instantly.
            </p>
          </div>
        </div>
      )}

      {/* STEP 2: Form */}
      {step === 'form' && (
        <div className="max-w-md mx-auto px-4 pt-4 pb-6">
          {/* Summary card */}
          <div className="rounded-xl bg-white border border-gray-200 overflow-hidden mb-3">
            <div className="px-3.5 py-3 flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-[16px]"
                style={{ background: `${currentCat?.color}15` }}
              >
                {currentCat?.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-gray-900">{category} Bill</p>
                <p className="text-[10.5px] text-gray-500 mt-0.5">Choose biller & enter details</p>
              </div>
            </div>
          </div>

          {/* Form card */}
          <form onSubmit={handleSubmit} className="rounded-xl bg-white border border-gray-200 overflow-hidden">
            {/* Biller select */}
            <div className="px-3.5 py-3 border-b border-gray-100">
              <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                <FileText className="w-3 h-3" strokeWidth={2.4} />
                Biller
              </label>
              <div className="relative">
                <select
                  value={biller}
                  onChange={(e) => setBiller(e.target.value)}
                  className="w-full h-10 px-3 pr-9 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-semibold text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                >
                  <option value="" disabled>Select {category} biller</option>
                  {BILLERS[category]?.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" strokeWidth={2.4} />
              </div>
            </div>

            {/* Account number */}
            <div className="px-3.5 py-3 border-b border-gray-100">
              <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                <Hash className="w-3 h-3" strokeWidth={2.4} />
                Account / Meter No.
              </label>
              <input
                type="text"
                placeholder="Enter account number"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
              />
            </div>

            {/* Amount */}
            <div className="px-3.5 py-3 border-b border-gray-100">
              <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                <Banknote className="w-3 h-3" strokeWidth={2.4} />
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-[15px] font-semibold">৳</span>
                <input
                  type="number"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full h-10 pl-8 pr-3 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            {/* PIN */}
            <div className="px-3.5 py-3">
              <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                <Lock className="w-3 h-3" strokeWidth={2.4} />
                Transaction PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                required
                className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[16px] text-center tracking-[0.5em] font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
              />
            </div>
          </form>

          {error && (
            <div className="mt-2 flex items-start gap-2 rounded-lg bg-red-50 border border-red-100 p-2.5">
              <span className="flex-shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">!</span>
              <p className="text-[11.5px] text-red-700 font-medium">{error}</p>
            </div>
          )}

          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full h-11 mt-3 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98] disabled:opacity-40"
            style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Processing...
              </span>
            ) : (
              `Pay ৳${amount || '0'}`
            )}
          </button>
        </div>
      )}

      {/* STEP 3: Success */}
      {step === 'success' && (
        <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9 text-emerald-500" strokeWidth={2.2} />
          </div>
          <h2 className="text-[18px] font-bold text-gray-900 mb-1">Bill Paid</h2>
          <p className="text-[12.5px] text-gray-500 text-center mb-5 max-w-[260px] leading-relaxed">
            Your <strong className="text-gray-900">{biller}</strong> bill has been paid successfully.
          </p>

          <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden mb-4">
            <div className="px-4 py-4 text-center border-b border-gray-100">
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Amount Paid</p>
              <p className="text-[26px] font-bold text-gray-900">৳{Number(amount).toLocaleString('en-BD')}</p>
            </div>
            <div className="px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Category</span>
                <span className="text-[12.5px] font-semibold text-gray-900">{category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Biller</span>
                <span className="text-[12.5px] font-semibold text-gray-900">{biller}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Account</span>
                <span className="text-[12px] font-mono font-semibold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{accountNo}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Status</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9.5px] font-bold text-emerald-700 uppercase">Paid</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => { onSuccess(); onClose(); }}
            className="w-full h-11 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}