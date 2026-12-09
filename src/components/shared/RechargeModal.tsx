'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft, Phone, CheckCircle2, Loader2, Smartphone,
  Signal, Package, ChevronRight, User, Hash, ShieldCheck,
  Wifi, PhoneCall, Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api, getErrMsg } from '@/components/lib/api';

// ব্যাংকিং থিম কালার (Navy Blue)
const BANK_BLUE = '#1E3A8A'; 
const BANK_BLUE_DARK = '#172554'; 

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  contacts?: any[];
}

const OPERATORS = [
  { id: 'gp', name: 'GP', fullName: 'Grameenphone' },
  { id: 'robi', name: 'Robi', fullName: 'Robi Axiata' },
  { id: 'airtel', name: 'Airtel', fullName: 'Airtel Bangladesh' },
  { id: 'bl', name: 'Banglalink', fullName: 'Banglalink Digital' },
  { id: 'teletalk', name: 'Teletalk', fullName: 'Teletalk Bangladesh' },
  { id: 'skitto', name: 'Skitto', fullName: 'Skitto' },
];

const OPERATOR_MAP: Record<string, string> = {
  gp: 'GRAMEENPHONE', robi: 'ROBI', airtel: 'AIRTEL', bl: 'BANGLALINK', teletalk: 'TELETALK', skitto: 'SKITTO',
};

// ✅ সিমের জন্য ডেমো/ফলব্যাক প্যাকেজ
const DEMO_PACKAGES: Record<string, any[]> = {
  gp: [
    { _id: 'gp1', name: '1GB Internet', validity: '1 Day', description: '4.5G Speed', amount: 29, type: 'INTERNET' },
    { _id: 'gp2', name: '3GB Internet', validity: '3 Days', description: '4.5G Speed', amount: 48, type: 'INTERNET' },
    { _id: 'gp3', name: '5GB Internet', validity: '7 Days', description: '4.5G Speed', amount: 98, type: 'INTERNET' },
    { _id: 'gp4', name: '10GB Internet', validity: '30 Days', description: '4.5G Speed', amount: 198, type: 'INTERNET' },
    { _id: 'gp5', name: '50 Minutes', validity: '3 Days', description: 'Any Local Number', amount: 38, type: 'MINUTES' },
    { _id: 'gp6', name: '100 Minutes', validity: '7 Days', description: 'Any Local Number', amount: 78, type: 'MINUTES' },
    { _id: 'gp7', name: '100 SMS', validity: '3 Days', description: 'Any Local Number', amount: 25, type: 'SMS' },
  ],
  robi: [
    { _id: 'rb1', name: '1GB Internet', validity: '1 Day', description: '4.5G Speed', amount: 33, type: 'INTERNET' },
    { _id: 'rb2', name: '3GB Internet', validity: '3 Days', description: '4.5G Speed', amount: 48, type: 'INTERNET' },
    { _id: 'rb3', name: '5GB Internet', validity: '7 Days', description: '4.5G Speed', amount: 98, type: 'INTERNET' },
    { _id: 'rb4', name: '50 Minutes', validity: '3 Days', description: 'Any Local Number', amount: 38, type: 'MINUTES' },
    { _id: 'rb5', name: '100 SMS', validity: '7 Days', description: 'Any Local Number', amount: 25, type: 'SMS' },
  ],
  airtel: [
    { _id: 'at1', name: '2GB Internet', validity: '1 Day', description: '4.5G Speed', amount: 38, type: 'INTERNET' },
    { _id: 'at2', name: '5GB Internet', validity: '3 Days', description: '4.5G Speed', amount: 68, type: 'INTERNET' },
    { _id: 'at3', name: '10GB Internet', validity: '7 Days', description: '4.5G Speed', amount: 128, type: 'INTERNET' },
    { _id: 'at4', name: '60 Minutes', validity: '3 Days', description: 'Any Local Number', amount: 38, type: 'MINUTES' },
  ],
  bl: [
    { _id: 'bl1', name: '1GB Internet', validity: '1 Day', description: '4.5G Speed', amount: 29, type: 'INTERNET' },
    { _id: 'bl2', name: '2GB Internet', validity: '2 Days', description: '4.5G Speed', amount: 38, type: 'INTERNET' },
    { _id: 'bl3', name: '5GB Internet', validity: '7 Days', description: '4.5G Speed', amount: 99, type: 'INTERNET' },
    { _id: 'bl4', name: '100 Minutes', validity: '7 Days', description: 'Any Local Number', amount: 78, type: 'MINUTES' },
  ],
  teletalk: [
    { _id: 'tt1', name: '1GB Internet', validity: '1 Day', description: '4G Speed', amount: 19, type: 'INTERNET' },
    { _id: 'tt2', name: '3GB Internet', validity: '3 Days', description: '4G Speed', amount: 48, type: 'INTERNET' },
    { _id: 'tt3', name: '7GB Internet', validity: '7 Days', description: '4G Speed', amount: 98, type: 'INTERNET' },
  ],
  skitto: [
    { _id: 'sk1', name: '2GB Internet', validity: '1 Day', description: '4G Speed', amount: 29, type: 'INTERNET' },
    { _id: 'sk2', name: '5GB Internet', validity: '3 Days', description: '4G Speed', amount: 59, type: 'INTERNET' },
    { _id: 'sk3', name: '10GB Internet', validity: '7 Days', description: '4G Speed', amount: 119, type: 'INTERNET' },
  ],
};

