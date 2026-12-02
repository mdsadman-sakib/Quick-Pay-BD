'use client';
import { useCallback, useEffect, useState } from 'react';
import { Transaction } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import {
  Edit, Trash2, Save, AlertCircle, User as UserIcon,
  Check, X, RotateCcw, ArrowRightLeft,
} from 'lucide-react';
import { Bkash, Nagad, Rocket } from 'react-bangla-pay-icons';

import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

// ═══════════════════════════════════════════════════════
// ✅ PROVIDER HELPERS
// ═══════════════════════════════════════════════════════
function getProviderName(txn: any): string | null {
  if (!txn) return null;
  const raw =
    txn.metadata?.provider ||
    txn.metadata?.providerName ||
    txn.paymentMethod ||
    txn.sourceProvider ||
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

export default function SendMoneyPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTxn, setSelectedTxn] = useState<any>(null);
  const [editAmount, setEditAmount] = useState<string>('');
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectModal, setRejectModal] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/transactions', { params: { type: 'SEND_MONEY' } });
      const data = res.data.data;
      if (Array.isArray(data)) setRows(data);
      else if (data && Array.isArray(data.rows)) setRows(data.rows);
      else setRows([]);
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openEdit = (t: any) => {
    setSelectedTxn(t);
    setEditAmount((t.amount / 100).toString());
  };

  const handleSave = async () => {
    if (!editAmount || Number(editAmount) <= 0) {
      return toast.show('Invalid', 'Please enter a valid amount', 'error');
    }
    setActionLoading(true);
    try {
      await api.put(`/admin/transactions/${selectedTxn._id}`, { amount: Number(editAmount) });
      toast.show('Updated', 'Send Money amount updated', 'success');
      setSelectedTxn(null);
      loadData();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await api.delete(`/admin/transactions/${id}`);
      toast.show('Deleted', 'Record removed', 'success');
      loadData();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    }
  };

  const handleApprove = async (id: string) => {
    if (!window.confirm('Approve this transaction?')) return;
    try {
      await api.post(`/admin/transactions/${id}/approve`);
      toast.show('Approved', 'Transaction approved', 'success');
      loadData();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    }
  };

  const openReject = (t: any) => {
    setRejectModal(t);
    setRejectReason('');
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      return toast.show('Reason required', 'Please enter rejection reason', 'error');
    }
    setActionLoading(true);
    try {
      await api.post(`/admin/transactions/${rejectModal._id}/reject`, {
        reason: rejectReason,
      });
      toast.show('Rejected', rejectModal.status === 'COMPLETED' ? 'Transaction reversed' : 'Transaction rejected', 'success');
      setRejectModal(null);
      loadData();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const isAmountChanged = selectedTxn && Number(editAmount) * 100 !== selectedTxn.amount;

  const columns: Column<any>[] = [
    {
      key: 'transactionId',
      label: 'TX ID',
      render: (t) => <span className="font-mono text-xs text-slate-500">{t.transactionId}</span>,
    },
    {
      key: 'sender',
      label: 'Sender',
      render: (t) =>
        typeof t.senderId === 'object' ? (
          <div>
            <p className="font-medium text-slate-800">{t.senderId?.fullName || 'N/A'}</p>
            <p className="text-xs text-slate-500">{t.senderId?.phone}</p>
          </div>
        ) : 'N/A',
    },
    {
      // ✅ PROVIDER COLUMN — bKash / Nagad / Rocket
      key: 'provider',
      label: 'Via',
      render: (t: any) => {
        const provider = getProviderName(t);
        const Icon = getProviderIcon(provider);
        if (!provider) {
          return (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium">
              <ArrowRightLeft className="w-3 h-3" />
              —
            </span>
          );
        }
        return (
          <div className="flex items-center gap-1.5">
            {Icon ? (
              <Icon className="w-5 h-5 flex-shrink-0" />
            ) : (
              <div className="w-5 h-5 rounded bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-700 flex-shrink-0">
                {provider.slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
              provider === 'bKash' ? 'bg-pink-100 text-pink-700' :
              provider === 'Nagad' ? 'bg-orange-100 text-orange-700' :
              provider === 'Rocket' ? 'bg-purple-100 text-purple-700' :
              'bg-slate-100 text-slate-700'
            }`}>
              {provider}
            </span>
          </div>
        );
      },
    },
    {
      key: 'receiver',
      label: 'Receiver',
      render: (t: any) => (
        <div className="font-medium text-slate-800 bg-slate-100 px-2 py-1 rounded w-fit">
          {t.metadata?.receiver || t.metadata?.receiverPhone || (typeof t.receiverId === 'object' ? t.receiverId?.fullName : 'N/A')}
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (t) => <span className="font-bold text-red-600">{formatBDT(t.amount)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => (
        <Badge color={t.status === 'COMPLETED' ? 'green' : t.status === 'PENDING' ? 'yellow' : t.status === 'REVERSED' ? 'blue' : 'red'}>
          {t.status}
        </Badge>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (t) => <span className="text-xs text-slate-500">{formatDateTime(t.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="flex items-center gap-1 flex-wrap">
          {t.status === 'PENDING' && (
            <Button
              size="sm"
              className="h-8 px-2 bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => handleApprove(t._id)}
              title="Approve"
            >
              <Check className="w-4 h-4" />
            </Button>
          )}

          {(t.status === 'PENDING' || t.status === 'COMPLETED') && (
            <Button
              size="sm"
              variant="destructive"
              className="h-8 px-2"
              onClick={() => openReject(t)}
              title={t.status === 'COMPLETED' ? 'Reverse Transaction' : 'Reject'}
            >
              {t.status === 'COMPLETED' ? <RotateCcw className="w-4 h-4" /> : <X className="w-4 h-4" />}
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2 text-brand-primary"
            onClick={() => openEdit(t)}
            title="Edit Amount"
          >
            <Edit className="w-4 h-4" />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
            onClick={() => handleDelete(t._id)}
            title="Delete Record"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Send Money History</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Approve, Reject, Reverse, or Edit send money transactions.
          </p>
        </div>
        <Badge color="blue">{rows.length} Total</Badge>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        rowKey={(r) => r._id}
        emptyText="No send money history found."
      />

      {/* 🛠️ Edit Amount Modal */}
      <Dialog open={!!selectedTxn} onOpenChange={(o) => !o && setSelectedTxn(null)}>
        <DialogContent className="max-w-md">
          {selectedTxn && (
            <>
              <DialogTitle className="text-xl font-bold flex items-center gap-2 mb-4">
                <UserIcon className="w-5 h-5 text-primary" /> Edit Send Money
              </DialogTitle>

              <Card className="bg-slate-50 border-0 shadow-none mb-4">
                <CardContent className="p-4 space-y-3 text-sm">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-500">Sender:</span>
                    <span className="font-bold">{selectedTxn.senderId?.fullName} ({selectedTxn.senderId?.phone})</span>
                  </div>
                  {/* ✅ Provider show in edit modal */}
                  {getProviderName(selectedTxn) && (
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Provider:</span>
                      <span className="font-bold flex items-center gap-1.5">
                        {(() => {
                          const p = getProviderName(selectedTxn);
                          const Icon = getProviderIcon(p);
                          return (
                            <>
                              {Icon && <Icon className="w-4 h-4" />}
                              <span className={
                                p === 'bKash' ? 'text-pink-600' :
                                p === 'Nagad' ? 'text-orange-600' :
                                p === 'Rocket' ? 'text-purple-600' :
                                'text-slate-700'
                              }>{p}</span>
                            </>
                          );
                        })()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-500">Receiver:</span>
                    <span className="font-medium">{selectedTxn.metadata?.receiver || selectedTxn.metadata?.receiverPhone || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-500">Original Amount:</span>
                    <span className="font-bold text-slate-800">{formatBDT(selectedTxn.amount)}</span>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 mb-4">
                <Label className="text-amber-800 font-bold">Edit Amount (৳)</Label>
                <Input
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="text-lg font-bold border-amber-300 focus:ring-amber-500 bg-white mt-2"
                />
                {isAmountChanged && (
                  <p className="text-xs font-bold text-red-600 mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Warning: Amount is different!
                  </p>
                )}
              </div>

              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 h-11"
                onClick={handleSave}
                disabled={actionLoading || !isAmountChanged}
              >
                <Save className="w-4 h-4 mr-2" />
                {actionLoading ? 'Saving...' : `Save & Update to ৳${editAmount}`}
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 🛠️ Reject/Reverse Modal */}
      <Dialog open={!!rejectModal} onOpenChange={(o) => !o && setRejectModal(null)}>
        <DialogContent className="max-w-md">
          {rejectModal && (
            <>
              <DialogTitle className="text-xl font-bold mb-4">
                {rejectModal.status === 'COMPLETED' ? 'Reverse Transaction?' : 'Reject Transaction?'}
              </DialogTitle>

              <div className="bg-red-50 border border-red-200 p-4 rounded-xl mb-4">
                <p className="text-sm font-medium text-red-800">
                  {rejectModal.status === 'COMPLETED'
                    ? '⚠️ This will REVERSE the transaction. Taka sender er account e ferot jabe, ar receiver er account theke kete neya hobe.'
                    : 'This will reject the pending transaction.'}
                </p>
                <div className="mt-3 pt-3 border-t border-red-200 text-xs text-slate-700 space-y-1">
                  <p>Amount: <span className="font-bold">{formatBDT(rejectModal.amount)}</span></p>
                  <p>Sender: <span className="font-bold">{rejectModal.senderId?.fullName}</span></p>
                  {/* ✅ Provider show in reject modal */}
                  {getProviderName(rejectModal) && (
                    <p>Via: <span className="font-bold">{getProviderName(rejectModal)}</span></p>
                  )}
                  <p>Receiver: <span className="font-bold">{rejectModal.metadata?.receiver || rejectModal.metadata?.receiverPhone || 'N/A'}</span></p>
                </div>
              </div>

              <Label className="text-red-600 font-bold">Rejection Reason (Required)</Label>
              <Input
                placeholder="Why are you rejecting/reversing this?"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="border-red-200 focus:ring-red-500 mt-2"
              />

              <div className="flex gap-2 mt-4">
                <Button
                  variant="outline"
                  className="flex-1 h-11"
                  onClick={() => setRejectModal(null)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1 h-11"
                  onClick={confirmReject}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Processing...' : rejectModal.status === 'COMPLETED' ? 'Reverse' : 'Reject'}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}