'use client';

import { useState, useEffect } from 'react';
import { 
  ArrowLeft, FileText, CheckCircle2, Loader2, 
  ChevronDown, Hash, Banknote, Lock, ShieldCheck 
} from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';

// ব্যাংকিং থিম কালার (Navy Blue)
const BANK_BLUE = '#1E3A8A'; 
const BANK_BLUE_DARK = '#172554'; 

interface Props { 
  isOpen: boolean; 
  onClose: () => void; 
  onSuccess: () => void; 
}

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
      setStep('category'); 
      setCategory(''); 
      setBiller('');
      setAccountNo(''); 
      setAmount(''); 
      setPin(''); 
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentCat = CATEGORIES.find(c => c.id === category);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    
    // ✅ Frontend Validation
    if (!biller) return setError('অনুগ্রহ করে বিলার সিলেক্ট করুন');
    if (!accountNo) return setError('অনুগ্রহ করে অ্যাকাউন্ট/মিটার নম্বর দিন');
    
    const numericAmount = Number(amount);
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      return setError('সঠিক এমাউন্ট দিন');
    }
    if (pin.length !== 4) return setError('৪ ডিজিটের পিন দিন');
    
    setLoading(true);
    try {
      // ✅ Zod Schema অনুযায়ী Payload তৈরি
      const payload = {
        category: String(category).toUpperCase(), // Zod এনাম সাধারণত Uppercase হয় (যেমন: ELECTRICITY)
        accountNumber: String(accountNo).trim(),
        amount: Number(numericAmount * 100), // পয়সায় কনভার্ট করে Integer নিশ্চিত করা হলো
        pin: String(pin).trim(), 
      };

      console.log('🚀 Sending Payload:', payload);

      const res = await api.post('/bill-payments/pay', payload);
      console.log('✅ Success Response:', res.data);
      setStep('success');
    } catch (err: any) { 
      console.error('❌ Backend Error:', err?.response?.data); // ব্রাউজার কনসোলে এরর দেখুন
      
      const backendData = err?.response?.data;
      const backendMsg = backendData?.message;
      
      // Zod এরর ডিটেইলস সুন্দরভাবে দেখানোর জন্য
      if (backendData?.errors) {
         if (Array.isArray(backendData.errors)) {
            setError(backendData.errors.map((e: any) => e.message || e).join(', '));
         } else if (backendData.errors.body?.fieldErrors) {
            const fields = backendData.errors.body.fieldErrors;
            const msgs = Object.keys(fields).map(k => `${k}: ${fields[k]}`).join(', ');
            setError(msgs || 'Validation failed');
         } else {
            setError(backendMsg || 'Validation failed');
         }
      } else {
         setError(backendMsg || getErrMsg(err) || 'পেমেন্ট ব্যর্থ হয়েছে'); 
      }
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 overflow-y-auto font-sans">
      
      {/* HEADER */}
      <div 
        className="sticky top-0 z-20 text-white shadow-sm"
        style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_DARK} 100%)` }}
      >
        <div className="max-w-md mx-auto flex items-center gap-3 px-4 h-[60px]">
          <button
            onClick={step === 'category' ? onClose : () => setStep('category')}
            className="w-8 h-8 rounded-md bg-white/10 active:scale-95 flex items-center justify-center border border-white/20"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
          </button>
          <h1 className="text-[16px] font-bold">
            {step === 'category' ? 'Pay Bill' : step === 'form' ? `${category} Bill` : 'Payment Successful'}
          </h1>
          <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded border border-white/20 bg-white/10">
            <ShieldCheck className="w-3 h-3 text-green-400" />
            <span className="text-[9px] font-bold">SECURE</span>
          </div>
        </div>
      </div>

      {/* STEP 1: Category */}
      {step === 'category' && (
        <div className="max-w-md mx-auto px-4 pt-6 pb-10">
          <p className="text-[12px] font-bold text-slate-500 uppercase tracking-wide mb-3">
            Select Bill Type
          </p>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setCategory(cat.id); setStep('form'); }}
                className="flex items-center gap-3 rounded-xl bg-white border border-slate-200 p-3.5 active:scale-[0.98] transition-all hover:border-blue-400 hover:shadow-md text-left group"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-[18px] border border-slate-100 group-hover:bg-blue-50 transition-colors"
                  style={{ background: `${cat.color}15` }}
                >
                  {cat.emoji}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-slate-800 leading-tight">{cat.label}</p>
                  <p className="text-[10px] font-medium text-slate-500 mt-0.5">{BILLERS[cat.id]?.length} billers</p>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-xl bg-white border border-slate-200 p-4 flex gap-3 shadow-sm">
            <FileText className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" strokeWidth={2.2} />
            <p className="text-[12px] text-slate-600 leading-relaxed font-medium">
              আপনার বিলের ধরন সিলেক্ট করুন। পরবর্তী পেজে বিলার এবং অ্যাকাউন্ট নম্বর দিয়ে সহজেই বিল পরিশোধ করতে পারবেন।
            </p>
          </div>
        </div>
      )}

      {/* STEP 2: Form */}
      {step === 'form' && (
        <div className="max-w-md mx-auto px-4 pt-6 pb-10">
          
          {/* Summary Card */}
          <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden mb-4">
            <div className="px-4 py-3 flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-[18px]"
                style={{ background: `${currentCat?.color}15` }}
              >
                {currentCat?.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-bold text-slate-800">{category} Bill</p>
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">Choose biller & enter details</p>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <form onSubmit={handleSubmit} className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            
            {/* Biller Select */}
            <div className="px-4 py-4 border-b border-slate-100">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-2 uppercase tracking-wide">
                <FileText className="w-3.5 h-3.5" strokeWidth={2.4} /> Biller
              </label>
              <div className="relative">
                <select
                  value={biller}
                  onChange={(e) => setBiller(e.target.value)}
                  className="w-full h-12 px-3 pr-9 rounded-lg bg-slate-50 border border-slate-300 text-[14px] font-bold text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-all"
                >
                  <option value="" disabled>Select {category} biller</option>
                  {BILLERS[category]?.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" strokeWidth={2.4} />
              </div>
            </div>

            {/* Account Number */}
            <div className="px-4 py-4 border-b border-slate-100">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-2 uppercase tracking-wide">
                <Hash className="w-3.5 h-3.5" strokeWidth={2.4} /> Account / Meter No.
              </label>
              <input
                type="text"
                placeholder="Enter account number"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                required
                className="w-full h-12 px-3 rounded-lg bg-slate-50 border border-slate-300 text-[14px] font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-all"
              />
            </div>

            {/* Amount */}
            <div className="px-4 py-4 border-b border-slate-100">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-2 uppercase tracking-wide">
                <Banknote className="w-3.5 h-3.5" strokeWidth={2.4} /> Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-[16px] font-bold">৳</span>
                <input
                  type="number"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full h-12 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-300 text-[15px] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            {/* PIN */}
            <div className="px-4 py-4">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-2 uppercase tracking-wide">
                <Lock className="w-3.5 h-3.5" strokeWidth={2.4} /> Transaction PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                required
                className="w-full h-12 px-3 rounded-lg bg-slate-50 border border-slate-300 text-[18px] text-center tracking-[0.5em] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 transition-all"
              />
            </div>
          </form>

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3">
              <span className="flex-shrink-0 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">!</span>
              <p className="text-[12px] text-rose-700 font-bold">{error}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full h-12 mt-4 rounded-lg text-white font-bold text-[15px] transition-all active:scale-[0.98] disabled:opacity-60 shadow-md shadow-blue-900/20"
            style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_DARK} 100%)` }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Processing...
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
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4 border border-emerald-100 shadow-sm">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" strokeWidth={2.2} />
          </div>
          <h2 className="text-[20px] font-black text-slate-900 mb-1">Bill Paid Successfully</h2>
          <p className="text-[13px] font-medium text-slate-500 text-center mb-6 max-w-[260px] leading-relaxed">
            আপনার <strong className="text-slate-800">{biller}</strong> বিল সফলভাবে পরিশোধিত হয়েছে।
          </p>

          <div className="w-full rounded-xl bg-white border border-slate-200 overflow-hidden mb-6 shadow-sm">
            <div className="px-4 py-5 text-center border-b border-slate-100 bg-slate-50/50">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Amount Paid</p>
              <p className="text-[28px] font-black text-slate-900">৳{Number(amount).toLocaleString('en-BD')}</p>
            </div>
            <div className="px-4 py-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-slate-500 font-semibold">Category</span>
                <span className="text-[13px] font-bold text-slate-800">{category}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-slate-500 font-semibold">Biller</span>
                <span className="text-[13px] font-bold text-slate-800">{biller}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-slate-500 font-semibold">Account</span>
                <span className="text-[12px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{accountNo}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-slate-500 font-semibold">Status</span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">Paid</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => { onSuccess(); onClose(); }}
            className="w-full h-12 rounded-lg text-white font-bold text-[15px] transition-all active:scale-[0.98] shadow-md shadow-blue-900/20"
            style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_DARK} 100%)` }}
          >
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
}