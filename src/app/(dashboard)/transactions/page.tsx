'use client';
import { useCallback, useEffect, useState } from 'react';
import { Transaction, Paginated } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  MapPin, User as UserIcon, Check, X, Edit, AlertCircle, Save,
  Trash2, Send, Wallet, ArrowRight, Users,
} from 'lucide-react';
import { Bkash, Nagad, Rocket } from 'react-bangla-pay-icons';
import { useToast } from '@/components/ui/toast';

import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

const colorMap: Record<string, 'green' | 'red' | 'yellow' | 'blue' | 'gray'> = {
  COMPLETED: 'green',
  FAILED: 'red',
  PENDING: 'yellow',
  PROCESSING: 'blue',
  REJECTED: 'red',
  REVERSED: 'gray',
};
const ALL = '__all__';

function getProviderName(txn: any): string | null {
  if (!txn) return null;
  const raw =
    txn.paymentMethod ||
    txn.sourceProvider ||
    txn.metadata?.paymentMethod ||
    txn.metadata?.sourceProvider ||
    txn.metadata?.provider ||
    null;
  if (!raw) return null;
  const lower = String(raw).toLowerCase().trim();
  if (lower === 'bkash') return 'bKash';
  if (lower === 'nagad') return 'Nagad';
  if (lower === 'rocket') return 'Rocket';
  if (lower === 'upay') return 'Upay';
  if (lower === 'mcash') return 'MCash';
  if (lower === 'surecash') return 'SureCash';
  if (lower === 'tap') return 'Tap';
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

type ActionKind = 'send' | 'cashout' | 'other';

function getActionKind(txn: any): ActionKind {
  if (!txn) return 'other';
  if (txn.type === 'SEND_MONEY') return 'send';
  if (txn.type === 'MOBILE_BANKING' || txn.type === 'ADD_MONEY') return 'cashout';
  return 'other';
}

function getActionLabel(txn: any) {
  const kind = getActionKind(txn);

  if (kind === 'send') {
    return {
      kind,
      label: 'Send Money',
      sublabel: 'Sent to another user',
      icon: Send,
      bg: 'bg-rose-50',
      ring: 'ring-rose-200',
      text: 'text-rose-700',
      gradient: 'from-rose-500 via-pink-500 to-rose-600',
    };
  }

  if (kind === 'cashout') {
    return {
      kind,
      label: 'Cash Out',
      sublabel: 'Cashed out via agent',
      icon: Wallet,
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-200',
      text: 'text-emerald-700',
      gradient: 'from-emerald-500 via-teal-500 to-emerald-600',
    };
  }

  return {
    kind,
    label: getServiceLabel(txn.type),
    sublabel: '',
    icon: Edit,
    bg: 'bg-blue-50',
    ring: 'ring-blue-200',
    text: 'text-blue-700',
    gradient: 'from-blue-500 via-indigo-500 to-blue-600',
  };
}

function looksLikePhone(s: string): boolean {
  const t = s.replace(/[\s\-()+]/g, '');
  return /^\d{6,15}$/.test(t);
}

function pickStr(...vals: any[]): string | null {
  for (const v of vals) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'string') {
      const t = v.trim();
      if (t) return t;
    } else if (typeof v === 'number') {
      return String(v);
    }
  }
  return null;
}

