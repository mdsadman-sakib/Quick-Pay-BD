'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Users, UserCheck, UserX, Wallet, Clock, TrendingUp,
  Receipt, AlertCircle, Check, X, ArrowRightLeft,
  UserPlus, Sparkles, Activity, Zap, ChevronRight,
  CircleDot, TrendingDown, BarChart3, Trash2, Shield,
  CheckCircle2, XCircle, Ban, AlertTriangle,
  Activity as ActivityIcon,
} from 'lucide-react';
import { Bkash, Nagad, Rocket } from 'react-bangla-pay-icons';

import { DataTable, Column } from '@/components/shared/DataTable';
import { DashboardStats } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { usePinGate } from '@/hooks/usePinGate';

import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

function getProviderName(txn: any): string | null {
  if (!txn) return null;
  const raw =
    txn.paymentMethod ||
    txn.sourceProvider ||
    txn.metadata?.provider ||
    txn.metadata?.providerName ||
    txn.metadata?.paymentMethod ||
    txn.metadata?.sourceProvider ||
    null;
  if (!raw) return null;
  const l = String(raw).toLowerCase().trim();
  if (l === 'bkash') return 'bKash';
  if (l === 'nagad') return 'Nagad';
  if (l === 'rocket') return 'Rocket';
  if (l === 'upay') return 'Upay';
  if (l === 'mcash') return 'MCash';
  if (l === 'surecash') return 'SureCash';
  if (l === 'tap') return 'Tap';
  return raw;
}

function getProviderIcon(method?: string | null) {
  if (!method) return null;
  const m = method.toLowerCase().trim();
  if (m === 'bkash') return Bkash;
  if (m === 'nagad') return Nagad;
  if (m === 'rocket') return Rocket;
  return null;
}

function getServiceLabel(type: string): string {
  const map: Record<string, string> = {
    ADD_MONEY: 'Add Money',
    SEND_MONEY: 'Send Money',
    RECHARGE: 'Recharge',
    BILL_PAYMENT: 'Bill Payment',
    BANKING: 'Banking',
    MOBILE_BANKING: 'Add Money',
    DRIVE_PACK: 'Drive Pack',
    ECOMMERCE: 'E-commerce',
  };
  return map[type] || type.replace(/_/g, ' ');
}

// ═══════════ Activity Config helper ═══════════
function getActivityConfig(type: string) {
  const map: Record<string, any> = {
    USER_REGISTERED: {
      icon: UserPlus,
      label: 'New User',
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-200',
      iconColor: 'text-emerald-600',
      badge: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
    },
    TRANSACTION_CREATED: {
      icon: ArrowRightLeft,
      label: 'New Txn',
      bg: 'bg-sky-50',
      ring: 'ring-sky-200',
      iconColor: 'text-sky-600',
      badge: 'bg-sky-100 text-sky-700 ring-sky-200',
    },
    TRANSACTION_APPROVED: {
      icon: CheckCircle2,
      label: 'Approved',
      bg: 'bg-green-50',
      ring: 'ring-green-200',
      iconColor: 'text-green-600',
      badge: 'bg-green-100 text-green-700 ring-green-200',
    },
    TRANSACTION_REJECTED: {
      icon: XCircle,
      label: 'Rejected',
      bg: 'bg-rose-50',
      ring: 'ring-rose-200',
      iconColor: 'text-rose-600',
      badge: 'bg-rose-100 text-rose-700 ring-rose-200',
    },
    ADMIN_CREATED: {
      icon: Shield,
      label: 'Admin',
      bg: 'bg-amber-50',
      ring: 'ring-amber-200',
      iconColor: 'text-amber-600',
      badge: 'bg-amber-100 text-amber-700 ring-amber-200',
    },
    WALLET_ADJUST: {
      icon: Wallet,
      label: 'Wallet',
      bg: 'bg-violet-50',
      ring: 'ring-violet-200',
      iconColor: 'text-violet-600',
      badge: 'bg-violet-100 text-violet-700 ring-violet-200',
    },
    SUPPORT_TICKET: {
      icon: AlertTriangle,
      label: 'Support',
      bg: 'bg-orange-50',
      ring: 'ring-orange-200',
      iconColor: 'text-orange-600',
      badge: 'bg-orange-100 text-orange-700 ring-orange-200',
    },
    SECURITY: {
      icon: Ban,
      label: 'Security',
      bg: 'bg-rose-50',
      ring: 'ring-rose-200',
      iconColor: 'text-rose-600',
      badge: 'bg-rose-100 text-rose-700 ring-rose-200',
    },
  };

  return (
    map[type] || {
      icon: ActivityIcon,
      label: 'Activity',
      bg: 'bg-slate-50',
      ring: 'ring-slate-200',
      iconColor: 'text-slate-600',
      badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    }
  );
}

