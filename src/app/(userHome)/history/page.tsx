'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowUpRight, ArrowDownLeft, PlusCircle, Send,
  Smartphone, Package, FileText, Building2, Globe, ShoppingCart,
  Landmark, Clock, CheckCircle2, XCircle, Loader2,
  RefreshCw, TrendingUp, TrendingDown, Wallet, Home, Headphones, User,
} from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

const TX_CONFIG: Record<string, { icon: any; label: string; bg: string; color: string; sign: '+' | '-' }> = {
  ADD_MONEY: { icon: PlusCircle, label: 'Add Money', bg: 'bg-emerald-50', color: 'text-emerald-600', sign: '+' },
  SEND_MONEY: { icon: Send, label: 'Send Money', bg: 'bg-pink-50', color: 'text-pink-600', sign: '-' },
  RECHARGE: { icon: Smartphone, label: 'Recharge', bg: 'bg-blue-50', color: 'text-blue-600', sign: '-' },
  DRIVE_PACK: { icon: Package, label: 'Drive Pack', bg: 'bg-amber-50', color: 'text-amber-600', sign: '-' },
  BILL_PAYMENT: { icon: FileText, label: 'Bill Payment', bg: 'bg-teal-50', color: 'text-teal-600', sign: '-' },
  BANKING: { icon: Building2, label: 'Bank Transfer', bg: 'bg-indigo-50', color: 'text-indigo-600', sign: '-' },
  AKASH_BILL: { icon: Globe, label: 'Akash Bill', bg: 'bg-purple-50', color: 'text-purple-600', sign: '-' },
  ECOMMERCE: { icon: ShoppingCart, label: 'E-commerce', bg: 'bg-pink-50', color: 'text-pink-600', sign: '-' },
  MOBILE_BANKING: { icon: Landmark, label: 'Mobile Banking', bg: 'bg-violet-50', color: 'text-violet-600', sign: '-' },
};

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  COMPLETED: { label: 'Completed', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  PENDING: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  REJECTED: { label: 'Rejected', bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
  FAILED: { label: 'Failed', bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
  REVERSED: { label: 'Reversed', bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-500' },
};

function extractList(raw: any): any[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw.rows)) return raw.rows;
  if (Array.isArray(raw.data)) return raw.data;
  if (raw.data && Array.isArray(raw.data.rows)) return raw.data.rows;
  return [];
}

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'in' | 'out'>('all');

  const loadHistory = useCallback(async (opts: { silent?: boolean } = {}) => {
    if (!opts.silent) setLoading(true);
    else setRefreshing(true);
    setError('');
    try {
      const res = await api.get('/transactions/my');
      const list = extractList(res.data?.data ?? res.data);
      setHistory(list);
    } catch (e: any) {
      setError(getErrMsg(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const filtered = history.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'in') return t.type === 'ADD_MONEY';
    return t.type !== 'ADD_MONEY';
  });

  const totalReceived = history.filter((t) => t.type === 'ADD_MONEY' && t.status === 'COMPLETED').reduce((s, t) => s + t.amount, 0);
  const totalSent = history.filter((t) => t.type !== 'ADD_MONEY' && t.status === 'COMPLETED').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 min-h-[100dvh] shadow-2xl flex flex-col pb-20">

        {/* HEADER */}
        <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
          <div className="relative px-4 pt-4 pb-6">
            <div className="flex items-center justify-between">
              <button onClick={() => router.push('/')} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform">
                <ArrowLeft className="w-5 h-5 text-white" strokeWidth={2.4} />
              </button>
              <h1 className="text-[16px] font-bold text-white">Transaction History</h1>
              <button onClick={() => loadHistory({ silent: true })} disabled={refreshing} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50">
                <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="px-4 -mt-4 relative z-10">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-2">
                <TrendingUp className="w-4 h-4 text-white" strokeWidth={2.4} />
              </div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Received</p>
              <p className="text-[16px] font-bold text-emerald-600 mt-0.5 truncate">{formatBDT(totalReceived)}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                <TrendingDown className="w-4 h-4 text-white" strokeWidth={2.4} />
              </div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sent</p>
              <p className="text-[16px] font-bold mt-0.5 truncate" style={{ color: BKASH_PINK }}>{formatBDT(totalSent)}</p>
            </div>
          </div>
        </div>

        {/* FILTER */}
        <div className="px-4 mt-4">
          <div className="flex bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
            {[
              { id: 'all', label: 'All' },
              { id: 'in', label: 'Received' },
              { id: 'out', label: 'Sent' },
            ].map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id as any)}
                className={`flex-1 h-9 rounded-lg text-[12px] font-bold transition-all ${filter === f.id ? 'text-white shadow-sm' : 'text-slate-500'}`}
                style={filter === f.id ? { background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` } : undefined}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* LIST */}
        <div className="px-4 mt-4 flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: BKASH_PINK }} />
              <p className="text-[12px] text-slate-500 font-medium mt-3">Loading...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2">
              <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-[12px] font-bold text-rose-800">Failed to load</p>
                <p className="text-[11px] text-rose-700 mt-0.5">{error}</p>
              </div>
              <button onClick={() => loadHistory()} className="text-[11px] font-bold text-rose-700 underline">Retry</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-9 h-9 text-slate-400" />
              </div>
              <p className="text-[14px] font-bold text-slate-700">No transactions yet</p>
              <p className="text-[11px] text-slate-500 mt-1">Your transactions will appear here</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((txn) => {
                const cfg = TX_CONFIG[txn.type] || TX_CONFIG.SEND_MONEY;
                const statusCfg = STATUS_CONFIG[txn.status] || STATUS_CONFIG.PENDING;
                const Icon = cfg.icon;
                return (
                  <div key={txn._id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <div className="flex items-start gap-3">
                      <div className={`w-11 h-11 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-5 h-5 ${cfg.color}`} strokeWidth={2.2} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-bold text-slate-900 truncate">{cfg.label}</p>
                          <p className={`text-[15px] font-bold ${cfg.sign === '+' ? 'text-emerald-600' : ''}`} style={cfg.sign === '-' ? { color: BKASH_PINK } : undefined}>
                            {cfg.sign}৳{(txn.amount / 100).toLocaleString('en-BD')}
                          </p>
                        </div>
                        <p className="text-[10.5px] text-slate-500 mt-0.5">{formatDateTime(txn.createdAt)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${statusCfg.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} ${txn.status === 'PENDING' ? 'animate-pulse' : ''}`} />
                            <span className={`text-[9.5px] font-bold uppercase tracking-wider ${statusCfg.text}`}>{statusCfg.label}</span>
                          </div>
                          {txn.metadata?.receiver && <span className="text-[10px] text-slate-400 font-mono truncate">To: {txn.metadata.receiver}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BOTTOM NAV */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
          <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
            {[
              { id: 'home', label: 'Home', icon: Home, href: '/' },
              { id: 'history', label: 'History', icon: Clock, href: '/history' },
              { id: 'support', label: 'Support', icon: Headphones, href: '/support' },
              { id: 'profile', label: 'Profile', icon: User, href: '#' },
            ].map((item) => (
              <button key={item.id} onClick={() => router.push(item.href)} className="flex flex-col items-center gap-0.5 py-1.5 px-3 min-w-[60px]">
                <item.icon className="w-5 h-5" style={{ color: item.id === 'history' ? BKASH_PINK : '#94a3b8' }} strokeWidth={item.id === 'history' ? 2.6 : 2.2} />
                <span className="text-[9.5px] font-bold" style={{ color: item.id === 'history' ? BKASH_PINK : '#94a3b8' }}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}