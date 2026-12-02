'use client';
import { useState, useEffect } from 'react';
import {
  ArrowLeft, Loader2, Copy, Check, Info,
  ShieldCheck, Hash, Banknote, Lock, Wallet2,
  Clock, AlertTriangle, CheckCircle,
} from 'lucide-react';
import { Bkash, Nagad, Rocket } from 'react-bangla-pay-icons';
import { api, getErrMsg } from '@/components/lib/api';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';
const MIN_ADD_MONEY = 50;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  contacts?: any[];
}

const PAYMENT_METHODS = [
  { id: 'bKash',  name: 'bKash',  Icon: Bkash,  ring: 'ring-[#E2136E]', accent: 'text-[#E2136E]', grad: 'from-[#E2136E] to-[#C80230]' },
  { id: 'Nagad',  name: 'Nagad',  Icon: Nagad,  ring: 'ring-[#EC1C24]', accent: 'text-[#EC1C24]', grad: 'from-[#EC1C24] to-[#F6921E]' },
  { id: 'Rocket', name: 'Rocket', Icon: Rocket, ring: 'ring-[#8C3494]', accent: 'text-[#8C3494]', grad: 'from-[#8C3494] to-[#6B21A8]' },
];

export function AddMoneyModal({ isOpen, onClose, onSuccess, contacts = [] }: Props) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [selectedMethod, setSelectedMethod] = useState('bKash');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ transactionRef: '', amount: '', pin: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('form'); setForm({ transactionRef: '', amount: '', pin: '' });
      setSelectedMethod('bKash'); setError(''); setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getSelectedNumber = () => {
    if (!contacts || contacts.length === 0) {
      if (selectedMethod === 'bKash') return '01600261557';
      if (selectedMethod === 'Nagad') return '01315348362';
      return '01315348362';
    }
    const found = contacts.find(
      (c) => c.name?.toLowerCase() === selectedMethod.toLowerCase() ||
             c.serviceType?.toLowerCase() === selectedMethod.toLowerCase()
    );
    return found ? found.number : 'Not Set';
  };

  const currentNumber = getSelectedNumber();
  const activeMethod = PAYMENT_METHODS.find((m) => m.id === selectedMethod)!;
  const ActiveIcon = activeMethod.Icon;

  const handleCopy = () => {
    if (currentNumber === 'Not Set') return;
    navigator.clipboard.writeText(currentNumber.replace(/-/g, ''));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!form.transactionRef.trim()) return setError('Please enter your transaction ID');
    if (form.pin.length !== 4) return setError('PIN must be exactly 4 digits');
    if (!form.amount || Number(form.amount) < MIN_ADD_MONEY) {
      return setError(`Minimum add money amount is ৳${MIN_ADD_MONEY.toLocaleString()}`);
    }
    setLoading(true);
    try {
      await api.post('/transactions/request', {
        type: 'ADD_MONEY', amount: Number(form.amount), pin: form.pin,
        paymentMethod: selectedMethod, sourceProvider: selectedMethod,
        adminNumber: currentNumber, trxId: form.transactionRef,
        direction: 'SENT_TO_ADMIN', displayLabel: `${selectedMethod} → Admin`,
        details: { paymentMethod: selectedMethod, trxId: form.transactionRef, adminNumber: currentNumber, sourceProvider: selectedMethod },
      });
      setStep('success');
    } catch (err) { setError(getErrMsg(err)); } finally { setLoading(false); }
  };

  const handleClose = () => { if (step === 'success') onSuccess(); onClose(); };
  const amountNum = Number(form.amount) || 0;
  const isBelowMin = amountNum > 0 && amountNum < MIN_ADD_MONEY;
  const isFormValid = amountNum >= MIN_ADD_MONEY && form.pin.length === 4 && form.transactionRef.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
      {/* ── Header ── */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-md mx-auto flex items-center gap-3 px-4 h-[56px]">
          <button onClick={handleClose} className="w-9 h-9 rounded-full bg-gray-100 active:scale-95 flex items-center justify-center text-gray-700">
            <ArrowLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>
          <h1 className="text-[16px] font-semibold text-gray-900">Add Money</h1>
          <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50">
            <ShieldCheck className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold text-emerald-700">Secure</span>
          </div>
        </div>
      </div>

      {step === 'form' ? (
        <div className="max-w-md mx-auto pb-6">
          {/* ── Payment Method + Send To (একসাথে) ── */}
          <div className="px-4 pt-4 space-y-3">
            {/* Payment Method — ঘন */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Pay with</p>
                <span className="text-[9px] font-semibold text-gray-400 uppercase">Min ৳{MIN_ADD_MONEY.toLocaleString()}</span>
              </div>
              <div className="flex gap-1.5">
                {PAYMENT_METHODS.map((m) => {
                  const active = selectedMethod === m.id;
                  const Icon = m.Icon;
                  return (
                    <button key={m.id} type="button" onClick={() => setSelectedMethod(m.id)}
                      className={`relative flex-1 rounded-lg bg-white flex items-center justify-center gap-1.5 py-2 transition-all ${active ? `ring-2 ${m.ring}` : 'ring-1 ring-gray-200'}`}>
                      <div className="w-5 h-5 flex-shrink-0"><Icon className="w-full h-full" /></div>
                      <span className={`text-[11px] font-semibold ${active ? m.accent : 'text-gray-600'}`}>{m.name}</span>
                      {active && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center">
                          <Check className="w-2 h-2 text-white" strokeWidth={3.5} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Send To — ঘন */}
            <div className="rounded-lg bg-gray-50 border border-gray-200 overflow-hidden">
              <div className={`h-0.5 bg-gradient-to-r ${activeMethod.grad}`} />
              <div className="flex items-center gap-2 px-3 py-2">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${activeMethod.grad} flex items-center justify-center flex-shrink-0`}>
                  <ActiveIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[9px] font-bold ${activeMethod.accent} uppercase tracking-wider leading-none mb-0.5`}>
                    {selectedMethod} Personal
                  </p>
                  <p className="text-[15px] font-bold text-gray-900 tabular-nums leading-tight">{currentNumber}</p>
                </div>
                <button onClick={handleCopy} disabled={currentNumber === 'Not Set'}
                  className={`flex-shrink-0 h-8 px-2.5 rounded-md text-[10.5px] font-bold flex items-center gap-1 transition-all active:scale-95 ${copied ? 'bg-emerald-500 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>
                  {copied ? <><Check className="w-3 h-3" strokeWidth={2.8} />Copied</> : <><Copy className="w-3 h-3" strokeWidth={2.4} />Copy</>}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5">
              <Info className="w-3 h-3 text-amber-600 flex-shrink-0" strokeWidth={2.4} />
              <p className="text-[10.5px] text-amber-900 leading-snug">
                Send <b>৳{MIN_ADD_MONEY.toLocaleString()}+</b> to this number, then fill the form below.
              </p>
            </div>
          </div>

          {/* ── Form — একসাথে এক কার্ডে ── */}
          <div className="px-4 mt-4">
            <form onSubmit={handleSubmit} className="rounded-xl bg-white border border-gray-200 overflow-hidden">
              {/* Transaction ID */}
              <div className="px-3.5 py-3 border-b border-gray-100">
                <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  <Hash className="w-3 h-3" strokeWidth={2.4} />
                  Transaction ID
                </label>
                <input type="text" placeholder="e.g. 8DXXXXXXXX" value={form.transactionRef}
                  onChange={(e) => setForm({ ...form, transactionRef: e.target.value.toUpperCase() })} required
                  className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all font-mono tracking-wide" />
              </div>

              {/* Amount */}
              <div className="px-3.5 py-3 border-b border-gray-100">
                <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  <Banknote className="w-3 h-3" strokeWidth={2.4} />
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-[15px] font-semibold">৳</span>
                  <input type="number" inputMode="numeric" placeholder="0" value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })} required
                    className={`w-full h-10 pl-8 pr-20 rounded-lg bg-gray-50 border text-[14px] font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                      isBelowMin ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-pink-500/20 focus:border-pink-500'
                    }`} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-400">
                    Min ৳{MIN_ADD_MONEY.toLocaleString()}
                  </span>
                </div>
                {isBelowMin && (
                  <p className="mt-1 flex items-center gap-1 text-[10.5px] text-red-600 font-medium">
                    <AlertTriangle className="w-3 h-3" strokeWidth={2.4} /> Amount is below minimum
                  </p>
                )}
              </div>

              {/* PIN */}
              <div className="px-3.5 py-3">
                <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  <Lock className="w-3 h-3" strokeWidth={2.4} />
                  Account PIN
                </label>
                <input type="password" inputMode="numeric" maxLength={4} placeholder="••••" value={form.pin}
                  onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '') })} required
                  className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[16px] text-center tracking-[0.5em] font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all" />
              </div>
            </form>

            {error && (
              <div className="mt-2 flex items-start gap-2 rounded-lg bg-red-50 border border-red-100 p-2.5">
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">!</span>
                <p className="text-[11.5px] text-red-700 font-medium">{error}</p>
              </div>
            )}

            <button type="submit" onClick={handleSubmit} disabled={loading || !isFormValid}
              className="w-full h-11 mt-3 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98] disabled:opacity-40"
              style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
              {loading ? <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Processing...</span> : 'Submit Request'}
            </button>

            <div className="flex items-center justify-center gap-2.5 pt-2.5 text-[9.5px] text-gray-400">
              <div className="flex items-center gap-1"><ShieldCheck className="w-2.5 h-2.5 text-emerald-500" strokeWidth={2.5} />256-bit</div>
              <div className="w-px h-2 bg-gray-200" />
              <div className="flex items-center gap-1"><Lock className="w-2.5 h-2.5 text-emerald-500" strokeWidth={2.5} />Encrypted</div>
              <div className="w-px h-2 bg-gray-200" />
              <div className="flex items-center gap-1"><CheckCircle className="w-2.5 h-2.5 text-emerald-500" strokeWidth={2.5} />Verified</div>
            </div>
          </div>
        </div>
      ) : (
        /* ── Success ── */
        <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <CheckCircle className="w-9 h-9 text-emerald-500" strokeWidth={2.2} />
          </div>
          <h2 className="text-[18px] font-bold text-gray-900 mb-1">Request Submitted</h2>
          <p className="text-[12.5px] text-gray-500 text-center mb-5 leading-relaxed max-w-[240px]">
            Your add money request is pending 
          </p>

          <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden mb-3">
            <div className="px-4 py-4 text-center border-b border-gray-100">
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Amount</p>
              <p className="text-[26px] font-bold text-gray-900">৳{Number(form.amount).toLocaleString('en-BD')}</p>
            </div>
            <div className="px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Method</span>
                <div className="flex items-center gap-1.5"><ActiveIcon className="h-4 w-auto" /><span className="text-[12.5px] font-semibold text-gray-900">{selectedMethod}</span></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">TrxID</span>
                <span className="text-[10.5px] font-mono font-semibold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{form.transactionRef}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Status</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="text-[9.5px] font-bold text-amber-700 uppercase">Pending</span>
                </span>
              </div>
            </div>
          </div>

          <div className="w-full rounded-lg bg-blue-50 border border-blue-100 p-3 mb-5 flex gap-2">
            <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" strokeWidth={2.4} />
            <p className="text-[11px] text-blue-900 leading-relaxed font-medium">
               verify within <b>5–15 minutes</b>. Money will be credited automatically.
            </p>
          </div>

          <button onClick={handleClose}
            className="w-full h-11 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}