function getRecipientInfo(txn: any) {
  if (!txn) return null;
  const m = txn.metadata || {};
  const kind = getActionKind(txn);

  if (kind === 'send') {
    const rawReceiver =
      typeof m.receiver === 'string' ? m.receiver.trim() : null;

    const nameFromReceiver =
      rawReceiver && !looksLikePhone(rawReceiver) ? rawReceiver : null;

    const phoneFromReceiver =
      rawReceiver && looksLikePhone(rawReceiver) ? rawReceiver : null;

    const name = pickStr(
      nameFromReceiver,
      m.recipientName,
      m.receiverName,
      m.name,
      m.toName,
      m.holderName,
      m.accountName,
      m.accountHolderName,
      m.customerName,
      m.beneficiaryName,
      m.beneficiary,
      m.targetName,
      m.fullName,
      m.enteredName,
      m.inputName,
      m.mfsName,
      m.mobileName,
      m.toUser?.fullName,
      m.toUser?.name,
      typeof m.receiver === 'object' ? m.receiver?.fullName : null,
      typeof m.receiver === 'object' ? m.receiver?.name : null,
      typeof m.recipient === 'object' ? m.recipient?.fullName : null,
      typeof m.recipient === 'object' ? m.recipient?.name : null,
      txn.receiverName,
      txn.recipientName,
      txn.name,
      txn.receiverId?.fullName,
      txn.receiverId?.name,
      typeof txn.receiver === 'object' ? txn.receiver?.fullName : null,
      typeof txn.receiver === 'string' && !looksLikePhone(txn.receiver)
        ? txn.receiver
        : null,
    );

    const phone = pickStr(
      phoneFromReceiver,
      m.mobile,
      m.receiverMobile,
      m.receiverPhone,
      m.phone,
      m.toMobile,
      m.receiverNumber,
      m.number,
      m.toUser?.phone,
      typeof m.receiver === 'object' ? m.receiver?.phone : null,
      typeof m.receiver === 'object' ? m.receiver?.mobile : null,
      typeof m.recipient === 'object' ? m.recipient?.phone : null,
      typeof m.recipient === 'object' ? m.recipient?.mobile : null,
      txn.receiverMobile,
      txn.receiverPhone,
      txn.receiverId?.phone,
      txn.receiverId?.mobile,
      typeof txn.receiver === 'string' && looksLikePhone(txn.receiver)
        ? txn.receiver
        : null,
    );

    if (name && phone)
      return { label: 'Sent To', name, phone, raw: `${name} (${phone})` };
    if (name) return { label: 'Sent To', name, phone: null, raw: name };
    if (phone)
      return { label: 'Sent To', name: null, phone, raw: phone, mono: true };
    return { label: 'Sent To', name: null, phone: null, raw: 'N/A' };
  }

  if (kind === 'cashout') {
    const name = pickStr(
      m.name,
      m.holderName,
      m.accountName,
      m.accountHolderName,
      m.agentName,
      m.adminName,
      m.receiverName,
      m.recipientName,
      m.customerName,
      m.fullName,
      m.enteredName,
      m.inputName,
      m.mfsName,
      m.mobileName,
      m.agent?.name,
      m.admin?.name,
      m.agent?.fullName,
      m.admin?.fullName,
      typeof m.receiver === 'object' ? m.receiver?.name : null,
      typeof m.receiver === 'object' ? m.receiver?.fullName : null,
      typeof m.receiver === 'string' && !looksLikePhone(m.receiver)
        ? m.receiver
        : null,
      txn.name,
      txn.receiverName,
      txn.adminName,
      txn.agentName,
    );

    const phone = pickStr(
      m.adminNumber,
      m.agentNumber,
      m.receiverNumber,
      m.mobile,
      m.phone,
      m.number,
      m.accountNumber,
      m.agent?.phone,
      m.admin?.phone,
      m.agent?.mobile,
      m.admin?.mobile,
      typeof m.receiver === 'object' ? m.receiver?.phone : null,
      typeof m.receiver === 'object' ? m.receiver?.mobile : null,
      typeof m.receiver === 'string' && looksLikePhone(m.receiver)
        ? m.receiver
        : null,
    );

    if (name && phone)
      return { label: 'Cashed Out To', name, phone, raw: `${name} (${phone})` };
    if (name) return { label: 'Cashed Out To', name, phone: null, raw: name };
    if (phone)
      return { label: 'Cashed Out To', name: null, phone, raw: phone, mono: true };
    return { label: 'Cashed Out To', name: null, phone: null, raw: 'N/A' };
  }

  if (txn.type === 'RECHARGE' && m.mobile) {
    return {
      label: 'Recharged To',
      name: pickStr(m.name, m.operator, m.receiverName),
      phone: m.mobile,
      raw: m.mobile,
      mono: true,
    };
  }
  if (txn.type === 'BILL_PAYMENT' && m.receiver) {
    return {
      label: 'Bill Paid To',
      name: m.receiver,
      phone: pickStr(m.mobile, m.accountNumber),
      raw: m.receiver,
    };
  }
  if (txn.type === 'BANKING' && m.bankName) {
    return {
      label: 'Bank',
      name: pickStr(m.accountHolderName, m.bankName),
      phone: pickStr(m.accountNumber),
      raw: m.bankName,
    };
  }

  return null;
}

