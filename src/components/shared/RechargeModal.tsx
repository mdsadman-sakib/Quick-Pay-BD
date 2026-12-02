'use client';
import { useState, useEffect } from 'react';
import {
  ArrowLeft, Phone, CheckCircle2, Loader2, Smartphone,
  Signal, Zap, Package, ChevronRight, User, Hash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api, getErrMsg } from '@/components/lib/api';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  contacts?: any[];
}

const OPERATORS = [
  { id: 'gp', name: 'GP', fullName: 'Grameenphone', primaryColor: '#00A5E5', secondaryColor: '#0071BC', ringColor: 'ring-[#00A5E5]' },
  { id: 'robi', name: 'Robi', fullName: 'Robi Axiata', primaryColor: '#E60013', secondaryColor: '#B80010', ringColor: 'ring-[#E60013]' },
  { id: 'airtel', name: 'Airtel', fullName: 'Airtel Bangladesh', primaryColor: '#E40000', secondaryColor: '#B00000', ringColor: 'ring-[#E40000]' },
  { id: 'bl', name: 'Banglalink', fullName: 'Banglalink Digital', primaryColor: '#F58220', secondaryColor: '#D96908', ringColor: 'ring-[#F58220]' },
  { id: 'teletalk', name: 'Teletalk', fullName: 'Teletalk Bangladesh', primaryColor: '#00843D', secondaryColor: '#006228', ringColor: 'ring-[#00843D]' },
  { id: 'skitto', name: 'Skitto', fullName: 'Skitto', primaryColor: '#7B2D8E', secondaryColor: '#5A1F68', ringColor: 'ring-[#7B2D8E]' },
];

const OPERATOR_MAP: Record<string, string> = {
  gp: 'GRAMEENPHONE',
  robi: 'ROBI',
  airtel: 'AIRTEL',
  bl: 'BANGLALINK',
  teletalk: 'TELETALK',
  skitto: 'SKITTO',
};

function SimIcon({ operator, className = 'w-10 h-10', showName = true }: {
  operator: typeof OPERATORS[0];
  className?: string;
  showName?: boolean;
}) {
  return (
    <div className={`relative ${className} rounded-lg overflow-hidden shadow-md`}
      style={{ background: `linear-gradient(135deg, ${operator.primaryColor} 0%, ${operator.secondaryColor} 100%)` }}>
      <svg className="absolute top-0 right-0" width="40%" height="40%" viewBox="0 0 20 20" fill="none">
        <path d="M20 0 L20 12 L8 0 Z" fill="rgba(0,0,0,0.15)" />
      </svg>
      <div className="absolute inset-0 opacity-20">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="20" y="30" width="15" height="40" rx="2" fill="rgba(255,255,255,0.4)" />
          <rect x="40" y="30" width="15" height="40" rx="2" fill="rgba(255,255,255,0.4)" />
          <rect x="60" y="30" width="15" height="40" rx="2" fill="rgba(255,255,255,0.4)" />
        </svg>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        {showName && (
          <span className="text-white font-black text-[10px] tracking-tight drop-shadow-lg">
            {operator.name.slice(0, 4).toUpperCase()}
          </span>
        )}
      </div>
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
    </div>
  );
}

function parseBackendError(data: any, fallback: string): string {
  if (!data) return fallback;
  const fieldErrors = data?.errors?.fieldErrors;
  if (fieldErrors && typeof fieldErrors === 'object') {
    const msgs = Object.entries(fieldErrors)
      .filter(([_, v]) => (Array.isArray(v) ? v.length > 0 : !!v))
      .map(([field, val]: any) => {
        const message = Array.isArray(val) ? val.join(', ') : String(val);
        return `${field}: ${message}`;
      })
      .join(' | ');
    if (msgs) return msgs;
  }
  const formErrors = data?.errors?.formErrors;
  if (Array.isArray(formErrors) && formErrors.length > 0) return formErrors.join(' | ');
  if (Array.isArray(data?.errors)) {
    return data.errors.map((e: any) => (typeof e === 'string' ? e : e.message || JSON.stringify(e))).join(', ');
  }
  if (data?.errors && typeof data.errors === 'object') {
    const msgs = Object.entries(data.errors)
      .map(([field, val]: any) => {
        const message = Array.isArray(val) ? val.join(', ') : String(val);
        return `${field}: ${message}`;
      })
      .join(' | ');
    if (msgs) return msgs;
  }
  return data?.message || fallback;
}

