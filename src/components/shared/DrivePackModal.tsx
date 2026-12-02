'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Phone, Hash, Signal, Smartphone } from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

interface Props { isOpen: boolean; onClose: () => void; onSuccess: () => void; }

const OPERATORS = [
  { id: 'gp',       name: 'GP',        fullName: 'Grameenphone',        primaryColor: '#00A5E5', secondaryColor: '#0071BC', ringColor: 'ring-[#00A5E5]' },
  { id: 'robi',     name: 'Robi',      fullName: 'Robi Axiata',         primaryColor: '#E60013', secondaryColor: '#B80010', ringColor: 'ring-[#E60013]' },
  { id: 'airtel',   name: 'Airtel',    fullName: 'Airtel Bangladesh',   primaryColor: '#E40000', secondaryColor: '#B00000', ringColor: 'ring-[#E40000]' },
  { id: 'bl',       name: 'Banglalink',fullName: 'Banglalink Digital',  primaryColor: '#F58220', secondaryColor: '#D96908', ringColor: 'ring-[#F58220]' },
  { id: 'teletalk', name: 'Teletalk',  fullName: 'Teletalk Bangladesh', primaryColor: '#00843D', secondaryColor: '#006228', ringColor: 'ring-[#00843D]' },
  { id: 'skitto',   name: 'Skitto',    fullName: 'Skitto',              primaryColor: '#7B2D8E', secondaryColor: '#5A1F68', ringColor: 'ring-[#7B2D8E]' },
];

const DRIVE_PACKAGES = [
  { id: '1', name: 'কনকর্ড ১gb/sec',           regular: 55,   discount: 10, offer: 164, operator: 'gp' },
  { id: '2', name: 'কনকর্ড ১gb/sec',           regular: 425,  discount: 10, offer: 304, operator: 'gp' },
  { id: '3', name: 'কনকর্ড',                    regular: 1200, discount: 20, offer: 904, operator: 'gp' },
  { id: '4', name: '75mins (65+10)',            regular: 70,   discount: 20, offer: 50,  operator: 'robi' },
  { id: '5', name: '350min + 5gb (1+4 bonus)',  regular: 350,  discount: 21, offer: 329, operator: 'robi' },
  { id: '6', name: '330mins',                   regular: 265,  discount: 35, offer: 230, operator: 'airtel' },
];

