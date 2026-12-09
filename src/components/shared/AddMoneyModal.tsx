'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft, Loader2, Copy, Check, Info,
  ShieldCheck, Hash, Banknote, Lock, 
  Clock, AlertTriangle, CheckCircle2, X
} from 'lucide-react';
import { Bkash, Nagad, Rocket } from 'react-bangla-pay-icons';
import { api, getErrMsg } from '@/components/lib/api';

// International Banking Theme Colors
const BANK_BLUE = '#0F172A'; 
const BANK_BLUE_LIGHT = '#1E293B'; 
const MIN_ADD_MONEY = 50;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  contacts?: any[];
}

const PAYMENT_METHODS = [
  { id: 'bKash',  name: 'bKash',  Icon: Bkash,  accent: 'text-[#E2136E]' },
  { id: 'Nagad',  name: 'Nagad',  Icon: Nagad,  accent: 'text-[#EC1C24]' },
  { id: 'Rocket', name: 'Rocket', Icon: Rocket, accent: 'text-[#8C3494]' },
];

export function AddMoneyModal({ isOpen, onClose, onSuccess, contacts = [] }: Props) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('bKash');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ transactionRef: '', amount: '', pin: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('form'); 
      setShowSuccessModal(false);
      setForm({ transactionRef: '', amount: '', pin: '' });
      setSelectedMethod('bKash'); 
      setError(''); 
      setCopied(false);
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
    
    const numericAmount = Number(form.amount);
    if (!form.amount || isNaN(numericAmount) || numericAmount < MIN_ADD_MONEY) {
      return setError(`Minimum amount is ৳${MIN_ADD_MONEY.toLocaleString()}`);
    }
    
    setLoading(true);
    try {
      await api.post('/transactions/request', {
        type: 'ADD_MONEY', 
        amount: Number(numericAmount), 
        pin: String(form.pin),
        paymentMethod: selectedMethod, 
        sourceProvider: selectedMethod,
        adminNumber: currentNumber, 
        trxId: String(form.transactionRef).trim(),
        direction: 'SENT_TO_ADMIN', 
        displayLabel: `${selectedMethod} → Admin`,
        details: { 
          paymentMethod: selectedMethod, 
          trxId: String(form.transactionRef).trim(), 
          adminNumber: currentNumber, 
          sourceProvider: selectedMethod 
        },
      });
      setStep('success');
      setShowSuccessModal(true);
    } catch (err: any) { 
      setError(getErrMsg(err) || 'Request failed. Please try again.'); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleClose = () => { 
    if (step === 'success') onSuccess(); 
    onClose(); 
  };

  const handleModalDone = () => {
    setShowSuccessModal(false);
    handleClose();
  };
  
  const amountNum = Number(form.amount) || 0;
  const isBelowMin = amountNum > 0 && amountNum < MIN_ADD_MONEY;
  const isFormValid = amountNum >= MIN_ADD_MONEY && form.pin.length === 4 && form.transactionRef.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto font-sans">
      
      {/* HEADER */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-lg mx-auto flex items-center gap-2 px-4 h-[56px]">
          <button 
            onClick={handleClose} 
            className="w-9 h-9 rounded-full bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>
          <h1 className="text-[16px] font-bold text-slate-900 tracking-tight">Add Money</h1>
          <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100">
            <ShieldCheck className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wide">Secure</span>
          </div>
        </div>
      </div>

      {step === 'form' ? (
        <div className="max-w-lg mx-auto pb-8">
          
          <div className="px-4 pt-5 space-y-4">
            
            {/* Payment Method Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Payment Method</p>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Min ৳{MIN_ADD_MONEY.toLocaleString()}</span>
              </div>
              <div className="flex gap-2">
                {PAYMENT_METHODS.map((m) => {
                  const active = selectedMethod === m.id;
                  const Icon = m.Icon;
                  return (
                    <button 
                      key={m.id} 
                      type="button" 
                      onClick={() => setSelectedMethod(m.id)}
                      className={`relative flex-1 rounded-xl bg-white flex items-center justify-center gap-1.5 py-2.5 transition-all border-[1.5px] ${
                        active ? `border-slate-900 shadow-sm` : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-5 h-5 flex-shrink-0"><Icon className="w-full h-full" /></div>
                      <span className={`text-[12px] font-bold ${active ? 'text-slate-900' : 'text-slate-500'}`}>{m.name}</span>
                      {active && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-900 flex items-center justify-center border-2 border-white shadow-sm">
                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Send To Card */}
            <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="h-1 bg-slate-900" />
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">
                    {selectedMethod} Personal
                  </p>
                  <p className="text-[16px] font-black text-slate-900 tabular-nums tracking-tight">{currentNumber}</p>
                </div>
                <button 
                  onClick={handleCopy} 
                  disabled={currentNumber === 'Not Set'}
                  className={`flex-shrink-0 h-8 px-3 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 border ${
                    copied ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200'
                  }`}
                >
                  {copied ? <><Check className="w-3.5 h-3.5" strokeWidth={2.8} />Copied</> : <><Copy className="w-3.5 h-3.5" strokeWidth={2.4} />Copy</>}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-blue-50 border border-blue-100 px-3 py-2.5">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" strokeWidth={2.4} />
              <p className="text-[11px] text-blue-900 leading-relaxed font-medium">
                Please send <b>৳{MIN_ADD_MONEY.toLocaleString()}+</b> to the number above, then fill out the form below.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="px-4 mt-4">
            <form onSubmit={handleSubmit} className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              
              {/* Transaction ID */}
              <div className="px-4 py-3.5 border-b border-slate-100">
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  <Hash className="w-3.5 h-3.5" strokeWidth={2.4} /> Transaction ID
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. 8DXXXXXXXX" 
                  value={form.transactionRef}
                  onChange={(e) => setForm({ ...form, transactionRef: e.target.value.toUpperCase() })} 
                  required
                  className="w-full h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 text-[14px] font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all font-mono tracking-wide" 
                />
              </div>

              {/* Amount */}
              <div className="px-4 py-3.5 border-b border-slate-100">
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  <Banknote className="w-3.5 h-3.5" strokeWidth={2.4} /> Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-[16px] font-bold">৳</span>
                  <input 
                    type="number" 
                    inputMode="numeric" 
                    placeholder="0.00" 
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })} 
                    required
                    className={`w-full h-11 pl-8 pr-20 rounded-lg bg-slate-50 border text-[16px] font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                      isBelowMin ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-200 focus:ring-slate-900/10 focus:border-slate-900'
                    }`} 
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                    BDT
                  </span>
                </div>
                {isBelowMin && (
                  <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-rose-600 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2.4} /> Minimum ৳{MIN_ADD_MONEY} required
                  </p>
                )}
              </div>

              {/* PIN */}
              <div className="px-4 py-3.5">
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  <Lock className="w-3.5 h-3.5" strokeWidth={2.4} /> Account PIN
                </label>
                <input 
                  type="password" 
                  inputMode="numeric" 
                  maxLength={4} 
                  placeholder="••••" 
                  value={form.pin}
                  onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '') })} 
                  required
                  className="w-full h-11 px-3 rounded-lg bg-slate-50 border border-slate-200 text-[18px] text-center tracking-[0.5em] font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all" 
                />
              </div>
            </form>

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-100 p-3">
                <div className="flex-shrink-0 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">!</div>
                <p className="text-[12px] text-rose-700 font-bold leading-snug">{error}</p>
              </div>
            )}

            <button 
              type="submit" 
              onClick={handleSubmit} 
              disabled={loading || !isFormValid}
              className="w-full h-11 mt-5 rounded-lg text-white font-bold text-[14px] transition-all active:scale-[0.98] disabled:opacity-50 shadow-md shadow-slate-900/10"
              style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_LIGHT} 100%)` }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Processing...</span>
              ) : 'Confirm Add Money'}
            </button>

            <div className="flex items-center justify-center gap-3 pt-4 text-[10px] text-slate-400 font-semibold">
              <div className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.5} />256-bit SSL</div>
              <div className="w-px h-2.5 bg-slate-200" />
              <div className="flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.5} />Encrypted</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-lg mx-auto px-5 py-10 flex flex-col items-center justify-center min-h-[70vh]">
           <h2 className="text-[20px] font-bold text-slate-900 mb-2">Request Submitted</h2>
           <p className="text-slate-500 text-center mb-6">Your request is being processed.</p>
        </div>
      )}

      {/* ── ✅ SUCCESS MODAL ── */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-[20px] w-full max-w-sm shadow-2xl overflow-hidden relative">
            
            <button 
              onClick={handleModalDone}
              className="absolute top-3 right-3 w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors z-10"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.5} />
            </button>

            <div className="p-5 pt-8 flex flex-col items-center text-center">
              
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 border-[4px] border-white shadow-[0_0_15px_rgba(16,185,129,0.15)] relative">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" strokeWidth={2.2} />
                <div className="absolute inset-0 rounded-full border border-emerald-100 animate-ping opacity-20" />
              </div>

              <h2 className="text-[20px] font-black text-slate-900 tracking-tight mb-1">Request Received!</h2>
              <p className="text-[12px] text-slate-500 font-medium leading-relaxed mb-5">
                Your add money request of <b className="text-slate-800">৳{Number(form.amount).toLocaleString('en-BD')}</b> has been successfully submitted.
              </p>

              <div className="w-full bg-slate-50 rounded-xl border border-slate-100 p-3.5 mb-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] text-slate-500 font-semibold">Method</span>
                  <div className="flex items-center gap-1">
                    <ActiveIcon className="h-3.5 w-auto" />
                    <span className="text-[12px] font-bold text-slate-800">{selectedMethod}</span>
                  </div>
                </div>
                <div className="h-px bg-slate-200/60 w-full mb-2.5" />
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] text-slate-500 font-semibold">TrxID</span>
                  <span className="text-[11px] font-bold text-slate-800 font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">{form.transactionRef}</span>
                </div>
                <div className="h-px bg-slate-200/60 w-full mb-2.5" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-semibold">Status</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100/50 border border-amber-200/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-[9px] font-bold text-amber-700 uppercase tracking-wide">Pending</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium bg-slate-50 px-2.5 py-1.5 rounded-lg w-full justify-center mb-5">
                <Clock className="w-3 h-3" /> Verification takes 5-15 minutes.
              </div>

              <button 
                onClick={handleModalDone}
                className="w-full h-10 rounded-lg text-white font-bold text-[14px] transition-all active:scale-[0.98] shadow-md shadow-slate-900/10"
                style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_LIGHT} 100%)` }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}