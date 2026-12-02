'use client';
import { useState, useEffect } from 'react';
import {
  X, CheckCircle2, Loader2, ShieldCheck, Lock,
  Send, Smartphone, Hash, AlertTriangle, ArrowLeft,
} from 'lucide-react';
import { Bkash, Nagad, Rocket } from 'react-bangla-pay-icons';
import { api } from '@/components/lib/api';
import { getAdmin } from '@/components/lib/auth';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  serviceName: string;
}

const SEND_PROVIDERS = [
  { id: 'bKash',  name: 'bKash',  Icon: Bkash,  ring: 'ring-[#E2136E]', accent: 'text-[#E2136E]' },
  { id: 'Nagad',  name: 'Nagad',  Icon: Nagad,  ring: 'ring-[#EC1C24]', accent: 'text-[#EC1C24]' },
  { id: 'Rocket', name: 'Rocket', Icon: Rocket, ring: 'ring-[#8C3494]', accent: 'text-[#8C3494]' },
];

export function ServiceModal({ isOpen, onClose, onSuccess, serviceName }: Props) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [trxId, setTrxId] = useState('');
  const [mobile, setMobile] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('bKash');
  const [submittedAmount, setSubmittedAmount] = useState('');

  const user = getAdmin();
  const myPhone = user?.phone || '';

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setAmount(''); setPin(''); setTrxId(''); setMobile('');
      setError(''); setSelectedProvider('bKash'); setSubmittedAmount('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isSendMoney = serviceName === 'Send Money';
  const isAddMoney = serviceName === 'Add Money';
  const isRecharge = serviceName === 'Recharge';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!amount || Number(amount) <= 0) return setError('সঠিক পরিমাণ লিখুন');
    if (pin.length !== 4) return setError('পিন অবশ্যই ৪ সংখ্যার হতে হবে');
    if (isSendMoney && !mobile) return setError('প্রাপকের মোবাইল নম্বর প্রয়োজন');
    if (isSendMoney && mobile.length !== 11) return setError('প্রাপকের নম্বর ১১ সংখ্যার হতে হবে');
    if (isRecharge && !mobile) return setError('মোবাইল নম্বর প্রয়োজন');
    if (isAddMoney && !trxId) return setError('ট্রানজেকশন আইডি প্রয়োজন');
    if (isSendMoney && myPhone && mobile === myPhone) {
      return setError('নিজের নাম্বারে টাকা পাঠানো যাবে না।');
    }

    setLoading(true);
    try {
      let txType = 'SEND_MONEY';
      if (isAddMoney) txType = 'ADD_MONEY';
      else if (isRecharge) txType = 'RECHARGE';

      const details: any = {};
      if (isSendMoney) { details.receiver = mobile; details.provider = selectedProvider; details.providerName = selectedProvider; }
      if (isRecharge) { details.mobile = mobile; details.provider = 'RECHARGE'; }
      if (isAddMoney) { details.trxId = trxId; details.paymentMethod = 'bKash'; }

      await api.post('/transactions/request', {
        type: txType, amount: Number(amount), pin, details,
      });

      setSubmittedAmount(amount);
      setStep('success');
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 2000];
  const blockedSelf = isSendMoney && !!myPhone && mobile === myPhone;

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
      {/* ── Header (banking app style) ── */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-md mx-auto flex items-center gap-3 px-4 h-[56px]">
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-gray-100 active:scale-95 flex items-center justify-center text-gray-700">
            <ArrowLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>
          <h1 className="text-[16px] font-semibold text-gray-900">{serviceName}</h1>
          <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50">
            <ShieldCheck className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold text-emerald-700">Secure</span>
          </div>
        </div>
      </div>

      {step === 'form' ? (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto pb-6">
          <div className="px-4 pt-4 space-y-3">
            {/* Provider selection — compact pill row */}
            {isSendMoney && (
              <div>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Provider</p>
                <div className="flex gap-1.5">
                  {SEND_PROVIDERS.map((p) => {
                    const active = selectedProvider === p.id;
                    const Icon = p.Icon;
                    return (
                      <button key={p.id} type="button" onClick={() => setSelectedProvider(p.id)}
                        className={`relative flex-1 rounded-lg bg-white flex items-center justify-center gap-1.5 py-2 transition-all ${active ? `ring-2 ${p.ring}` : 'ring-1 ring-gray-200'}`}>
                        <div className="w-5 h-5 flex-shrink-0"><Icon className="w-full h-full" /></div>
                        <span className={`text-[11px] font-semibold ${active ? p.accent : 'text-gray-600'}`}>{p.name}</span>
                        {active && (
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center">
                            <CheckCircle2 className="w-2 h-2 text-white" strokeWidth={3.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Single card form — dense */}
            <div className="rounded-xl bg-white border border-gray-200 overflow-hidden">
              {/* Receiver / Mobile */}
              {(isSendMoney || isRecharge) && (
                <div className="px-3.5 py-3 border-b border-gray-100">
                  <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                    <Hash className="w-3 h-3" strokeWidth={2.4} />
                    {isSendMoney ? 'Receiver Number' : 'Mobile Number'}
                  </label>
                  <input
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    required
                    maxLength={11}
                    className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                  />
                  {blockedSelf && (
                    <p className="mt-1 flex items-center gap-1 text-[10.5px] text-red-600 font-medium">
                      <AlertTriangle className="w-3 h-3" strokeWidth={2.4} /> নিজের নাম্বারে পাঠানো যাবে না
                    </p>
                  )}
                </div>
              )}

              {/* Amount */}
              <div className="px-3.5 py-3 border-b border-gray-100">
                <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  <span className="text-[11px]">৳</span> Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-[15px] font-semibold">৳</span>
                  <input
                    type="number"
                    placeholder="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    min={1}
                    className="w-full h-10 pl-8 pr-3 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div className="flex gap-1.5 mt-2">
                  {quickAmounts.map((q) => (
                    <button key={q} type="button" onClick={() => setAmount(String(q))}
                      className="flex-1 h-7 rounded-md bg-gray-100 hover:bg-gray-200 text-[10.5px] font-semibold text-gray-700 transition-colors">
                      ৳{q}
                    </button>
                  ))}
                </div>
              </div>

              {/* TrxID (Add Money only) */}
              {isAddMoney && (
                <div className="px-3.5 py-3 border-b border-gray-100">
                  <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                    <Hash className="w-3 h-3" strokeWidth={2.4} />
                    Transaction ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 8DXXXXXXXX"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                    required
                    className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[13px] font-mono font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all tracking-wide"
                  />
                </div>
              )}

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
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-100 p-2.5">
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">!</span>
                <p className="text-[11.5px] text-red-700 font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || blockedSelf}
              className="w-full h-11 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98] disabled:opacity-40"
              style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                </span>
              ) : (
                `Confirm ${serviceName}`
              )}
            </button>

            <div className="flex items-center justify-center gap-3 pt-2 text-[10px] text-gray-400">
              <div className="flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-emerald-500" strokeWidth={2.5} />256-bit</div>
              <div className="w-px h-2.5 bg-gray-200" />
              <div className="flex items-center gap-1"><Lock className="w-3 h-3 text-emerald-500" strokeWidth={2.5} />Encrypted</div>
            </div>
          </div>
        </form>
      ) : (
        /* ── Success ── */
        <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9 text-emerald-500" strokeWidth={2.2} />
          </div>
          <h2 className="text-[18px] font-bold text-gray-900 mb-1">
            {isAddMoney ? 'Request Submitted' : 'Amount Deducted'}
          </h2>
          <p className="text-[12.5px] text-gray-500 text-center mb-5 leading-relaxed max-w-[260px]">
            {isAddMoney
              ? `Your request to add ৳${submittedAmount} is pending .`
              : `৳${submittedAmount} has been deducted. It will reach ${mobile} .`}
          </p>

          <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden mb-4">
            <div className="px-4 py-4 text-center border-b border-gray-100">
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Amount</p>
              <p className="text-[26px] font-bold text-gray-900">৳{Number(submittedAmount).toLocaleString('en-BD')}</p>
            </div>
            <div className="px-4 py-3 space-y-2.5">
              {isSendMoney && (
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] text-gray-500 font-medium">Provider</span>
                  <span className="text-[12.5px] font-semibold text-gray-900">{selectedProvider}</span>
                </div>
              )}
              {(isSendMoney || isRecharge) && (
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] text-gray-500 font-medium">{isSendMoney ? 'Receiver' : 'Mobile'}</span>
                  <span className="text-[12.5px] font-semibold text-gray-900 tabular-nums">{mobile}</span>
                </div>
              )}
              {isAddMoney && (
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] text-gray-500 font-medium">TrxID</span>
                  <span className="text-[10.5px] font-mono font-semibold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{trxId}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Status</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="text-[9.5px] font-bold text-amber-700 uppercase">Pending</span>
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