export function RechargeModal({ isOpen, onClose, onSuccess, contacts = [] }: Props) {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [operator, setOperator] = useState('gp');
  const [mobile, setMobile] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [packages, setPackages] = useState<any[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastTxn, setLastTxn] = useState<any>(null);

  const currentOperator = OPERATORS.find(o => o.id === operator) || OPERATORS[0];

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setOperator('gp');
      setMobile('');
      setAmount('');
      setPin('');
      setSelectedPackage(null);
      setPackages([]);
      setError('');
      setLastTxn(null);
    }
  }, [isOpen]);

  // Load packages
  useEffect(() => {
    if (!isOpen || !operator) return;
    setLoadingPackages(true);
    setSelectedPackage(null);
    const backendOperator = OPERATOR_MAP[operator] || operator.toUpperCase();
    api.get('/recharge/packages', { params: { operator: backendOperator } })
      .then((r) => {
        const data = r.data?.data || [];
        setPackages(Array.isArray(data) ? data : []);
      })
      .catch(() => setPackages([]))
      .finally(() => setLoadingPackages(false));
  }, [isOpen, operator]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setError('');

    if (!mobile || mobile.length !== 11 || !/^01\d{9}$/.test(mobile)) {
      return setError('Enter a valid 11-digit mobile number starting with 01');
    }

    let finalAmount = 0;
    if (selectedPackage) finalAmount = Number(selectedPackage.amount) || 0;
    else if (amount) finalAmount = Number(amount) || 0;

    if (finalAmount <= 0) return setError('Select a package or enter a custom amount');
    if (finalAmount < 10) return setError('Minimum recharge amount is ৳10');
    if (pin.length !== 4) return setError('PIN must be exactly 4 digits');

    setLoading(true);
    try {
      const payload: any = {
        operator: OPERATOR_MAP[operator] || operator.toUpperCase(),
        mobile: String(mobile),
        type: 'PREPAID',
        amount: finalAmount,
        pin: String(pin),
      };

      if (selectedPackage?._id) payload.packageId = String(selectedPackage._id);

      console.log('▶ Recharge payload:', payload);

      const res = await api.post('/recharge', payload);
      setLastTxn(res.data?.data || null);
      setStep('success');
    } catch (err: any) {
      const data = err?.response?.data;
      console.error('❌ Recharge Error:', data);
      setError(parseBackendError(data, getErrMsg(err)));
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => { onSuccess(); onClose(); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-slate-50 rounded-3xl w-full max-w-md h-[92vh] flex flex-col shadow-2xl overflow-hidden relative">

        {/* HEADER */}
        <div className="text-white p-4 flex items-center justify-between shadow-md z-10"
          style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="flex items-center gap-3">
            <button onClick={step === 'success' ? handleFinish : onClose} className="active:scale-95 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold leading-tight">
                  {step === 'form' ? 'Mobile Recharge' : 'Success'}
                </h2>
                <p className="text-[10px] text-white/80 font-medium">
                  {step === 'form' ? 'Instant top-up' : 'Recharge completed'}
                </p>
              </div>
            </div>
          </div>
          {step === 'form' && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/20">
              <Zap className="w-3 h-3" />
              <span className="text-[9px] font-bold">FAST</span>
            </div>
          )}
        </div>

        {/* FORM */}
        {step === 'form' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">

              {/* OPERATOR */}
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-1 h-3 rounded-full" style={{ background: BKASH_PINK }} />
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Select Operator</p>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {OPERATORS.map((op) => {
                    const isActive = operator === op.id;
                    return (
                      <button key={op.id} onClick={() => setOperator(op.id)} type="button"
                        className="relative flex flex-col items-center gap-1 group active:scale-95 transition-transform">
                        <div className={`relative rounded-lg transition-all ${isActive ? 'ring-2 ring-offset-2 ' + op.ringColor + ' scale-105' : 'opacity-70 group-hover:opacity-100'}`}>
                          <SimIcon operator={op} className="w-10 h-12" showName={false} />
                          {isActive && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-md">
                              <CheckCircle2 className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className={`text-[8.5px] font-bold leading-tight text-center ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                          {op.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MOBILE */}
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-1 h-3 rounded-full" style={{ background: BKASH_PINK }} />
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                    {currentOperator.name} Mobile Number
                  </p>
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input type="tel" placeholder="01XXXXXXXXX" value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    maxLength={11}
                    className="h-12 pl-10 text-base font-semibold tracking-wider text-center focus-visible:border-pink-500 focus-visible:ring-pink-500/20" />
                </div>
                {mobile.length > 0 && mobile.length !== 11 && (
                  <p className="text-[10px] text-amber-600 mt-1 text-center font-medium">
                    ⚠️ {11 - mobile.length} more digit{mobile.length < 10 ? 's' : ''} needed
                  </p>
                )}

                {contacts.length > 0 && (
                  <div className="flex gap-1.5 overflow-x-auto mt-2 -mx-1 px-1">
                    {contacts.slice(0, 6).map((c: any) => (
                      <button key={c._id} type="button" onClick={() => setMobile(c.number)}
                        className={`flex-shrink-0 flex items-center gap-1 rounded-lg px-2 py-1.5 active:scale-95 transition-transform ${
                          mobile === c.number ? 'bg-pink-100 ring-1 ring-pink-400' : 'bg-slate-100'
                        }`}>
                        <div className="w-5 h-5 rounded-full bg-slate-300 flex items-center justify-center">
                          <User className="w-3 h-3 text-slate-600" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-700">{c.number?.slice(-4)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* PACKAGES */}
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1 h-3 rounded-full" style={{ background: BKASH_PINK }} />
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Select Package</p>
                  </div>
                  {loadingPackages && <Loader2 className="w-3 h-3 animate-spin text-slate-400" />}
                </div>

                {loadingPackages ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}
                  </div>
                ) : packages.length === 0 ? (
                  <div className="text-center py-4">
                    <Package className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                    <p className="text-[11px] text-slate-400 font-medium">No packages available</p>
                    <p className="text-[10px] text-slate-300 mt-0.5">Use custom amount below</p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {packages.map((pkg: any) => {
                      const isActive = selectedPackage?._id === pkg._id;
                      return (
                        <button key={pkg._id} type="button"
                          onClick={() => { setSelectedPackage(isActive ? null : pkg); if (!isActive) setAmount(''); }}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl border-2 transition-all text-left ${
                            isActive ? 'border-pink-500 bg-pink-50 shadow-sm' : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                          }`}>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-bold text-slate-900 truncate">{pkg.name}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {pkg.validity}{pkg.description ? ` · ${pkg.description}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                            <span className="text-[14px] font-black text-emerald-600">৳{pkg.amount}</span>
                            {isActive && <CheckCircle2 className="w-4 h-4 text-pink-600" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* CUSTOM AMOUNT */}
              {!selectedPackage && (
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="w-1 h-3 rounded-full" style={{ background: BKASH_PINK }} />
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Or Enter Custom Amount</p>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg font-bold">৳</span>
                    <Input type="number" placeholder="Enter amount" value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-12 pl-8 text-lg font-bold focus-visible:border-pink-500 focus-visible:ring-pink-500/20" />
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    {[20, 50, 100, 200, 500].map(v => (
                      <button key={v} type="button" onClick={() => setAmount(String(v))}
                        className={`flex-1 h-8 rounded-lg text-[11px] font-bold active:scale-95 transition-transform ${
                          amount === String(v) ? 'bg-pink-500 text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                        ৳{v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PIN */}
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-1 h-3 rounded-full" style={{ background: BKASH_PINK }} />
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Transaction PIN</p>
                </div>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input type="password" inputMode="numeric" maxLength={4} placeholder="••••" value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="h-12 pl-10 text-center text-2xl tracking-widest font-bold focus-visible:border-pink-500 focus-visible:ring-pink-500/20" />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3">
                  <span className="flex-shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center mt-0.5">!</span>
                  <p className="text-[12px] text-red-700 font-semibold leading-relaxed break-words">{error}</p>
                </div>
              )}
            </div>

            {/* SUBMIT */}
            <div className="p-4 bg-white border-t">
              <Button type="button" onClick={handleSubmit} disabled={loading}
                className="w-full h-12 text-white font-bold text-base rounded-xl active:scale-[0.98] transition-transform disabled:opacity-60"
                style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                {loading ? (
                  <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" />Processing...</span>
                ) : (
                  <>
                    {selectedPackage ? `Recharge ৳${selectedPackage.amount}` : amount ? `Recharge ৳${amount}` : 'Select Package or Amount'}
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-2">
                <Signal className="w-3 h-3" />
                <span>Instant activation · 256-bit secure</span>
              </div>
            </div>
          </>
        )}

        {/* SUCCESS */}
        {step === 'success' && (
          <div className="flex-1 p-6 flex flex-col items-center justify-center bg-white text-center">
            <div className="w-16 h-20 mb-3"><SimIcon operator={currentOperator} className="w-full h-full" /></div>
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 -mt-8 border-4 border-white shadow-lg">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Recharge Successful!</h2>
            <p className="text-sm text-slate-500 mb-4 px-4">
              ৳{selectedPackage?.amount || amount} {currentOperator.fullName} recharge to <strong className="text-slate-700">{mobile}</strong>
            </p>
            <div className="bg-slate-50 rounded-xl p-3 w-full mb-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Operator</span>
                <span className="font-bold text-slate-700">{currentOperator.fullName}</span>
              </div>
              <div className="h-px bg-slate-200" />
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Mobile</span>
                <span className="font-mono font-bold text-slate-800">{mobile}</span>
              </div>
              <div className="h-px bg-slate-200" />
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Amount</span>
                <span className="font-black text-emerald-600 text-base">৳{selectedPackage?.amount || amount}</span>
              </div>
              {lastTxn?.reference && (
                <>
                  <div className="h-px bg-slate-200" />
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Reference</span>
                    <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded">
                      {String(lastTxn.reference).slice(0, 14)}
                    </span>
                  </div>
                </>
              )}
            </div>
            <Button onClick={handleFinish}
              className="w-full h-12 rounded-xl text-white font-bold active:scale-[0.98] transition-transform"
              style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
              Back to Home
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}