// ✅ আপনার দেওয়া SVG লোগোগুলো এখানে যুক্ত করা হলো
function SimIcon({ operator, className = 'w-10 h-10' }: {
  operator: typeof OPERATORS[0];
  className?: string;
  showName?: boolean;
}) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {operator.id === 'gp' && (
        <svg viewBox="0 0 180 65" fill="none" className="w-full h-full object-contain">
          <g fill="#19AAF8">
            <path d="M23 5C7 14 7 31 23 40L34 33C25 27 25 18 34 12Z"/>
            <path d="M35 5C51 14 51 31 35 40L24 33C33 27 33 18 24 12Z"/>
            <path d="M29 17C17 29 20 44 29 54C38 44 41 29 29 17Z"/>
          </g>
          <text x="58" y="37" fill="#171717" fontSize="17" fontFamily="Arial" fontWeight="600">grameenphone</text>
        </svg>
      )}
      {operator.id === 'teletalk' && (
        <svg viewBox="0 0 180 65" fill="none" className="w-full h-full object-contain">
          <text x="8" y="40" fontSize="35" fontWeight="bold" fill="#6AC537" fontFamily="Arial">teletalk</text>
          <path d="M143 10C165 20 165 43 143 54" stroke="#6AC537" strokeWidth="6" strokeLinecap="round"/>
          <path d="M151 18C163 26 163 37 151 45" stroke="#717476" strokeWidth="4" strokeLinecap="round"/>
        </svg>
      )}
      {operator.id === 'robi' && (
        <svg viewBox="0 0 140 65" fill="none" className="w-full h-full object-contain">
          <path d="M48 4L76 26L54 42L31 24Z" fill="#F7941D"/>
          <path d="M76 26L100 8L111 32L82 43Z" fill="#E5007D"/>
          <path d="M31 24L54 42L34 58L18 40Z" fill="#F9B233"/>
          <path d="M54 42L82 43L68 61L34 58Z" fill="#92278F"/>
          <text x="45" y="62" fill="#D40064" fontSize="19" fontWeight="bold">robi</text>
        </svg>
      )}
      {operator.id === 'airtel' && (
        <svg viewBox="0 0 130 65" fill="none" className="w-full h-full object-contain">
          <path d="M50 5C20 18 20 44 50 56" stroke="#E31B35" strokeWidth="9" strokeLinecap="round"/>
          <path d="M50 5C42 21 42 40 50 56" stroke="#E31B35" strokeWidth="5" strokeLinecap="round"/>
          <text x="62" y="40" fill="#E31B35" fontSize="25" fontWeight="bold" fontFamily="Arial">airtel</text>
        </svg>
      )}
      {operator.id === 'skitto' && (
        <svg viewBox="0 0 140 65" fill="none" className="w-full h-full object-contain">
          <rect x="5" y="5" width="130" height="55" rx="15" fill="#FFF000"/>
          <text x="70" y="40" textAnchor="middle" fill="#090120" fontSize="30" fontWeight="900" fontFamily="Arial">skitto</text>
        </svg>
      )}
      {operator.id === 'bl' && (
        <span className="font-bold text-orange-500 text-[10px]">Banglalink</span>
      )}
    </div>
  );
}