// ═══════════ STAT TILE ═══════════
type ToneKey = 'violet' | 'mint' | 'coral' | 'ocean' | 'sunset' | 'plum' | 'graphite';

function StatTile({
  label, value, icon: Icon, tone = 'violet', subtitle, trend,
}: {
  label: string;
  value: string | number;
  icon: any;
  tone?: ToneKey;
  subtitle?: string;
  trend?: { value: string; up?: boolean };
}) {
  const tones: Record<ToneKey, any> = {
    violet: {
      bg: 'bg-gradient-to-br from-violet-50 via-violet-50/60 to-indigo-50',
      border: 'border-violet-200/60', hoverBorder: 'hover:border-violet-300/80',
      hoverShadow: 'hover:shadow-violet-500/10',
      iconBg: 'bg-gradient-to-br from-violet-500 to-indigo-600',
      iconShadow: 'shadow-violet-500/30', label: 'text-violet-700/80',
      value: 'text-violet-950', subtitle: 'text-violet-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-violet-500/20',
    },
    mint: {
      bg: 'bg-gradient-to-br from-emerald-50 via-teal-50/60 to-cyan-50',
      border: 'border-emerald-200/60', hoverBorder: 'hover:border-emerald-300/80',
      hoverShadow: 'hover:shadow-emerald-500/10',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      iconShadow: 'shadow-emerald-500/30', label: 'text-emerald-700/80',
      value: 'text-emerald-950', subtitle: 'text-emerald-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-emerald-500/20',
    },
    coral: {
      bg: 'bg-gradient-to-br from-rose-50 via-pink-50/60 to-fuchsia-50',
      border: 'border-rose-200/60', hoverBorder: 'hover:border-rose-300/80',
      hoverShadow: 'hover:shadow-rose-500/10',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600',
      iconShadow: 'shadow-rose-500/30', label: 'text-rose-700/80',
      value: 'text-rose-950', subtitle: 'text-rose-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-rose-500/20',
    },
    ocean: {
      bg: 'bg-gradient-to-br from-sky-50 via-blue-50/60 to-indigo-50',
      border: 'border-sky-200/60', hoverBorder: 'hover:border-sky-300/80',
      hoverShadow: 'hover:shadow-sky-500/10',
      iconBg: 'bg-gradient-to-br from-sky-500 to-blue-600',
      iconShadow: 'shadow-sky-500/30', label: 'text-sky-700/80',
      value: 'text-sky-950', subtitle: 'text-sky-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-sky-500/20',
    },
    sunset: {
      bg: 'bg-gradient-to-br from-amber-50 via-orange-50/60 to-rose-50',
      border: 'border-amber-200/60', hoverBorder: 'hover:border-amber-300/80',
      hoverShadow: 'hover:shadow-amber-500/10',
      iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500',
      iconShadow: 'shadow-orange-500/30', label: 'text-amber-700/80',
      value: 'text-amber-950', subtitle: 'text-amber-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-orange-500/20',
    },
    plum: {
      bg: 'bg-gradient-to-br from-purple-50 via-violet-50/60 to-indigo-50',
      border: 'border-purple-200/60', hoverBorder: 'hover:border-purple-300/80',
      hoverShadow: 'hover:shadow-purple-500/10',
      iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600',
      iconShadow: 'shadow-purple-500/30', label: 'text-purple-700/80',
      value: 'text-purple-950', subtitle: 'text-purple-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-purple-500/20',
    },
    graphite: {
      bg: 'bg-gradient-to-br from-slate-100 via-slate-100/60 to-slate-200',
      border: 'border-slate-300/60', hoverBorder: 'hover:border-slate-400/70',
      hoverShadow: 'hover:shadow-slate-500/10',
      iconBg: 'bg-gradient-to-br from-slate-700 to-slate-900',
      iconShadow: 'shadow-slate-700/30', label: 'text-slate-700/80',
      value: 'text-slate-900', subtitle: 'text-slate-600/70',
      trendUp: 'bg-emerald-100/80 text-emerald-700 ring-emerald-300/50',
      trendDown: 'bg-rose-100/80 text-rose-700 ring-rose-300/50',
      glow: 'from-slate-700/20',
    },
  };

  const t = tones[tone];

  return (
    <div className={`group relative overflow-hidden rounded-xl ${t.bg} border ${t.border} ${t.hoverBorder} shadow-sm ${t.hoverShadow} transition-all duration-500 ease-out hover:shadow-md`}>
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${t.glow} to-transparent opacity-60 blur-2xl pointer-events-none transition-opacity duration-500 group-hover:opacity-90`} />
      <div className="relative p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className={`w-8 h-8 rounded-lg ${t.iconBg} shadow-md ${t.iconShadow} flex items-center justify-center relative overflow-hidden flex-shrink-0`}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/25 to-transparent" />
            <Icon className="w-4 h-4 text-white relative" strokeWidth={2.4} />
          </div>
          {trend && (
            <span className={`inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md ring-1 ${trend.up ? t.trendUp : t.trendDown}`}>
              {trend.up ? <TrendingUp className="w-2.5 h-2.5" strokeWidth={2.8} /> : <TrendingDown className="w-2.5 h-2.5" strokeWidth={2.8} />}
              {trend.value}
            </span>
          )}
        </div>
        <p className={`text-[9.5px] font-bold uppercase tracking-[0.08em] ${t.label} mb-0.5`}>{label}</p>
        <p className={`text-[20px] font-black ${t.value} tracking-tight leading-none`}>{value}</p>
        {subtitle && <p className={`text-[10px] ${t.subtitle} mt-1 font-semibold leading-tight truncate`}>{subtitle}</p>}
      </div>
    </div>
  );
}

// ═══════════ DASHBOARD PAGE ═══════════
export default function DashboardPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingTxns, setPendingTxns] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [minTimePassed, setMinTimePassed] = useState(false);

  // ✅ Notification remove state
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());

  const toast = useToast();
  const { withPin } = usePinGate();

  useEffect(() => {
    const t = setTimeout(() => setMinTimePassed(true), 5000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const accountStr = localStorage.getItem('account');
    if (accountStr) {
      try {
        const account = JSON.parse(accountStr);
        const isAdminRole =
          account.role === 'ADMIN' ||
          account.role === 'SUPER_ADMIN' ||
          account.role === 'MANAGER';

        if (!isAdminRole) {
          router.replace('/home');
          return;
        }

        setIsAuthorized(true);
      } catch {
        router.replace('/login');
      }
    } else {
      router.replace('/login');
    }
  }, [router]);

  const loadData = useCallback(async (opts: { silent?: boolean } = {}) => {
    if (!opts.silent) setLoading(true);

    try {
      const statsRes = await api.get('/admin/dashboard');
      setStats(statsRes.data.data);

      // ✅ removed notification বাদ দিয়ে নতুন list
      const fresh = statsRes.data.data.recentActivities || [];
      setRecentActivities(
        fresh.filter((a: any) => !removingIds.has(String(a.id || a._id))),
      );

      try {
        const txnsRes = await api.get('/admin/transactions/pending');
        setPendingTxns(txnsRes.data.data || []);
      } catch (err) {
        console.warn('[dashboard] pending fetch failed:', err);
        setPendingTxns([]);
      }

      try {
        const adminsRes = await api.get('/admin/admins');
        const data = adminsRes.data.data || adminsRes.data || [];
        setAdmins(Array.isArray(data) ? data : []);
      } catch (err) {
        console.warn('[dashboard] admins fetch failed:', err);
      }

      setError('');
    } catch (e) {
      setError(getErrMsg(e));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [removingIds]);

  useEffect(() => {
    if (!isAuthorized) return;

    loadData();

    const interval = setInterval(() => {
      loadData({ silent: true });
    }, 10000);

    return () => clearInterval(interval);
  }, [loadData, isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadData({ silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadData, isAuthorized]);

  // ✅ Notification remove handler
  const handleRemoveActivity = async (activity: any) => {
    const id = String(activity.id || activity._id);
    if (!id) return;

    // Optimistic — সাথে সাথে UI থেকে সরান
    setRemovingIds((prev) => new Set(prev).add(id));
    setRecentActivities((prev) =>
      prev.filter((a) => String(a.id || a._id) !== id),
    );

    try {
      // Backend-এ delete করুন (notification হলে)
      if (activity.type !== 'USER_REGISTERED' && activity.type !== 'TRANSACTION_CREATED') {
        await api.delete(`/admin/notifications/${id}`).catch(() => {});
      }
      toast.show('Removed', 'Activity removed from feed', 'success');
    } catch {
      // rollback on error
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      toast.show('Error', 'Failed to remove', 'error');
    }
  };

  const handleApprove = (id: string, type: string, amount: number) => {
    withPin(async () => {
      try {
        await api.post(`/admin/transactions/${id}/approve`);
        toast.show(
          'Approved',
          `Transaction of ৳${amount / 100} processed successfully`,
          'success',
        );
        loadData({ silent: true });
      } catch (e) {
        toast.show('Error', getErrMsg(e), 'error');
      }
    });
  };

  const handleReject = (id: string) => {
    if (!window.confirm('Are you sure you want to reject this request?')) return;

    withPin(async () => {
      try {
        await api.post(`/admin/transactions/${id}/reject`);
        toast.show('Rejected', 'Transaction has been rejected', 'success');
        loadData({ silent: true });
      } catch (e) {
        toast.show('Error', getErrMsg(e), 'error');
      }
    });
  };

  const handleDelete = (txn: any) => setDeleteTarget(txn);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleteLoading(true);

    try {
      await api.delete(`/admin/transactions/${deleteTarget._id}`);
      toast.show('Deleted', 'Transaction removed successfully', 'success');
      setDeleteTarget(null);
      loadData({ silent: true });
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<any>[] = [
    {
      key: 'user',
      label: 'User',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 ring-1 ring-slate-300/80 flex items-center justify-center flex-shrink-0">
            <Users className="w-4 h-4 text-slate-700" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-xs truncate leading-tight">
              {r.senderId?.fullName || 'Unknown'}
            </p>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
              {r.senderId?.phone || '—'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Service',
      render: (r) => {
        const provider = getProviderName(r);
        const Icon = getProviderIcon(provider);
        const isAddMoney =
          r.type === 'ADD_MONEY' || r.type === 'MOBILE_BANKING';
        const isSendMoney = r.type === 'SEND_MONEY';

        if (isSendMoney) {
          return (
            <div className="flex items-center gap-2">
              {Icon ? (
                <Icon className="w-6 h-6 flex-shrink-0" />
              ) : (
                <div className="w-6 h-6 rounded bg-pink-100 ring-1 ring-pink-300/60 flex items-center justify-center flex-shrink-0">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-pink-600" />
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-bold text-xs text-slate-900 leading-tight">
                  {provider || 'Send Money'}
                </span>
                <span className="text-[9px] text-slate-500 leading-tight mt-0.5 font-medium">
                  Send Money
                </span>
              </div>
            </div>
          );
        }

        if (provider && isAddMoney) {
          return (
            <div className="flex items-center gap-2">
              {Icon ? (
                <Icon className="w-6 h-6 flex-shrink-0" />
              ) : (
                <div className="w-6 h-6 rounded bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-700 flex-shrink-0">
                  {provider.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-bold text-xs text-slate-900 leading-tight">
                  {provider}
                </span>
                <span className="text-[9px] text-slate-500 leading-tight mt-0.5 font-medium">
                  Add Money
                </span>
              </div>
            </div>
          );
        }

        if (isAddMoney) {
          return (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-amber-100/70 ring-1 ring-amber-300/60 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
              </div>
              <span className="text-[11px] font-semibold text-amber-800">
                Unknown
              </span>
            </div>
          );
        }

        return <Badge color="blue">{getServiceLabel(r.type)}</Badge>;
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (r) => (
        <span
          className={`font-black text-sm tracking-tight ${
            r.type === 'ADD_MONEY' || r.type === 'MOBILE_BANKING'
              ? 'text-emerald-600'
              : 'text-rose-600'
          }`}
        >
          {formatBDT(r.amount)}
        </span>
      ),
    },
    {
      key: 'details',
      label: 'Details',
      render: (r) => (
        <div className="text-[11px] text-slate-700 max-w-[180px] leading-tight space-y-0.5">
          {r.metadata?.receiver && (
            <p>
              <span className="font-semibold">To:</span> {r.metadata.receiver}
            </p>
          )}
          {r.metadata?.receiverPhone && !r.metadata?.receiver && (
            <p>
              <span className="font-semibold">To:</span> {r.metadata.receiverPhone}
            </p>
          )}
          {r.metadata?.adminNumber && (
            <p className="font-mono">
              <span className="font-sans font-semibold">Admin:</span>{' '}
              {r.metadata.adminNumber}
            </p>
          )}
          {r.metadata?.mobile && (
            <p>
              <span className="font-semibold">Mobile:</span> {r.metadata.mobile}
            </p>
          )}
          {r.metadata?.trxId && (
            <p className="font-mono">
              <span className="font-sans font-semibold">TrxID:</span>{' '}
              {r.metadata.trxId}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (r) => (
        <span className="text-[10.5px] text-slate-500 font-medium">
          {formatDateTime(r.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5 items-center">
          <Button
            size="sm"
            className="h-8 px-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-sm shadow-emerald-500/25 border border-emerald-600/20"
            onClick={() => handleApprove(r._id, r.type, r.amount)}
          >
            <Check className="w-3.5 h-3.5 mr-1" strokeWidth={2.6} />
            <span className="text-[11px] font-bold">Approve</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2.5 border-rose-300/70 text-rose-700 bg-rose-50/50 hover:bg-rose-100/70 hover:border-rose-400/70 hover:text-rose-800"
            onClick={() => handleReject(r._id)}
          >
            <X className="w-3.5 h-3.5 mr-1" strokeWidth={2.6} />
            <span className="text-[11px] font-bold">Reject</span>
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
            onClick={() => handleDelete(r)}
            title="Delete transaction"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={2.6} />
          </Button>
        </div>
      ),
    },
  ];

  // ═══════════ FULL SCREEN LOADING ═══════════
  if (!isAuthorized || !minTimePassed) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col items-center gap-8 px-6 text-center">
          <div className="relative flex items-center justify-center">
            <div className="relative w-40 h-40 rounded-[2rem] overflow-hidden bg-white p-1.5 z-10 shadow-2xl shadow-slate-200/80 border border-slate-100">
              <Image
                src="/qpaybd.png"
                alt="QuickPayBD"
                width={160}
                height={160}
                priority
                className="w-full h-full object-cover rounded-[1.6rem]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full bg-[#6b21a8] animate-bounce"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="w-2 h-2 rounded-full bg-[#6b21a8] animate-bounce"
              style={{ animationDelay: '150ms' }}
            />
            <span
              className="w-2 h-2 rounded-full bg-[#6b21a8] animate-bounce"
              style={{ animationDelay: '300ms' }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="bg-gradient-to-br from-rose-50 via-rose-50/60 to-slate-50 border-rose-200/60">
        <CardContent className="p-10 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 ring-1 ring-rose-200 flex items-center justify-center mb-4">
            <AlertCircle className="w-7 h-7 text-rose-600" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Failed to load dashboard
          </h3>
          <p className="text-sm text-slate-600 mb-4 max-w-sm mx-auto">
            {error}
          </p>
          <Button
            onClick={() => loadData()}
            variant="outline"
            className="mt-2"
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-40 rounded-2xl bg-slate-200/60" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-24 rounded-xl bg-slate-200/60"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-24 rounded-xl bg-slate-200/60"
            />
          ))}
        </div>
        <Skeleton className="h-96 rounded-2xl bg-slate-200/60" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <style>{`
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(15deg); }
          75% { transform: rotate(-15deg); }
        }
        .animate-wave { animation: wave 2s ease-in-out infinite; display: inline-block; }
      `}</style>

      {/* HERO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-5 sm:p-6 shadow-xl shadow-slate-900/15">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

        <div className="relative flex items-start justify-between gap-6 flex-wrap">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-500/20 to-indigo-500/20 backdrop-blur-sm ring-1 ring-white/15 mb-2.5">
              <Sparkles className="w-3 h-3 text-violet-300" strokeWidth={2.5} />
              <span className="text-[10px] font-bold text-violet-200 uppercase tracking-widest">
                Admin Panel
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight mb-1">
              Welcome back, Admin <span className="animate-wave">👋</span>
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Here&apos;s what&apos;s happening with your platform today
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 backdrop-blur-sm ring-1 ring-emerald-400/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider">
                Live
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 backdrop-blur-sm ring-1 ring-amber-400/30">
              <Activity
                className="w-3.5 h-3.5 text-amber-300"
                strokeWidth={2.5}
              />
              <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider">
                {pendingTxns.length} Pending
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/10 backdrop-blur-sm ring-1 ring-violet-400/30">
              <Shield
                className="w-3.5 h-3.5 text-violet-300"
                strokeWidth={2.5}
              />
              <span className="text-[10px] font-bold text-violet-200 uppercase tracking-wider">
                {admins.length} Admins
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* USERS */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 rounded-full bg-gradient-to-b from-violet-500 to-indigo-500" />
            <h2 className="text-[10.5px] font-black text-slate-700 uppercase tracking-[0.14em]">
              Users Overview
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100/80 ring-1 ring-slate-200/60">
            <BarChart3 className="w-3 h-3 text-slate-500" />
            <span className="text-[9.5px] font-bold text-slate-600 uppercase tracking-wider">
              Live data
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <StatTile
            label="Total Users"
            value={stats.totalUsers}
            icon={Users}
            tone="violet"
            subtitle="All accounts"
          />
          <StatTile
            label="Active Users"
            value={stats.activeUsers}
            icon={UserCheck}
            tone="mint"
            trend={{ value: '+12%', up: true }}
            subtitle="Currently active"
          />
          <StatTile
            label="Blocked Users"
            value={stats.blockedUsers}
            icon={UserX}
            tone="coral"
            subtitle="Restricted"
          />
          <StatTile
            label="Total Balance"
            value={formatBDT(stats.totalBalance)}
            icon={Wallet}
            tone="ocean"
            subtitle="All wallets"
          />
          <StatTile
            label="Total Admins"
            value={admins.length}
            icon={Shield}
            tone="sunset"
            subtitle="System admins"
          />
        </div>
      </div>

      {/* TRANSACTIONS */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-500 to-teal-500" />
            <h2 className="text-[10.5px] font-black text-slate-700 uppercase tracking-[0.14em]">
              Transactions Overview
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 ring-1 ring-emerald-200/60">
            <Zap className="w-3 h-3 text-emerald-600" strokeWidth={2.5} />
            <span className="text-[9.5px] font-bold text-emerald-700 uppercase tracking-wider">
              Realtime
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatTile
            label="Pending Requests"
            value={pendingTxns.length}
            icon={Clock}
            tone="sunset"
            subtitle="Needs attention"
          />
          <StatTile
            label="Total Transactions"
            value={stats.totalTransactions}
            icon={Receipt}
            tone="plum"
            subtitle="All-time"
          />
          <StatTile
            label="Today's Transactions"
            value={stats.todayTransactions}
            icon={TrendingUp}
            tone="mint"
            trend={{ value: 'LIVE', up: true }}
            subtitle="Since midnight"
          />
          <StatTile
            label="System Status"
            value="Healthy"
            icon={Zap}
            tone="graphite"
            subtitle="All normal"
          />
        </div>
      </div>

      {/* ADMINS LIST */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 rounded-full bg-gradient-to-b from-amber-500 to-orange-500" />
            <h2 className="text-[10.5px] font-black text-slate-700 uppercase tracking-[0.14em]">
              Administrators
            </h2>
          </div>
          <span className="text-[9.5px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded ring-1 ring-amber-200">
            {admins.length} total
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {admins.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {admins.map((a: any) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between p-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                      <Shield
                        className="w-4 h-4 text-white"
                        strokeWidth={2.4}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {a.fullName}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        {a.phone} · ID: {a._id?.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge
                      color={
                        a.role === 'SUPER_ADMIN'
                          ? 'red'
                          : a.role === 'ADMIN'
                            ? 'yellow'
                            : 'gray'
                      }
                    >
                      {a.role}
                    </Badge>
                    <Badge color={a.status === 'ACTIVE' ? 'green' : 'gray'}>
                      {a.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-slate-500">
              No admins found
            </div>
          )}
        </div>
      </div>

      {/* ═══════════ RECENT ACTIVITY FEED ═══════════ */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 rounded-full bg-gradient-to-b from-sky-500 to-blue-500" />
            <h2 className="text-[10.5px] font-black text-slate-700 uppercase tracking-[0.14em]">
              Recent Activity
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-50 ring-1 ring-sky-200/60">
            <Activity className="w-3 h-3 text-sky-600" strokeWidth={2.5} />
            <span className="text-[9.5px] font-bold text-sky-700 uppercase tracking-wider">
              {recentActivities.length} events
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {recentActivities.length > 0 ? (
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {recentActivities.map((a: any, idx: number) => {
                const config = getActivityConfig(a.type);
                const Icon = config.icon;
                const id = String(a.id || a._id || idx);
                const isRemoving = removingIds.has(id);

                return (
                  <div
                    key={id}
                    className={`flex items-start gap-3 p-3.5 hover:bg-slate-50/80 transition-colors relative ${
                      isRemoving ? 'opacity-40 pointer-events-none' : ''
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${config.bg} ring-1 ${config.ring} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className={`w-5 h-5 ${config.iconColor}`} strokeWidth={2.4} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-bold text-slate-900 leading-tight pr-8">
                          {a.title || 'Activity'}
                        </p>
                        <span
                          className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-md ring-1 ${config.badge} flex-shrink-0 uppercase tracking-wider`}
                        >
                          {config.label}
                        </span>
                      </div>
                      {a.message && (
                        <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                          {a.message}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        {a.date && (
                          <span className="text-[10px] font-medium text-slate-400">
                            🕐 {formatDateTime(a.date)}
                          </span>
                        )}
                        {a.amount && (
                          <span className="text-[11px] font-bold text-emerald-700">
                            {formatBDT(a.amount)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* ✅ Remove button */}
                    <button
                      onClick={() => handleRemoveActivity(a)}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-700 flex items-center justify-center transition-colors ring-1 ring-rose-200 hover:ring-rose-300"
                      title="Remove from feed"
                      aria-label="Remove activity"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={2.8} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 ring-1 ring-slate-200 flex items-center justify-center mb-3">
                <Activity className="w-7 h-7 text-slate-400" strokeWidth={2.2} />
              </div>
              <p className="text-sm font-bold text-slate-700 mb-1">
                No recent activity
              </p>
              <p className="text-[11px] text-slate-500">
                Activities will appear here as they happen
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MAIN CONTENT - Pending Approvals */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-50 via-slate-100/70 to-amber-50/30 border border-slate-200/70 shadow-sm overflow-hidden">
        <div className="relative p-4 border-b border-slate-200/60 flex items-center justify-between gap-3 flex-wrap bg-gradient-to-r from-amber-100/40 via-slate-100/50 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 shadow-md shadow-orange-500/25 flex items-center justify-center">
              <ArrowRightLeft
                className="w-4 h-4 text-white"
                strokeWidth={2.4}
              />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 tracking-tight">
                Pending Approvals
              </h3>
              <p className="text-[10.5px] text-slate-600 mt-0.5 font-medium">
                Review and process requests
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100/70 ring-1 ring-amber-300/60 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
              {pendingTxns.length} pending
            </span>
          </div>
        </div>

        <div className="p-1">
          <DataTable
            columns={columns}
            rows={pendingTxns}
            loading={loading}
            rowKey={(r) => r._id}
            emptyText="No pending requests at the moment."
          />
        </div>
      </div>

      {/* DELETE DIALOG */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent className="max-w-sm p-0 overflow-hidden">
          {deleteTarget && (
            <>
              <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 via-red-500 to-rose-600 px-5 py-5 text-white text-center">
                <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-white/15 blur-2xl" />
                <div className="absolute -bottom-16 -left-16 w-32 h-32 rounded-full bg-white/10 blur-xl" />
                <div className="relative">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 flex items-center justify-center mb-3">
                    <Trash2 className="w-7 h-7 text-white" strokeWidth={2.4} />
                  </div>
                  <DialogTitle className="text-lg font-black leading-tight text-white text-center">
                    Delete Transaction?
                  </DialogTitle>
                  <p className="text-[12px] text-white/85 mt-1 font-medium text-center">
                    এই লেনদেনটি স্থায়ীভাবে মুছে যাবে
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200/70 p-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">User</span>
                    <span className="font-semibold text-slate-700 truncate ml-2">
                      {deleteTarget.senderId?.fullName || 'Unknown'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount</span>
                    <span className="font-bold text-emerald-600">
                      {formatBDT(deleteTarget.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Type</span>
                    <span className="font-medium text-slate-700">
                      {getServiceLabel(deleteTarget.type)}
                    </span>
                  </div>
                  {getProviderName(deleteTarget) && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Provider</span>
                      <span className="font-bold text-slate-700">
                        {getProviderName(deleteTarget)}
                      </span>
                    </div>
                  )}
                  {deleteTarget.metadata?.trxId && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">TrxID</span>
                      <span className="font-mono text-[10px] text-slate-600">
                        {deleteTarget.metadata.trxId}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200/70 p-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] text-rose-700/90 leading-relaxed font-medium">
                    This action cannot be undone.
                  </p>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    className="flex-1 h-11 border-slate-300 text-slate-700 hover:bg-slate-100"
                    onClick={() => setDeleteTarget(null)}
                    disabled={deleteLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 h-11 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-md shadow-rose-500/25"
                    onClick={confirmDelete}
                    disabled={deleteLoading}
                  >
                    {deleteLoading ? (
                      <>
                        <span className="w-4 h-4 mr-2 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}