// ✅ Real SIM card look
function SimIcon({ operator, className = 'w-10 h-10' }: { operator: typeof OPERATORS[0]; className?: string }) {
  return (
    <div
      className={`relative ${className} rounded-md overflow-hidden shadow-md`}
      style={{ background: `linear-gradient(135deg, ${operator.primaryColor} 0%, ${operator.secondaryColor} 100%)` }}
    >
      {/* SIM card clipped corner (top-right) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: 'polygon(0 0, 72% 0, 100% 28%, 100% 100%, 0 100%)' }}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(45deg, rgba(255,255,255,0.6) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0.6) 75%, transparent 75%, transparent)',
            backgroundSize: '6px 6px',
          }}
        />
      </div>

      {/* Gold chip */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[55%] w-[58%] h-[44%] rounded-[3px] bg-gradient-to-br from-yellow-200 via-yellow-400 to-yellow-600 shadow-inner">
        <svg viewBox="0 0 40 30" className="w-full h-full" preserveAspectRatio="none">
          <rect x="3"  y="3"  width="10" height="8"  rx="1" fill="none" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <rect x="15" y="3"  width="10" height="8"  rx="1" fill="none" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <rect x="27" y="3"  width="10" height="8"  rx="1" fill="none" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <rect x="3"  y="14" width="10" height="8"  rx="1" fill="none" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <rect x="15" y="14" width="10" height="8"  rx="1" fill="none" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <rect x="27" y="14" width="10" height="8"  rx="1" fill="none" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <line x1="8"  y1="11" x2="8"  y2="14" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <line x1="20" y1="11" x2="20" y2="14" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
          <line x1="32" y1="11" x2="32" y2="14" stroke="rgba(120,53,15,0.55)" strokeWidth="1.2" />
        </svg>
        <div className="absolute inset-0 rounded-[3px] bg-gradient-to-br from-white/60 via-transparent to-transparent" />
      </div>

      {/* Operator label */}
      <div className="absolute bottom-[3px] left-0 right-0 text-center">
        <span className="text-white font-black text-[7.5px] tracking-wider drop-shadow">
          {operator.name.slice(0, 4).toUpperCase()}
        </span>
      </div>

      {/* Glossy highlight */}
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent pointer-events-none" />
    </div>
  );
}

export function DrivePackModal({ isOpen, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<'list' | 'pin' | 'success'>('list');
  const [selectedPack, setSelectedPack] = useState<any>(null);
  const [pin, setPin] = useState('');
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeOperator, setActiveOperator] = useState('gp');

  useEffect(() => {
    if (isOpen) {
      setStep('list'); setSelectedPack(null); setPin(''); setMobile('');
      setError(''); setActiveOperator('gp');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentOperator = OPERATORS.find(o => o.id === activeOperator) || OPERATORS[0];
  const filteredPackages = DRIVE_PACKAGES.filter(p => p.operator === activeOperator);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!mobile || mobile.length !== 11) return setError('Please enter a valid 11-digit mobile number');
    if (pin.length !== 4) return setError('PIN must be exactly 4 digits');
    setLoading(true);
    try {
      await api.post('/drive-pack/purchase', {
        packageId: String(selectedPack.id),
        mobile: String(mobile),
        pin: String(pin),
        amount: Number(selectedPack.offer),
        operator: activeOperator,
        operatorName: currentOperator.fullName,
        packageName: selectedPack.name,
      });
      setStep('success');
    } catch (err: any) {
      setError(err?.response?.data?.message || getErrMsg(err));
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-md mx-auto flex items-center gap-3 px-4 h-[56px]">
          <button onClick={step === 'list' ? onClose : () => setStep('list')}
            className="w-9 h-9 rounded-full bg-gray-100 active:scale-95 flex items-center justify-center text-gray-700">
            <ArrowLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>
          <h1 className="text-[16px] font-semibold text-gray-900">
            {step === 'list' ? 'Drive Pack' : step === 'pin' ? 'Confirm' : 'Success'}
          </h1>
          {step === 'list' && (
            <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50">
              <Signal className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
              <span className="text-[10px] font-semibold text-emerald-700">Live</span>
            </div>
          )}
        </div>
      </div>

      {step === 'list' && (
        <div className="max-w-md mx-auto pb-6">
          {/* Operator row */}
          <div className="px-4 pt-4">
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Select Operator</p>
            <div className="grid grid-cols-6 gap-1.5">
              {OPERATORS.map((op) => {
                const active = activeOperator === op.id;
                return (
                  <button key={op.id} onClick={() => setActiveOperator(op.id)}
                    className="relative flex flex-col items-center gap-1 group active:scale-95 transition-transform">
                    <div className={`relative rounded-md transition-all ${active ? `ring-2 ${op.ringColor} ring-offset-1` : 'opacity-70'}`}>
                      <SimIcon operator={op} className="w-9 h-11" />
                      {active && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                          <CheckCircle2 className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <span className={`text-[8.5px] font-semibold text-center ${active ? 'text-gray-900' : 'text-gray-500'}`}>
                      {op.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active operator row */}
          <div className="px-4 mt-4">
            <div className="flex items-center gap-2.5 rounded-xl bg-gray-50 border border-gray-200 px-3 py-2.5">
              <SimIcon operator={currentOperator} className="w-8 h-10" />
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-gray-900">{currentOperator.fullName}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Signal className="w-2.5 h-2.5 text-emerald-500" strokeWidth={2.5} />
                  <p className="text-[9.5px] font-medium text-emerald-600">Active · 4G</p>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-gray-500">{filteredPackages.length} packs</span>
            </div>
          </div>

          {/* Packages */}
          <div className="px-4 mt-4 space-y-2">
            {filteredPackages.length === 0 ? (
              <div className="text-center py-12">
                <Smartphone className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-[12px] font-medium text-gray-500">No packs available</p>
              </div>
            ) : (
              filteredPackages.map((pkg) => (
                <button key={pkg.id} onClick={() => { setSelectedPack(pkg); setStep('pin'); }}
                  className="w-full text-left bg-white rounded-xl border border-gray-200 px-3.5 py-3 active:scale-[0.99] transition-all hover:border-pink-300">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[13px] text-gray-900 truncate">{pkg.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10.5px] text-gray-400 line-through">৳{pkg.regular}</span>
                        <span className="text-[10.5px] font-semibold text-red-500">Save ৳{pkg.discount}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[16px] font-bold text-emerald-600">৳{pkg.offer}</p>
                      <p className="text-[9px] font-semibold text-gray-400 uppercase">Offer</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {step === 'pin' && selectedPack && (
        <div className="max-w-md mx-auto px-4 pt-4 pb-6">
          {/* Pack summary */}
          <div className="rounded-xl bg-white border border-gray-200 overflow-hidden mb-3">
            <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-100">
              <SimIcon operator={currentOperator} className="w-10 h-12" />
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-semibold text-gray-900 truncate">{selectedPack.name}</p>
                <p className="text-[10.5px] text-gray-500 mt-0.5">{currentOperator.fullName}</p>
              </div>
            </div>
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-[11.5px] text-gray-500 font-medium">Total</span>
              <span className="text-[18px] font-bold text-emerald-600">৳{selectedPack.offer}</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="rounded-xl bg-white border border-gray-200 overflow-hidden">
            <div className="px-3.5 py-3 border-b border-gray-100">
              <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                <Phone className="w-3 h-3" strokeWidth={2.4} />
                {currentOperator.name} Number
              </label>
              <input type="tel" placeholder="01XXXXXXXXX" value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                maxLength={11} required
                className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[14px] font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all" />
            </div>

            <div className="px-3.5 py-3">
              <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                <Hash className="w-3 h-3" strokeWidth={2.4} />
                Transaction PIN
              </label>
              <input type="password" inputMode="numeric" maxLength={4} placeholder="••••"
                value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                required
                className="w-full h-10 px-3 rounded-lg bg-gray-50 border border-gray-200 text-[16px] text-center tracking-[0.5em] font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all" />
            </div>
          </form>

          {error && (
            <div className="mt-2 flex items-start gap-2 rounded-lg bg-red-50 border border-red-100 p-2.5">
              <span className="flex-shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">!</span>
              <p className="text-[11.5px] text-red-700 font-medium">{error}</p>
            </div>
          )}

          <button type="submit" onClick={handleSubmit} disabled={loading}
            className="w-full h-11 mt-3 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98] disabled:opacity-40"
            style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
            {loading ? <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Processing...</span> : `Pay ৳${selectedPack.offer}`}
          </button>
        </div>
      )}

      {step === 'success' && (
        <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9 text-emerald-500" strokeWidth={2.2} />
          </div>
          <h2 className="text-[18px] font-bold text-gray-900 mb-1">Purchase Successful</h2>
          <p className="text-[12.5px] text-gray-500 text-center mb-5 max-w-[260px] leading-relaxed">
            <strong className="text-gray-900">{selectedPack?.name}</strong> activated on <strong className="text-gray-900">{mobile}</strong>
          </p>

          <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden mb-4">
            <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-100">
              <SimIcon operator={currentOperator} className="w-9 h-11" />
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-gray-900">{currentOperator.fullName}</p>
                <p className="text-[10.5px] text-gray-500 font-mono">{mobile}</p>
              </div>
            </div>
            <div className="px-4 py-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Pack</span>
                <span className="text-[12.5px] font-semibold text-gray-900 truncate max-w-[180px]">{selectedPack?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-gray-500 font-medium">Paid</span>
                <span className="text-[14px] font-bold text-emerald-600">৳{selectedPack?.offer}</span>
              </div>
            </div>
          </div>

          <button onClick={() => { onSuccess(); onClose(); }}
            className="w-full h-11 rounded-lg text-white font-semibold text-[14px] transition-all active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}