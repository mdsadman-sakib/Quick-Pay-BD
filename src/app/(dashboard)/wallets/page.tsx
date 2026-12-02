'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Search, User as UserIcon, Phone,
  ShieldCheck, AlertCircle, Loader2, Plus, Minus,
  ArrowDownLeft, ArrowUpRight, Sparkles, Wallet2,
  RefreshCw, ChevronRight, History,
  ArrowLeft, KeyRound, CheckCircle2, Zap, TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { usePinGate } from '@/hooks/usePinGate';
import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────
type SelectedUser = {
  _id: string;
  userId: string;
  fullName: string;
  phone: string;
  status: string;
  kycStatus: string;
  wallet?: any;
};

type AdjustForm = {
  direction: 'CREDIT' | 'DEBIT';
  amount: string;
};

type LedgerEntry = {
  _id: string;
  direction: string;
  amount: number;
  reference?: string;
  metadata?: any;
  createdAt: string;
};

// ─────────────────────────────────────────────────────────
// 🎨 Direction Toggle
// ─────────────────────────────────────────────────────────
function DirectionToggle({
  value,
  onChange,
}: {
  value: 'CREDIT' | 'DEBIT';
  onChange: (v: 'CREDIT' | 'DEBIT') => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        onClick={() => onChange('CREDIT')}
        className={`relative flex items-center gap-2.5 p-3.5 rounded-xl border-2 transition-all duration-300 ${
          value === 'CREDIT'
            ? 'border-emerald-400 bg-gradient-to-br from-emerald-950/60 to-teal-950/40 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-500/20'
            : 'border-slate-700 bg-slate-900/50 hover:border-emerald-500/50 hover:bg-emerald-950/20'
        }`}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
            value === 'CREDIT'
              ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/40'
              : 'bg-slate-800 text-slate-500'
          }`}
        >
          <Plus className="w-5 h-5" strokeWidth={2.8} />
        </div>
        <div className="text-left min-w-0">
          <p
            className={`text-sm font-black leading-tight ${
              value === 'CREDIT' ? 'text-emerald-100' : 'text-slate-300'
            }`}
          >
            Add Money
          </p>
          <p
            className={`text-[10px] mt-0.5 font-medium ${
              value === 'CREDIT' ? 'text-emerald-300/80' : 'text-slate-500'
            }`}
          >
            Credit user
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onChange('DEBIT')}
        className={`relative flex items-center gap-2.5 p-3.5 rounded-xl border-2 transition-all duration-300 ${
          value === 'DEBIT'
            ? 'border-rose-400 bg-gradient-to-br from-rose-950/60 to-pink-950/40 ring-2 ring-rose-500/30 shadow-lg shadow-rose-500/20'
            : 'border-slate-700 bg-slate-900/50 hover:border-rose-500/50 hover:bg-rose-950/20'
        }`}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
            value === 'DEBIT'
              ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/40'
              : 'bg-slate-800 text-slate-500'
          }`}
        >
          <Minus className="w-5 h-5" strokeWidth={2.8} />
        </div>
        <div className="text-left min-w-0">
          <p
            className={`text-sm font-black leading-tight ${
              value === 'DEBIT' ? 'text-rose-100' : 'text-slate-300'
            }`}
          >
            Remove
          </p>
          <p
            className={`text-[10px] mt-0.5 font-medium ${
              value === 'DEBIT' ? 'text-rose-300/80' : 'text-slate-500'
            }`}
          >
            Debit user
          </p>
        </div>
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// 🎨 Balance Display
// ─────────────────────────────────────────────────────────
function BalanceDisplay({
  balance,
  frozen,
  pending,
}: {
  balance: number;
  frozen?: number;
  pending?: number;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black via-slate-950 to-indigo-950 p-5 shadow-2xl border border-white/5">
      <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-gradient-to-br from-emerald-500/25 to-teal-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/10 blur-3xl pointer-events-none" />

      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-500/20 backdrop-blur-sm ring-1 ring-emerald-400/40 flex items-center justify-center">
              <Wallet2 className="w-4 h-4 text-emerald-300" strokeWidth={2.4} />
            </div>
            <div>
              <p className="text-[10px] font-black text-emerald-300/90 uppercase tracking-[0.14em]">
                Available Balance
              </p>
              <p className="text-[9px] text-slate-400 font-medium mt-0.5">
                Real-time wallet
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 backdrop-blur-sm ring-1 ring-emerald-400/30">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
            </span>
            <span className="text-[9px] font-black text-emerald-200 uppercase tracking-wider">
              Live
            </span>
          </span>
        </div>

        <p className="text-4xl font-black text-white tracking-tight leading-none">
          {formatBDT(balance)}
        </p>

        {(frozen !== undefined || pending !== undefined) && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 backdrop-blur-sm ring-1 ring-amber-400/20 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className="w-3 h-3 text-amber-300" strokeWidth={2.6} />
                <p className="text-[9px] font-black text-amber-200/80 uppercase tracking-wider">
                  Pending
                </p>
              </div>
              <p className="text-sm font-black text-white">
                {formatBDT(pending || 0)}
              </p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-sky-500/10 to-blue-500/10 backdrop-blur-sm ring-1 ring-sky-400/20 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-3 h-3 text-sky-300" strokeWidth={2.6} />
                <p className="text-[9px] font-black text-sky-200/80 uppercase tracking-wider">
                  Frozen
                </p>
              </div>
              <p className="text-sm font-black text-white">
                {formatBDT(frozen || 0)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// 🎨 Success Flash
// ─────────────────────────────────────────────────────────
function SuccessFlash({
  show,
  direction,
  amount,
  onDone,
}: {
  show: boolean;
  direction: 'CREDIT' | 'DEBIT';
  amount: number;
  onDone: () => void;
}) {
  useEffect(() => {
    if (show) {
      const t = setTimeout(onDone, 1800);
      return () => clearTimeout(t);
    }
  }, [show, onDone]);

  if (!show) return null;
  const isCredit = direction === 'CREDIT';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none bg-black/60 backdrop-blur-sm">
      <div className="animate-in fade-in zoom-in-95 duration-300">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-white/20 blur-2xl animate-pulse" />
          <div
            className={`relative w-32 h-32 rounded-full flex items-center justify-center shadow-2xl ${
              isCredit
                ? 'bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-500/50'
                : 'bg-gradient-to-br from-rose-400 to-red-600 shadow-rose-500/50'
            }`}
          >
            <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping" />
            <CheckCircle2 className="w-14 h-14 text-white relative" strokeWidth={2.5} />
          </div>
        </div>
        <p className="text-center mt-5 text-2xl font-black text-white drop-shadow-2xl">
          {isCredit ? '+' : '−'}৳{amount.toLocaleString('en-BD')}
        </p>
        <p className="text-center text-[11px] font-bold text-white/70 uppercase tracking-widest mt-1">
          {isCredit ? 'Money Added' : 'Money Removed'}
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Large Amount Confirm
// ─────────────────────────────────────────────────────────
function LargeAmountConfirm({
  open,
  direction,
  amount,
  userName,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  direction: 'CREDIT' | 'DEBIT';
  amount: number;
  userName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  const isDebit = direction === 'DEBIT';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-slate-950 border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
      >
        <div
          className={`relative p-5 pb-6 text-center overflow-hidden ${
            isDebit
              ? 'bg-gradient-to-br from-rose-600 via-red-600 to-orange-600'
              : 'bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600'
          }`}
        >
          <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-white/20 blur-2xl" />
          <div className="relative">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 flex items-center justify-center mb-3">
              <AlertCircle className="w-7 h-7 text-white" strokeWidth={2.2} />
            </div>
            <h3 className="text-base font-black text-white tracking-tight leading-tight">
              Confirm Large Amount
            </h3>
            <p className="text-[11px] text-white/85 mt-1 font-medium">
              This is a significant transaction
            </p>
          </div>
        </div>

        <div className="p-5">
          <div className="rounded-xl bg-slate-900/80 border border-white/10 p-4 mb-4">
            <div className="text-center pb-3 border-b border-white/10">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {isDebit ? 'Remove from' : 'Add to'}
              </p>
              <p className="text-sm font-black text-white">{userName}</p>
            </div>
            <div className="pt-3 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Amount
              </p>
              <p
                className={`text-3xl font-black tracking-tight ${
                  isDebit ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {isDebit ? '−' : '+'}৳{amount.toLocaleString('en-BD')}
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl p-3 mb-4 border ${
              isDebit
                ? 'bg-rose-950/40 border-rose-500/30'
                : 'bg-emerald-950/40 border-emerald-500/30'
            }`}
          >
            <p
              className={`text-[11px] font-semibold leading-relaxed ${
                isDebit ? 'text-rose-200' : 'text-emerald-200'
              }`}
            >
              ⚠️ এই transaction টি লগ হবে এবং audit trail-এ সংরক্ষিত থাকবে।
              নিশ্চিত করুন amount টি সঠিক।
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1 h-11 border-white/10 bg-slate-900 hover:bg-slate-800 text-slate-200"
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              className={`flex-1 h-11 font-bold text-white ${
                isDebit
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
              }`}
            >
              Yes, {isDebit ? 'Remove' : 'Add'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────
export default function WalletsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SelectedUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout>();

  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [loadingWallet, setLoadingWallet] = useState(false);

  const [form, setForm] = useState<AdjustForm>({
    direction: 'CREDIT',
    amount: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loadingLedger, setLoadingLedger] = useState(false);

  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{
    direction: 'CREDIT' | 'DEBIT';
    amount: number;
  }>({ direction: 'CREDIT', amount: 0 });

  const [showLargeConfirm, setShowLargeConfirm] = useState(false);
  const [pendingLargeAmount, setPendingLargeAmount] = useState(0);

  const toast = useToast();
  const { withPin } = usePinGate();

  // ─────────────────────────────────────────────────────
  // Search users (debounced)
  // ─────────────────────────────────────────────────────
  const runSearch = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await api.get('/admin/users', {
        params: { q: query.trim(), limit: 8 },
      });
      const rows = res.data.data.rows || [];
      setSearchResults(rows);
      setShowResults(true);
    } catch (e) {
      console.error('Search failed:', e);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (searchQuery.trim().length >= 2) {
      searchTimeout.current = setTimeout(() => runSearch(searchQuery), 400);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery, runSearch]);

  // ─────────────────────────────────────────────────────
  // Load wallet
  // ─────────────────────────────────────────────────────
  const loadWallet = useCallback(async (userId: string) => {
    setLoadingWallet(true);
    try {
      const res = await api.get(`/admin/wallets/${userId}`);
      setWallet(res.data.data);
    } catch (e: any) {
      try {
        const res = await api.get(`/admin/users/${userId}/details`);
        setWallet(res.data.data.wallet);
      } catch {
        setWallet(null);
        toast.show('Error', 'Failed to load wallet', 'error');
      }
    } finally {
      setLoadingWallet(false);
    }
  }, [toast]);

  // ─────────────────────────────────────────────────────
  // Load ledger
  // ─────────────────────────────────────────────────────
  const loadLedger = useCallback(async (userId: string) => {
    setLoadingLedger(true);
    try {
      const res = await api.get(`/admin/wallets/${userId}/ledger`);
      const rows = Array.isArray(res.data.data) ? res.data.data : [];
      setLedger(rows.slice(0, 15));
    } catch {
      setLedger([]);
    } finally {
      setLoadingLedger(false);
    }
  }, []);

  // ─────────────────────────────────────────────────────
  // Select user
  // ─────────────────────────────────────────────────────
  const selectUser = (u: SelectedUser) => {
    setSelectedUser(u);
    setShowResults(false);
    setSearchQuery('');
    setSearchResults([]);
    setError('');
    setForm({ direction: 'CREDIT', amount: '' });
    loadWallet(u._id);
    loadLedger(u._id);
  };

  const clearUser = () => {
    setSelectedUser(null);
    setWallet(null);
    setLedger([]);
    setForm({ direction: 'CREDIT', amount: '' });
    setError('');
  };

  const refreshWallet = useCallback(async () => {
    if (selectedUser) {
      await loadWallet(selectedUser._id);
      await loadLedger(selectedUser._id);
    }
  }, [selectedUser, loadWallet, loadLedger]);

  // ─────────────────────────────────────────────────────
  // Execute adjustment (auto reason + auto ref)
  // ─────────────────────────────────────────────────────
  const executeAdjust = (amountNum: number, amountPaisa: number) => {
    if (!selectedUser) return;

    withPin(async () => {
      setSubmitting(true);
      setError('');
      try {
        // 🆕 Auto-generated reason & reference (no user input needed)
        const autoReason = `Admin ${form.direction === 'CREDIT' ? 'added' : 'removed'} ৳${amountNum.toLocaleString('en-BD')} manually`;
        const autoRef = `ADJ-${Date.now()}`;

        console.log(
          '%c▶ WALLET ADJUST — START',
          'background:#2563eb;color:#fff;padding:3px 10px;border-radius:4px;font-weight:bold',
        );

        const payload = {
          userId: selectedUser._id,
          direction: form.direction,
          amount: amountPaisa,
          reason: autoReason,
          transactionRef: autoRef,
        };

        const res = await api.post('/admin/wallets/adjust', payload);
        console.log(
          '%c✅ WALLET ADJUST — SUCCESS',
          'background:#059669;color:#fff;padding:3px 10px;border-radius:4px;font-weight:bold',
          res.data,
        );

        setSuccessData({
          direction: form.direction,
          amount: amountNum,
        });
        setShowSuccess(true);

        toast.show(
          form.direction === 'CREDIT' ? 'Money Added' : 'Money Removed',
          `৳${amountNum.toLocaleString('en-BD')} ${form.direction === 'CREDIT' ? 'credited to' : 'debited from'} ${selectedUser.fullName}'s wallet`,
          'success',
        );

        setForm({ direction: form.direction, amount: '' });
        await refreshWallet();
      } catch (e: any) {
        console.error(
          '%c❌ WALLET ADJUST — FAILED',
          'background:#dc2626;color:#fff;padding:3px 10px;border-radius:4px;font-weight:bold',
          {
            message: e?.message,
            status: e?.response?.status,
            responseData: e?.response?.data,
          },
        );
        setError(getErrMsg(e));
      } finally {
        setSubmitting(false);
      }
    });
  };

  // ─────────────────────────────────────────────────────
  // Submit
  // ─────────────────────────────────────────────────────
  const submitAdjust = () => {
    if (!selectedUser) return;
    setError('');

    const amountNum = Number(form.amount);

    if (!amountNum || amountNum <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    const currentBalance = wallet?.availableBalance || 0;
    const amountPaisa = Math.round(amountNum * 100);

    if (form.direction === 'DEBIT' && amountPaisa > currentBalance) {
      setError(
        `Cannot debit ৳${amountNum.toLocaleString('en-BD')}. Only ৳${(currentBalance / 100).toLocaleString('en-BD')} available.`,
      );
      return;
    }

    if (amountNum >= 100000) {
      setPendingLargeAmount(amountNum);
      setShowLargeConfirm(true);
      return;
    }

    executeAdjust(amountNum, amountPaisa);
  };

  const handleLargeConfirm = () => {
    setShowLargeConfirm(false);
    const amountNum = pendingLargeAmount;
    const amountPaisa = Math.round(amountNum * 100);
    executeAdjust(amountNum, amountPaisa);
  };

  // ─────────────────────────────────────────────────────
  // Computed
  // ─────────────────────────────────────────────────────
  const currentBalance = wallet?.availableBalance || 0;
  const amountNum = Number(form.amount) || 0;
  const amountPaisa = Math.round(amountNum * 100);
  const newBalance =
    form.direction === 'CREDIT'
      ? currentBalance + amountPaisa
      : Math.max(0, currentBalance - amountPaisa);
  const isDebit = form.direction === 'DEBIT';
  const insufficientDebit = isDebit && amountPaisa > currentBalance;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* ═══════ HEADER ═══════ */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black via-slate-950 to-indigo-950 p-5 sm:p-6 shadow-2xl border border-white/5">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-emerald-500/25 to-teal-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-gradient-to-br from-violet-500/20 to-indigo-500/10 blur-3xl pointer-events-none" />

        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 backdrop-blur-sm ring-1 ring-emerald-400/30 mb-2.5">
              <Sparkles className="w-3 h-3 text-emerald-300" strokeWidth={2.5} />
              <span className="text-[10px] font-black text-emerald-200 uppercase tracking-widest">
                Wallet Control
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-1">
              Manual Balance Manager
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Add or remove any amount — instant, no limit
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500/15 to-teal-500/15 backdrop-blur-sm ring-1 ring-emerald-400/30">
              <Zap className="w-3.5 h-3.5 text-emerald-300" strokeWidth={2.5} />
              <span className="text-[10px] font-black text-emerald-200 uppercase tracking-wider">
                No Limit
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-500/15 to-indigo-500/15 backdrop-blur-sm ring-1 ring-violet-400/30">
              <KeyRound className="w-3.5 h-3.5 text-violet-300" strokeWidth={2.5} />
              <span className="text-[10px] font-black text-violet-200 uppercase tracking-wider">
                PIN Protected
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════ SEARCH ═══════ */}
      {!selectedUser && (
        <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-black border border-white/10 shadow-xl overflow-visible">
          <div className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 shadow-lg shadow-blue-500/30 flex items-center justify-center">
                <Search className="w-5 h-5 text-white" strokeWidth={2.4} />
              </div>
              <div>
                <h2 className="text-base font-black text-white tracking-tight">
                  Find a User
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">
                  Search by name, phone, or user ID
                </p>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              <Input
                placeholder="Search by name, phone, or user ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
                className="h-12 pl-11 pr-10 text-sm border-2 border-white/10 hover:border-white/20 focus-visible:border-blue-500 focus-visible:ring-4 focus-visible:ring-blue-500/20 rounded-xl transition-all bg-slate-900/80 text-white placeholder:text-slate-500"
              />
              {searching && (
                <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 animate-spin" />
              )}
            </div>

            {showResults && searchResults.length > 0 && (
              <div className="mt-2 rounded-xl border border-white/10 bg-slate-950 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5">
                  {searchResults.map((u) => (
                    <button
                      key={u._id}
                      onClick={() => selectUser(u)}
                      className="w-full p-3 hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-transparent transition-colors flex items-center gap-3 text-left group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 ring-1 ring-white/10 flex items-center justify-center flex-shrink-0">
                        <UserIcon className="w-5 h-5 text-slate-400" strokeWidth={2.2} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-sm text-white truncate">
                            {u.fullName}
                          </p>
                          <Badge
                            color={
                              u.status === 'ACTIVE'
                                ? 'green'
                                : u.status === 'BLOCKED'
                                ? 'red'
                                : 'yellow'
                            }
                          >
                            {u.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-[11px] text-slate-400 font-mono">
                            {u.phone}
                          </p>
                          <span className="text-[10px] text-slate-600">·</span>
                          <p className="text-[10px] text-slate-500 font-mono">
                            {u.userId}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showResults && !searching && searchQuery.length >= 2 && searchResults.length === 0 && (
              <div className="mt-3 rounded-xl border border-white/10 bg-slate-900/60 p-4 text-center">
                <p className="text-xs text-slate-400 font-medium">
                  No users found for "<span className="font-bold text-white">{searchQuery}</span>"
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ USER SELECTED ═══════ */}
      {selectedUser && (
        <>
          {/* User header */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-black border border-white/10 shadow-xl overflow-hidden">
            <div className="p-4 flex items-center gap-3">
              <button
                onClick={clearUser}
                className="w-9 h-9 rounded-lg hover:bg-white/5 flex items-center justify-center text-slate-400 transition-colors flex-shrink-0"
                title="Change user"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2.4} />
              </button>

              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-5 h-5 text-white" strokeWidth={2.2} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-black text-sm text-white truncate">
                    {selectedUser.fullName}
                  </p>
                  <Badge
                    color={
                      selectedUser.status === 'ACTIVE'
                        ? 'green'
                        : selectedUser.status === 'BLOCKED'
                        ? 'red'
                        : 'yellow'
                    }
                  >
                    {selectedUser.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <Phone className="w-3 h-3 text-slate-500" />
                  <p className="text-[11px] text-slate-400 font-mono">
                    {selectedUser.phone}
                  </p>
                  <span className="text-[10px] text-slate-600">·</span>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {selectedUser.userId}
                  </p>
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={refreshWallet}
                disabled={loadingWallet}
                className="h-8 border-white/10 bg-slate-900 hover:bg-slate-800 text-slate-200 flex-shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 mr-1 ${loadingWallet ? 'animate-spin' : ''}`}
                  strokeWidth={2.4}
                />
                <span className="text-[11px] font-bold">Refresh</span>
              </Button>
            </div>
          </div>

          {/* Balance */}
          {loadingWallet && !wallet ? (
            <div className="h-52 rounded-2xl bg-slate-900/60 border border-white/5 animate-pulse" />
          ) : (
            <BalanceDisplay
              balance={currentBalance}
              frozen={wallet?.frozenBalance}
              pending={wallet?.pendingBalance}
            />
          )}

          {/* Adjust Form — Black theme */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-black border border-white/10 shadow-xl overflow-hidden">
            <div
              className={`relative p-5 border-b transition-colors duration-300 ${
                isDebit
                  ? 'bg-gradient-to-r from-rose-950/60 via-rose-900/20 to-transparent border-rose-500/20'
                  : 'bg-gradient-to-r from-emerald-950/60 via-emerald-900/20 to-transparent border-emerald-500/20'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl shadow-lg flex items-center justify-center transition-all duration-300 ${
                    isDebit
                      ? 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/40'
                      : 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/40'
                  }`}
                >
                  {isDebit ? (
                    <ArrowUpRight className="w-5 h-5 text-white" strokeWidth={2.4} />
                  ) : (
                    <ArrowDownLeft className="w-5 h-5 text-white" strokeWidth={2.4} />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-black text-white tracking-tight">
                    {isDebit ? 'Remove Money' : 'Add Money'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-medium">
                    Manual adjustment — unlimited amount, PIN required
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitAdjust();
              }}
              className="p-5 space-y-4"
            >
              {/* Direction */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                  Action
                </label>
                <DirectionToggle
                  value={form.direction}
                  onChange={(v) => setForm({ ...form, direction: v })}
                />
              </div>

              {/* Amount */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  Amount (৳)
                  <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-md ring-1 ring-emerald-400/30 normal-case tracking-normal">
                    No limit
                  </span>
                </label>
                <div className="relative">
                  <span
                    className={`absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black transition-colors duration-300 ${
                      isDebit ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    ৳
                  </span>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="Enter custom amount..."
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className={`h-16 pl-11 pr-3 text-2xl font-black bg-black/40 border-2 hover:border-white/20 focus-visible:ring-4 rounded-xl transition-all placeholder:text-slate-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                      isDebit
                        ? 'border-rose-500/30 focus-visible:ring-rose-500/20 focus-visible:border-rose-500 text-rose-100'
                        : 'border-emerald-500/30 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 text-emerald-100'
                    }`}
                  />
                </div>
                {amountNum > 0 && (
                  <p className="text-[11px] text-slate-500 mt-1.5 ml-1 font-medium">
                    You are entering{' '}
                    <span
                      className={`font-black ${
                        isDebit ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      ৳{amountNum.toLocaleString('en-BD')}
                    </span>
                  </p>
                )}
              </div>

              {/* Preview */}
              {amountNum > 0 && (
                <div
                  className={`rounded-xl p-4 border-2 transition-all duration-300 ${
                    insufficientDebit
                      ? 'bg-gradient-to-br from-rose-950/60 to-red-950/40 border-rose-500/40'
                      : isDebit
                      ? 'bg-gradient-to-br from-rose-950/50 to-pink-950/30 border-rose-500/30'
                      : 'bg-gradient-to-br from-emerald-950/50 to-teal-950/30 border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp
                      className={`w-3.5 h-3.5 ${
                        isDebit ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                      strokeWidth={2.6}
                    />
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-wider">
                      New Balance Preview
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold flex-wrap">
                    <span className="text-slate-300">{formatBDT(currentBalance)}</span>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                    <span
                      className={`font-black text-lg ${
                        insufficientDebit
                          ? 'text-rose-300'
                          : isDebit
                          ? 'text-rose-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {formatBDT(newBalance)}
                    </span>
                    <span
                      className={`ml-auto text-[10px] font-black px-2 py-1 rounded-md ${
                        isDebit
                          ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/30'
                          : 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30'
                      }`}
                    >
                      {isDebit ? '−' : '+'}৳{amountNum.toLocaleString('en-BD')}
                    </span>
                  </div>
                  {insufficientDebit && (
                    <p className="text-[10.5px] text-rose-300 font-bold mt-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Debit exceeds available balance
                    </p>
                  )}
                  {!insufficientDebit && amountNum >= 100000 && (
                    <p className="text-[10.5px] text-amber-300 font-bold mt-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Large amount — will need confirmation
                    </p>
                  )}
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2 rounded-xl bg-gradient-to-br from-rose-950/60 to-red-950/40 border border-rose-500/30 p-3">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-rose-200 font-semibold leading-relaxed">
                    {error}
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={submitting || !amountNum || insufficientDebit}
                className={`w-full h-13 py-3.5 font-black text-sm rounded-xl shadow-lg transition-all active:scale-[0.98] ${
                  isDebit
                    ? 'bg-gradient-to-br from-rose-500 via-red-500 to-rose-600 hover:from-rose-600 hover:via-red-600 hover:to-rose-700 shadow-rose-500/30'
                    : 'bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 shadow-emerald-500/30'
                } text-white`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {isDebit ? (
                      <ArrowUpRight className="w-4 h-4 mr-2" strokeWidth={2.6} />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4 mr-2" strokeWidth={2.6} />
                    )}
                    {isDebit ? 'Remove' : 'Add'} ৳
                    {amountNum > 0 ? amountNum.toLocaleString('en-BD') : '0'}
                    {' '}— {isDebit ? 'Debit' : 'Credit'}
                  </>
                )}
              </Button>

              <p className="text-[10px] text-center text-slate-500 font-medium flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                Protected by admin PIN — all actions are logged
              </p>
            </form>
          </div>

          {/* Ledger — Black theme */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-black border border-white/10 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-slate-800 to-slate-900 ring-1 ring-white/10 flex items-center justify-center">
                  <History className="w-4 h-4 text-slate-400" strokeWidth={2.2} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white tracking-tight">
                    Recent Ledger
                  </h3>
                  <p className="text-[10.5px] text-slate-500 font-medium">
                    Last 15 entries
                  </p>
                </div>
              </div>
              {loadingLedger && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>

            <div className="divide-y divide-white/5">
              {ledger.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-slate-900/80 ring-1 ring-white/5 flex items-center justify-center mx-auto mb-2">
                    <History className="w-5 h-5 text-slate-500" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    No ledger entries yet
                  </p>
                </div>
              ) : (
                ledger.map((entry) => {
                  const isCredit = entry.direction === 'CREDIT';
                  return (
                    <div
                      key={entry._id}
                      className="p-3.5 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ring-1 ${
                            isCredit
                              ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/10 text-emerald-400 ring-emerald-400/20'
                              : 'bg-gradient-to-br from-rose-500/20 to-pink-500/10 text-rose-400 ring-rose-400/20'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-4 h-4" strokeWidth={2.4} />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" strokeWidth={2.4} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {entry.reference || (isCredit ? 'Credit' : 'Debit')}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                            {formatDateTime(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p
                        className={`font-black text-sm tracking-tight flex-shrink-0 ${
                          isCredit ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isCredit ? '+' : '−'}
                        {formatBDT(entry.amount)}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      {/* Success flash */}
      <SuccessFlash
        show={showSuccess}
        direction={successData.direction}
        amount={successData.amount}
        onDone={() => setShowSuccess(false)}
      />

      {/* Large amount confirmation */}
      {selectedUser && (
        <LargeAmountConfirm
          open={showLargeConfirm}
          direction={form.direction}
          amount={pendingLargeAmount}
          userName={selectedUser.fullName}
          onConfirm={handleLargeConfirm}
          onCancel={() => setShowLargeConfirm(false)}
        />
      )}
    </div>
  );
}