export default function TransactionsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  const [selectedTxn, setSelectedTxn] = useState<any>(null);
  const [editAmount, setEditAmount] = useState<string>('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (type !== ALL) params.type = type;
      if (status !== ALL) params.status = status;

      const res = await api.get('/admin/transactions', { params });
      const data = res.data.data;

      if (Array.isArray(data)) {
        setRows(data);
      } else if (data && Array.isArray(data.rows)) {
        setRows(data.rows);
      } else {
        setRows([]);
      }
    } catch (e) {
      console.error('API Error:', e);
      toast.show('Error', getErrMsg(e), 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [type, status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openReview = (t: any) => {
    setSelectedTxn(t);
    setEditAmount((t.amount / 100).toString());
    setRejectReason('');
  };

  const handleDelete = (t: any) => setDeleteTarget(t);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/admin/transactions/${deleteTarget._id}`);
      toast.show('Deleted', 'Transaction removed', 'success');
      setDeleteTarget(null);
      load();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editAmount || Number(editAmount) <= 0)
      return toast.show('Error', 'Invalid amount', 'error');
    setActionLoading(true);
    try {
      await api.put(`/admin/transactions/${selectedTxn._id}`, {
        amount: Number(editAmount),
      });
      toast.show('Updated', 'Transaction amount updated', 'success');
      setSelectedTxn(null);
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!editAmount || Number(editAmount) <= 0)
      return toast.show('Error', 'Invalid amount', 'error');
    setActionLoading(true);
    try {
      await api.post(`/admin/transactions/${selectedTxn._id}/approve`, {
        approvedAmount: Number(editAmount) * 100,
      });
      toast.show('Approved', 'Transaction completed successfully', 'success');
      setSelectedTxn(null);
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim())
      return toast.show('Required', 'Please enter rejection reason', 'error');
    setActionLoading(true);
    try {
      await api.post(`/admin/transactions/${selectedTxn._id}/reject`, {
        reason: rejectReason,
      });
      toast.show('Rejected', 'Transaction has been rejected', 'success');
      setSelectedTxn(null);
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const isAmountChanged =
    selectedTxn && Number(editAmount) * 100 !== selectedTxn.amount;

  const columns: Column<any>[] = [
    {
      key: 'user',
      label: 'User Details',
      render: (t) => {
        const user = t.senderId;
        if (!user) return <span className="text-muted-foreground">N/A</span>;

        const balance = t.senderBalance || 0;

        return (
          <div>
            <p className="font-semibold text-slate-900">{user.fullName}</p>
            <p className="text-[10px] text-slate-600 font-mono">
              ID: {user.userId}
            </p>
            <p className="text-[10px] text-slate-600">{user.phone}</p>

            {/* ✅ Wallet balance */}
            <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/70">
              <Wallet className="w-3 h-3 text-emerald-600" strokeWidth={2.4} />
              <span className="text-[10px] font-bold text-emerald-700">
                {formatBDT(balance)}
              </span>
            </div>

            {user.location?.lat && (
              <div className="flex items-center gap-1 text-[10px] text-red-500 mt-1 font-medium">
                <MapPin className="w-3 h-3" /> {user.location.lat.toFixed(2)},{' '}
                {user.location.lng.toFixed(2)}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'type',
      label: 'Service',
      render: (t) => {
        const provider = getProviderName(t);
        const Icon = getProviderIcon(provider);
        const action = getActionLabel(t);

        if (provider) {
          return (
            <div className="flex items-center gap-2">
              {Icon ? (
                <Icon className="w-7 h-7 flex-shrink-0" />
              ) : (
                <div className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center text-[9px] font-bold text-slate-600 flex-shrink-0">
                  {provider.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-semibold text-xs text-slate-900 leading-tight">
                  {provider}
                </span>
                <span
                  className={`text-[9px] font-semibold leading-tight mt-0.5 ${
                    action.kind === 'send'
                      ? 'text-rose-600'
                      : action.kind === 'cashout'
                      ? 'text-emerald-600'
                      : 'text-slate-600'
                  }`}
                >
                  {action.label}
                </span>
              </div>
            </div>
          );
        }

        const isMoneyType =
          t.type === 'ADD_MONEY' || t.type === 'MOBILE_BANKING';
        if (isMoneyType) {
          return (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-amber-50 ring-1 ring-amber-200 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-xs text-amber-700 leading-tight">
                  Unknown
                </span>
                <span className="text-[9px] text-emerald-600 font-semibold leading-tight mt-0.5">
                  Cash Out
                </span>
              </div>
            </div>
          );
        }

        return (
          <div className="flex flex-col">
            <Badge color="blue">{getServiceLabel(t.type)}</Badge>
            {action.sublabel && (
              <span className="text-[9px] text-slate-600 mt-0.5">
                {action.sublabel}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (t) => (
        <span className="font-bold text-emerald-600">{formatBDT(t.amount)}</span>
      ),
    },
    {
      key: 'details',
      label: 'Details',
      render: (t) => {
        const recipient = getRecipientInfo(t);
        const action = getActionLabel(t);
        return (
          <div className="text-xs text-slate-600 max-w-[200px] leading-tight space-y-1">
            {recipient && (
              <div
                className={`text-[11px] ${
                  action.kind === 'send'
                    ? 'text-rose-600'
                    : action.kind === 'cashout'
                    ? 'text-emerald-600'
                    : 'text-slate-600'
                }`}
              >
                <p className="font-semibold">{recipient.label}:</p>
                {recipient.name && (
                  <p className="font-medium truncate">{recipient.name}</p>
                )}
                {recipient.phone && (
                  <p className="font-mono text-[10px] opacity-85">
                    {recipient.phone}
                  </p>
                )}
                {!recipient.name && !recipient.phone && (
                  <p className="text-slate-400">N/A</p>
                )}
              </div>
            )}
            {t.metadata?.trxId && (
              <p className="font-mono text-[10px] text-slate-500">
                <span className="font-sans font-semibold">TrxID:</span>{' '}
                {t.metadata.trxId}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <Badge color={colorMap[t.status]}>{t.status}</Badge>,
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (t) => (
        <span className="text-xs text-slate-600">
          {formatDateTime(t.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant={t.status === 'PENDING' ? 'default' : 'outline'}
            className={
              t.status === 'PENDING'
                ? 'bg-brand-primary text-white h-8 px-2'
                : 'h-8 px-2'
            }
            onClick={() => openReview(t)}
          >
            <Edit className="w-4 h-4 mr-1" />{' '}
            {t.status === 'PENDING' ? 'Edit / Review' : 'View'}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
            onClick={() => handleDelete(t)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  const dialogProvider = selectedTxn ? getProviderName(selectedTxn) : null;
  const DialogProviderIcon = getProviderIcon(dialogProvider);
  const dialogAction = selectedTxn ? getActionLabel(selectedTxn) : null;
  const dialogRecipient = selectedTxn ? getRecipientInfo(selectedTxn) : null;
  const DialogActionIcon = dialogAction?.icon;
  const sender = selectedTxn?.senderId;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All types</SelectItem>
            <SelectItem value="ADD_MONEY">Add Money</SelectItem>
            <SelectItem value="SEND_MONEY">Send Money</SelectItem>
            <SelectItem value="RECHARGE">Recharge</SelectItem>
            <SelectItem value="BILL_PAYMENT">Bill Payment</SelectItem>
            <SelectItem value="BANKING">Banking</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        rowKey={(t) => t._id}
        emptyText="No transactions found."
      />

      {/* DETAILS / REVIEW DIALOG */}
      <Dialog
        open={!!selectedTxn}
        onOpenChange={(o) => !o && setSelectedTxn(null)}
      >
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          {selectedTxn && (
            <>
              <div
                className={`relative overflow-hidden bg-gradient-to-br ${
                  dialogAction?.gradient || 'from-slate-500 via-slate-600 to-slate-700'
                } px-5 py-4 text-white`}
              >
                <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-white/15 blur-2xl" />
                <div className="absolute -bottom-16 -left-16 w-32 h-32 rounded-full bg-white/10 blur-xl" />

                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 flex items-center justify-center flex-shrink-0">
                    {DialogActionIcon && (
                      <DialogActionIcon className="w-6 h-6" strokeWidth={2.4} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <DialogTitle className="text-lg font-black leading-tight text-white/95">
                      {dialogAction?.label || 'Transaction'}
                    </DialogTitle>
                    {dialogAction?.sublabel && (
                      <p className="text-[11px] text-white/70 font-medium leading-tight mt-0.5">
                        {dialogAction.sublabel}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-white/60">
                      Amount
                    </p>
                    <p className="text-lg font-bold leading-tight text-white/95">
                      {formatBDT(selectedTxn.amount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/60 ring-1 ring-slate-200/70 p-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        From
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                          <UserIcon className="w-4 h-4 text-white/95" strokeWidth={2.2} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-700 truncate leading-tight">
                            {sender?.fullName || 'Unknown'}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono truncate leading-tight mt-0.5">
                            {sender?.phone || '—'}
                          </p>
                          <p className="text-[10px] font-bold text-emerald-600 mt-0.5">
                            ৳ {formatBDT(selectedTxn.senderBalance || 0)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      <div
                        className={`w-7 h-7 rounded-full ${
                          dialogAction?.kind === 'send'
                            ? 'bg-rose-50 text-rose-400'
                            : dialogAction?.kind === 'cashout'
                            ? 'bg-emerald-50 text-emerald-400'
                            : 'bg-slate-100 text-slate-400'
                        } flex items-center justify-center`}
                      >
                        <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        {dialogRecipient?.label || 'To'}
                      </p>
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-lg ${
                            dialogAction?.kind === 'send'
                              ? 'bg-gradient-to-br from-rose-400 to-pink-500'
                              : dialogAction?.kind === 'cashout'
                              ? 'bg-gradient-to-br from-emerald-400 to-teal-500'
                              : 'bg-gradient-to-br from-blue-400 to-indigo-500'
                          } flex items-center justify-center flex-shrink-0 shadow-sm`}
                        >
                          {dialogAction?.kind === 'cashout' ? (
                            <Wallet className="w-4 h-4 text-white/95" strokeWidth={2.2} />
                          ) : dialogAction?.kind === 'send' ? (
                            <Send className="w-4 h-4 text-white/95" strokeWidth={2.2} />
                          ) : (
                            <Users className="w-4 h-4 text-white/95" strokeWidth={2.2} />
                          )}
                        </div>
                        <div className="min-w-0">
                          {dialogRecipient?.name ? (
                            <p className="text-xs font-semibold text-slate-700 truncate leading-tight">
                              {dialogRecipient.name}
                            </p>
                          ) : dialogRecipient?.phone ? (
                            <p className="text-xs font-semibold text-slate-700 font-mono truncate leading-tight">
                              {dialogRecipient.phone}
                            </p>
                          ) : (
                            <p className="text-xs font-semibold text-slate-400 leading-tight">
                              Unknown
                            </p>
                          )}
                          {dialogRecipient?.name && dialogRecipient?.phone && (
                            <p className="text-[10px] text-slate-500 font-mono truncate leading-tight mt-0.5">
                              {dialogRecipient.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Card className="bg-slate-50/70 border-0 shadow-none">
                  <CardContent className="p-4 space-y-2.5 text-sm">
                    <div className="flex justify-between items-center border-b border-slate-200/70 pb-2">
                      <span className="text-slate-400 font-medium">Provider</span>
                      <div className="flex items-center gap-2">
                        {DialogProviderIcon ? (
                          <>
                            <DialogProviderIcon className="w-6 h-6" />
                            <span className="font-semibold text-slate-700">
                              {dialogProvider}
                            </span>
                          </>
                        ) : (
                          <span className="font-medium text-amber-600/80 text-xs">
                            Unknown
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center border-b border-slate-200/70 pb-2">
                      <span className="text-slate-400 font-medium">Action</span>
                      <Badge
                        color={
                          dialogAction?.kind === 'send'
                            ? 'red'
                            : dialogAction?.kind === 'cashout'
                            ? 'green'
                            : 'blue'
                        }
                      >
                        {dialogAction?.label}
                      </Badge>
                    </div>

                    {selectedTxn.metadata?.trxId && (
                      <div className="flex justify-between items-center border-b border-slate-200/70 pb-2">
                        <span className="text-slate-400 font-medium">TrxID</span>
                        <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-xs text-slate-700">
                          {selectedTxn.metadata.trxId}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center border-b border-slate-200/70 pb-2">
                      <span className="text-slate-400 font-medium">Original Amount</span>
                      <span className="font-semibold text-slate-700">
                        {formatBDT(selectedTxn.amount)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-medium">Status</span>
                      <Badge color={colorMap[selectedTxn.status]}>
                        {selectedTxn.status}
                      </Badge>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-200/70 pt-2 mt-2">
                      <span className="text-slate-400 font-medium">Date</span>
                      <span className="text-xs text-slate-600 font-medium">
                        {formatDateTime(selectedTxn.createdAt)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {selectedTxn.status === 'PENDING' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200/70">
                    <div className="bg-gradient-to-br from-amber-50/80 to-orange-50/70 p-4 rounded-xl border border-amber-200/70">
                      <Label className="text-amber-800 font-semibold">
                        Edit Amount (৳)
                      </Label>
                      <p className="text-xs text-amber-700/80 mb-2">
                        Amount edit korte paren jodi user bhul pathay.
                      </p>
                      <Input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="text-lg font-bold border-amber-300/70 focus:ring-amber-400 bg-white"
                      />
                      {isAmountChanged && (
                        <p className="text-xs font-semibold text-red-600/90 mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Warning: Amount is
                          different!
                        </p>
                      )}
                    </div>

                    {isAmountChanged && (
                      <Button
                        className="w-full bg-blue-600 hover:bg-blue-700 h-11"
                        onClick={handleSaveEdit}
                        disabled={actionLoading}
                      >
                        <Save className="w-4 h-4 mr-2" /> Save Changes (Update Only)
                      </Button>
                    )}

                    <Button
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 h-11 shadow-md shadow-emerald-500/20"
                      onClick={handleApprove}
                      disabled={actionLoading}
                    >
                      <Check className="w-4 h-4 mr-2" /> Approve & Process ৳
                      {editAmount}
                    </Button>

                    <div className="pt-2">
                      <Label className="text-red-600/90 font-semibold">Rejection Reason</Label>
                      <Input
                        placeholder="Why rejecting this?"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="border-red-200/70 mt-1"
                      />
                      <Button
                        variant="destructive"
                        className="w-full mt-2 h-11 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 shadow-md shadow-rose-500/20"
                        onClick={handleReject}
                        disabled={actionLoading}
                      >
                        <X className="w-4 h-4 mr-2" /> Reject Transaction
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRM DIALOG */}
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