function PackageIcon({ type }: { type?: string }) {
  if (type === 'MINUTES') return <PhoneCall className="w-5 h-5 text-blue-900" />;
  if (type === 'SMS') return <Globe className="w-5 h-5 text-blue-900" />;
  return <Wifi className="w-5 h-5 text-blue-900" />;
}

function parseBackendError(data: any, fallback: string): string {
  if (!data) return fallback;
  if (data?.errors && Array.isArray(data.errors)) {
    return data.errors.map((e: any) => e.message).join(', ');
  }
  return data?.message || fallback;
}

export function RechargeModal({ isOpen, onClose, onSuccess, contacts = [] }: Props) {
  const [step, setStep] = useState<'packages' | 'form' | 'success'>('packages');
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
      setStep('packages');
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

  useEffect(() => {
    if (!isOpen || !operator) return;
    setLoadingPackages(true);
    setSelectedPackage(null);
    const backendOperator = OPERATOR_MAP[operator] || operator.toUpperCase();
    
    api.get('/recharge/packages', { params: { operator: backendOperator } })
      .then((r) => {
        const data = r.data?.data || [];
        if (Array.isArray(data) && data.length > 0) {
          setPackages(data);
        } else {
          setPackages(DEMO_PACKAGES[operator] || DEMO_PACKAGES['gp']);
        }
      })
      .catch(() => {
        setPackages(DEMO_PACKAGES[operator] || DEMO_PACKAGES['gp']);
      })
      .finally(() => setLoadingPackages(false));
  }, [isOpen, operator]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setError('');

    if (!mobile || mobile.length !== 11 || !/^01\d{9}$/.test(mobile)) {
      return setError('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)');
    }

    let finalAmount = 0;
    if (selectedPackage) finalAmount = Number(selectedPackage.amount) || 0;
    else if (amount) finalAmount = Number(amount) || 0;

    if (finalAmount <= 0) return setError('প্যাকেজ সিলেক্ট করুন অথবা এমাউন্ট দিন');
    if (finalAmount < 10) return setError('সর্বনিম্ন রিচার্জ ৳১০');
    if (pin.length !== 4) return setError('৪ ডিজিটের পিন দিন');

    setLoading(true);
    try {
      const payload: any = {
        operator: OPERATOR_MAP[operator] || operator.toUpperCase(),
        mobile: String(mobile),
        type: 'PREPAID',
        amount: Number(finalAmount), 
        pin: String(pin),
      };

      if (selectedPackage?._id && selectedPackage._id.length === 24) {
        payload.packageId = String(selectedPackage._id);
      }

      const res = await api.post('/recharge', payload);
      setLastTxn(res.data?.data || null);
      setStep('success');
    } catch (err: any) {
      const data = err?.response?.data;
      setError(parseBackendError(data, getErrMsg(err)));
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => { onSuccess(); onClose(); };

  const getHeaderTitle = () => {
    if (step === 'packages') return `${currentOperator.fullName} Packages`;
    if (step === 'form') return 'Payment Details';
    return 'Successful';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in font-sans">
      <div className="bg-slate-50 rounded-xl w-full max-w-md h-[92vh] flex flex-col shadow-2xl overflow-hidden relative border border-slate-200">

        {/* HEADER */}
        <div className="text-white p-4 flex items-center justify-between shadow-sm z-10 shrink-0"
          style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_DARK} 100%)` }}>
          <div className="flex items-center gap-3">
            <button onClick={
              step === 'success' ? handleFinish : 
              step === 'form' ? () => setStep('packages') : onClose
            } className="active:scale-95 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-white/10 flex items-center justify-center border border-white/20">
                <Smartphone className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold leading-tight">
                  {getHeaderTitle()}
                </h2>
                <p className="text-[10px] text-blue-200 font-medium">
                  {step === 'packages' ? 'Select a package to continue' : 
                   step === 'form' ? 'Enter details to recharge' : 'Recharge completed'}
                </p>
              </div>
            </div>
          </div>
          {step !== 'success' && (
            <div className="flex items-center gap-1 px-2 py-1 rounded border border-white/20 bg-white/10">
              <ShieldCheck className="w-3 h-3 text-green-400" />
              <span className="text-[9px] font-bold">SECURE</span>
            </div>
          )}
        </div>

        {/* ─── STEP 1: FULL SCREEN PACKAGES ─── */}
        {step === 'packages' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            
            <div className="bg-white p-3 border-b border-slate-200 shrink-0">
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
                {OPERATORS.map((op) => {
                  const isActive = operator === op.id;
                  return (
                    <button key={op.id} onClick={() => setOperator(op.id)} type="button"
                      className={`flex-shrink-0 flex flex-col items-center gap-1 group transition-transform ${isActive ? 'scale-105' : 'opacity-60'}`}>
                      <div className={`relative w-12 h-10 rounded-md overflow-hidden p-1 bg-white border transition-all ${isActive ? 'border-blue-900 ring-2 ring-blue-900/20' : 'border-slate-200'}`}>
                         <SimIcon operator={op} className="w-full h-full" />
                      </div>
                      <span className={`text-[9px] font-bold ${isActive ? 'text-blue-900' : 'text-slate-500'}`}>
                        {op.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingPackages ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-16 bg-white rounded-xl border border-slate-200 animate-pulse" />)}
                </div>
              ) : packages.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl border border-slate-200 border-dashed">
                  <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-[14px] text-slate-500 font-bold">No packages found</p>
                  <button onClick={() => setStep('form')} className="mt-4 text-[13px] font-bold text-blue-900 underline">
                    Enter Custom Amount Instead
                  </button>
                </div>
              ) : (
                packages.map((pkg: any) => (
                  <button key={pkg._id} type="button"
                    onClick={() => { setSelectedPackage(pkg); setAmount(''); setError(''); setStep('form'); }}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md transition-all text-left group"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-blue-50 transition-colors">
                        <PackageIcon type={pkg.type} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-bold text-slate-800 truncate">{pkg.name}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-medium truncate">
                          {pkg.validity}{pkg.description ? ` · ${pkg.description}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0 ml-3">
                      <span className="text-[16px] font-black text-emerald-600">৳{pkg.amount}</span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-900 transition-colors" />
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-200 shrink-0">
              <button 
                onClick={() => { setSelectedPackage(null); setAmount(''); setError(''); setStep('form'); }}
                className="w-full h-12 rounded-lg border-2 border-blue-900 text-blue-900 font-bold text-[14px] hover:bg-blue-50 transition-colors"
              >
                Enter Custom Amount
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 2: AMOUNT & PIN (FORM) ─── */}
        {step === 'form' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {selectedPackage && (
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-blue-900" />
                    <div>
                      <p className="text-[13px] font-bold text-blue-900">{selectedPackage.name}</p>
                      <p className="text-[10px] font-medium text-blue-700">{selectedPackage.validity}</p>
                    </div>
                  </div>
                  <span className="text-[16px] font-black text-blue-900">৳{selectedPackage.amount}</span>
                </div>
              )}

              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-2">
                  <div className="w-1 h-3.5 rounded-full" style={{ background: BANK_BLUE }} />
                  <p className="text-[12px] font-bold text-slate-700 uppercase tracking-wide">
                    Mobile Number
                  </p>
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input type="tel" placeholder="01XXXXXXXXX" value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    maxLength={11}
                    className="h-12 pl-10 text-base font-bold tracking-wider focus-visible:border-blue-900 focus-visible:ring-blue-900/20 rounded-lg border-slate-300" />
                </div>
                {mobile.length > 0 && mobile.length !== 11 && (
                  <p className="text-[11px] text-rose-600 mt-2 font-semibold">
                    ⚠️ আরও {11 - mobile.length} টি ডিজিট প্রয়োজন
                  </p>
                )}

                {contacts.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto mt-3 -mx-1 px-1">
                    {contacts.slice(0, 6).map((c: any) => (
                      <button key={c._id} type="button" onClick={() => setMobile(c.number)}
                        className={`flex-shrink-0 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border active:scale-95 transition-transform ${
                          mobile === c.number ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'
                        }`}>
                        <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center">
                          <User className="w-3 h-3 text-slate-600" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-700">{c.number?.slice(-4)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!selectedPackage && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-2">
                    <div className="w-1 h-3.5 rounded-full" style={{ background: BANK_BLUE }} />
                    <p className="text-[12px] font-bold text-slate-700 uppercase tracking-wide">Custom Amount</p>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-lg font-bold">৳</span>
                    <Input type="number" placeholder="Enter amount" value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-12 pl-8 text-lg font-bold focus-visible:border-blue-900 focus-visible:ring-blue-900/20 rounded-lg border-slate-300" />
                  </div>
                </div>
              )}

              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-2">
                  <div className="w-1 h-3.5 rounded-full" style={{ background: BANK_BLUE }} />
                  <p className="text-[12px] font-bold text-slate-700 uppercase tracking-wide">Transaction PIN</p>
                </div>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input type="password" inputMode="numeric" maxLength={4} placeholder="••••" value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="h-12 pl-10 text-center text-2xl tracking-widest font-bold focus-visible:border-blue-900 focus-visible:ring-blue-900/20 rounded-lg border-slate-300" />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 p-3">
                  <span className="flex-shrink-0 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center mt-0.5">!</span>
                  <p className="text-[12px] text-rose-700 font-bold leading-relaxed break-words">{error}</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-200">
              <Button type="button" onClick={handleSubmit} disabled={loading}
                className="w-full h-12 text-white font-bold text-[15px] rounded-lg active:scale-[0.98] transition-transform disabled:opacity-60 shadow-md shadow-blue-900/20"
                style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_DARK} 100%)` }}>
                {loading ? (
                  <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" />Processing...</span>
                ) : (
                  <>
                    {selectedPackage ? `Recharge ৳${selectedPackage.amount}` : amount ? `Recharge ৳${amount}` : 'Confirm Recharge'}
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-3">
                <Signal className="w-3 h-3" />
                <span>Instant activation · 256-bit secure</span>
              </div>
            </div>
          </>
        )}

        {/* ─── STEP 3: SUCCESS ─── */}
        {step === 'success' && (
          <div className="flex-1 p-6 flex flex-col items-center justify-center bg-slate-50 text-center">
            <div className="w-24 h-14 mb-3"><SimIcon operator={currentOperator} className="w-full h-full" /></div>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 -mt-4 border-4 border-slate-50 shadow-sm">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-[20px] font-black text-slate-900 mb-2">Recharge Successful!</h2>
            <p className="text-[13px] font-semibold text-slate-500 mb-5 px-4">
              ৳{selectedPackage?.amount || amount} {currentOperator.fullName} recharge to <strong className="text-slate-800">{mobile}</strong>
            </p>
            
            <div className="bg-white border border-slate-200 rounded-xl p-4 w-full mb-6 space-y-3 shadow-sm">
              <div className="flex justify-between text-[13px]">
                <span className="text-slate-500 font-medium">Operator</span>
                <span className="font-bold text-slate-800">{currentOperator.fullName}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex justify-between text-[13px]">
                <span className="text-slate-500 font-medium">Mobile</span>
                <span className="font-bold text-slate-800">{mobile}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex justify-between text-[13px]">
                <span className="text-slate-500 font-medium">Amount</span>
                <span className="font-black text-emerald-600 text-[15px]">৳{selectedPackage?.amount || amount}</span>
              </div>
              {lastTxn?.reference && (
                <>
                  <div className="h-px bg-slate-100" />
                  <div className="flex justify-between text-[13px]">
                    <span className="text-slate-500 font-medium">Reference</span>
                    <span className="font-bold text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {String(lastTxn.reference).slice(0, 14)}
                    </span>
                  </div>
                </>
              )}
            </div>
            
            <Button onClick={handleFinish}
              className="w-full h-12 rounded-lg text-white font-bold active:scale-[0.98] transition-transform shadow-md shadow-blue-900/20"
              style={{ background: `linear-gradient(135deg, ${BANK_BLUE} 0%, ${BANK_BLUE_DARK} 100%)` }}>
              Back to Home
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}