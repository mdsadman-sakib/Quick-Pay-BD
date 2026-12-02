'use client';
import { useCallback, useEffect, useState } from 'react';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import {
  Building2, MapPin, Check, X, Edit,
  AlertCircle, Save, Trash2, RotateCcw, Landmark,
} from 'lucide-react';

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

export default function BankingPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(ALL);
  const [debugInfo, setDebugInfo] = useState<string>('');

  const [selectedTxn, setSelectedTxn] = useState<any>(null);
  const [editAmount, setEditAmount] = useState<string>('');
  const [actionLoading, setActionLoading] = useState(false);

  const [rejectModal, setRejectModal] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');

  const toast = useToast();

  // ─────────────────────────────────────────────────────────────
  // Load Data
  // ─────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setDebugInfo('');
    try {
      const params: any = { _t: Date.now() };
      if (status !== ALL) params.status = status;

      const url = '/admin/banking';
      console.log('[BankingPage] GET', url, 'params=', params);

      const res = await api.get(url, { params });
      console.log('[BankingPage] response:', res.data);

      const data = res.data?.data;
      let list: any[] = [];
      if (Array.isArray(data)) list = data;
      else if (data && Array.isArray(data.rows)) list = data.rows;
      else if (data && Array.isArray(data.items)) list = data.items;
      else if (data && Array.isArray(data.transactions)) list = data.transactions;
      else {
        console.warn('[BankingPage] Unexpected response shape:', data);
        setDebugInfo(`Unexpected response shape: ${JSON.stringify(data).slice(0, 200)}`);
      }

      setRows(list);
      if (list.length === 0) {
        setDebugInfo('API returned 0 rows. Check: (1) Is there any BANKING txn in DB? (2) Is filter correct?');
      }
    } catch (e: any) {
      console.error('[BankingPage] load error:', e);
      const status = e?.response?.status;
      const msg = e?.response?.data?.message || e?.message || 'Unknown error';
      setDebugInfo(`HTTP ${status || '?'}: ${msg}`);
      toast.show('Error', getErrMsg(e), 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  // ─────────────────────────────────────────────────────────────
  // Handlers (unchanged — kept as-is)
  // ─────────────────────────────────────────────────────────────
  const openReview = (t: any) => {
    setSelectedTxn(t);
    setEditAmount((t.amount / 100).toString());
  };

  const handleSaveEdit = async () => {
    if (!editAmount || Number(editAmount) <= 0) {
      return toast.show('Error', 'Invalid amount', 'error');
    }
    setActionLoading(true);
    try {
      await api.put(`/admin/transactions/${selectedTxn._id}`, {
        amount: Number(editAmount),
      });
      toast.show('Updated', 'Bank transfer amount updated', 'success');
      setSelectedTxn(null);
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (id: string, amount: number) => {
    if (!window.confirm(`Approve this bank transfer of ৳${amount / 100}?`)) return;
    try {
      await api.post(`/admin/transactions/${id}/approve`);
      toast.show('Approved', 'Bank transfer completed', 'success');
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    }
  };

  const handleApproveFromModal = async () => {
    if (!editAmount || Number(editAmount) <= 0) {
      return toast.show('Error', 'Invalid amount', 'error');
    }
    setActionLoading(true);
    try {
      await api.post(`/admin/transactions/${selectedTxn._id}/approve`, {
        approvedAmount: Number(editAmount) * 100,
      });
      toast.show('Approved', 'Bank transfer completed', 'success');
      setSelectedTxn(null);
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const openReject = (t: any) => {
    setRejectModal(t);
    setRejectReason('');
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      return toast.show('Required', 'Please enter rejection reason', 'error');
    }
    setActionLoading(true);
    try {
      await api.post(`/admin/transactions/${rejectModal._id}/reject`, {
        reason: rejectReason,
      });
      toast.show(
        'Success',
        rejectModal.status === 'COMPLETED'
          ? 'Bank transfer reversed'
          : 'Bank transfer rejected',
        'success'
      );
      setRejectModal(null);
      load();
    } catch (e: any) {
      toast.show('Error', e.response?.data?.message || e.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this bank transfer record?')) return;
    try {
      await api.delete(`/admin/transactions/${id}`);
      toast.show('Deleted', 'Record removed', 'success');
      load();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    }
  };

  const isAmountChanged =
    selectedTxn && Number(editAmount) * 100 !== selectedTxn.amount;

  // Extract bank fields — metadata OR description fallback
  const getBankInfo = (t: any) => {
    const meta = t?.metadata || {};
    let bankName = meta.bankName || '';
    let accountNumber = meta.accountNumber || '';
    let customerName = meta.customerName || meta.accountName || '';
    let branchName = meta.branchName || '';
    let district = meta.district || '';

    if (!bankName && typeof t?.description === 'string') {
      // description format: "Bank transfer to BANK • ACCOUNT"
      const m = t.description.match(/Bank transfer to (.+?)\s*•\s*(\S+)/);
      if (m) { bankName = m[1]; accountNumber = m[2]; }
    }
    return { bankName, accountNumber, customerName, branchName, district };
  };

  // ─────────────────────────────────────────────────────────────
  // Table Columns
  // ─────────────────────────────────────────────────────────────
  const columns: Column<any>[] = [
    {
      key: 'user',
      label: 'User Details',
      render: (t) => {
        const user = t.senderId;
        if (!user || typeof user !== 'object') {
          return <span className="text-muted-foreground text-xs">N/A (senderId not populated)</span>;
        }
        return (
          <div>
            <p className="font-semibold text-slate-800">{user.fullName || '—'}</p>
            {user.userId && <p className="text-[10px] text-muted-foreground font-mono">ID: {user.userId}</p>}
            {user.phone && <p className="text-[10px] text-slate-500">{user.phone}</p>}
            {user.location?.lat && (
              <div className="flex items-center gap-1 text-[10px] text-red-500 mt-1 font-medium">
                <MapPin className="w-3 h-3" />
                {user.location.lat.toFixed(2)}, {user.location.lng?.toFixed?.(2)}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'senderBalance',
      label: 'Balance',
      render: (t) => (
        <span className="font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded text-xs">
          {formatBDT(t.senderBalance || 0)}
        </span>
      ),
    },
    {
      key: 'bank',
      label: 'Bank Details',
      render: (t) => {
        const b = getBankInfo(t);
        return (
          <div className="space-y-0.5">
            <p className="font-bold text-slate-800 flex items-center gap-1">
              <Landmark className="w-3.5 h-3.5 text-indigo-600" />
              {b.bankName || 'N/A'}
            </p>
            <p className="text-[10px] text-slate-500 font-mono">Acc: {b.accountNumber || '—'}</p>
            {b.customerName && <p className="text-[10px] text-slate-500">Name: {b.customerName}</p>}
            {b.branchName && <p className="text-[10px] text-slate-500">Branch: {b.branchName}{b.district && `, ${b.district}`}</p>}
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
      key: 'status',
      label: 'Status',
      render: (t) => (
        <Badge color={colorMap[t.status] || 'gray'}>{t.status}</Badge>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (t) => (
        <span className="text-xs text-slate-500">{formatDateTime(t.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="flex items-center gap-1 flex-wrap">
          {t.status === 'PENDING' && (
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 px-2"
              onClick={() => handleApprove(t._id, t.amount)} title="Approve">
              <Check className="w-4 h-4" />
            </Button>
          )}
          {(t.status === 'PENDING' || t.status === 'COMPLETED') && (
            <Button size="sm" variant="destructive" className="h-8 px-2" onClick={() => openReject(t)}
              title={t.status === 'COMPLETED' ? 'Reverse' : 'Reject'}>
              {t.status === 'COMPLETED' ? <RotateCcw className="w-4 h-4" /> : <X className="w-4 h-4" />}
            </Button>
          )}
          <Button size="sm" variant="outline" className="h-8 px-2 text-brand-primary"
            onClick={() => openReview(t)} title="Edit / View">
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
            onClick={() => handleDelete(t._id)} title="Delete">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            Bank Transfers
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            All bank transfer requests from users.
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All statuses</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
              <SelectItem value="REVERSED">Reversed</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
            </SelectContent>
          </Select>
          <Badge color="blue">{rows.length} Total</Badge>
        </div>
      </div>

      {/* 🔎 Debug banner — remove after fixing */}
      {debugInfo && (
        <div className="text-xs bg-amber-50 border border-amber-200 text-amber-800 p-2 rounded">
          <strong>Debug:</strong> {debugInfo}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        rowKey={(r) => r._id}
        emptyText="No bank transfers found."
      />

      {/* Edit & Review Modal — kept as before but with fallback fields */}
      <Dialog open={!!selectedTxn} onOpenChange={(o) => !o && setSelectedTxn(null)}>
        <DialogContent className="max-w-md">
          {selectedTxn && (() => {
            const b = getBankInfo(selectedTxn);
            return (
              <>
                <DialogTitle className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Landmark className="w-5 h-5 text-indigo-600" />
                  {selectedTxn.status === 'PENDING' ? 'Edit & Review Bank Transfer' : 'Bank Transfer Details'}
                </DialogTitle>

                <Card className="bg-slate-50 border-0 shadow-none mb-4">
                  <CardContent className="p-4 space-y-2 text-sm">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">User:</span>
                      <span className="font-bold">
                        {selectedTxn.senderId?.fullName || '—'} ({selectedTxn.senderId?.phone || '—'})
                      </span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Balance:</span>
                      <span className="font-bold text-slate-800">{formatBDT(selectedTxn.senderBalance || 0)}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Bank:</span>
                      <span className="font-bold text-indigo-700">{b.bankName || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Account No:</span>
                      <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border">{b.accountNumber || '—'}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Holder:</span>
                      <span className="font-medium">{b.customerName || '—'}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Branch:</span>
                      <span className="font-medium text-xs">{b.branchName || '—'}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">District:</span>
                      <span className="font-medium">{b.district || '—'}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">TX ID:</span>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border">{selectedTxn.transactionId}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-slate-500">Amount:</span>
                      <span className="font-bold text-slate-800">{formatBDT(selectedTxn.amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status:</span>
                      <Badge color={colorMap[selectedTxn.status] || 'gray'}>{selectedTxn.status}</Badge>
                    </div>
                  </CardContent>
                </Card>

                {selectedTxn.status === 'PENDING' && (
                  <div className="space-y-4 pt-2 border-t">
                    <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                      <Label className="text-amber-800 font-bold">Edit Amount (৳)</Label>
                      <p className="text-xs text-amber-600 mb-2">Amount edit korte paren if needed.</p>
                      <Input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)}
                        className="text-lg font-bold border-amber-300 focus:ring-amber-500 bg-white" />
                      {isAmountChanged && (
                        <p className="text-xs font-bold text-red-600 mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Warning: Amount is different!
                        </p>
                      )}
                    </div>

                    {isAmountChanged && (
                      <Button className="w-full bg-blue-600 hover:bg-blue-700 h-11"
                        onClick={handleSaveEdit} disabled={actionLoading}>
                        <Save className="w-4 h-4 mr-2" /> Save Changes (Update Only)
                      </Button>
                    )}

                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-11"
                      onClick={handleApproveFromModal} disabled={actionLoading}>
                      <Check className="w-4 h-4 mr-2" /> Approve & Process ৳{editAmount}
                    </Button>

                    <Button variant="destructive" className="w-full h-11"
                      onClick={() => { setSelectedTxn(null); openReject(selectedTxn); }}>
                      <X className="w-4 h-4 mr-2" /> Reject Transfer
                    </Button>
                  </div>
                )}
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Reject/Reverse Modal */}
      <Dialog open={!!rejectModal} onOpenChange={(o) => !o && setRejectModal(null)}>
        <DialogContent className="max-w-md">
          {rejectModal && (
            <>
              <DialogTitle className="text-xl font-bold mb-4">
                {rejectModal.status === 'COMPLETED' ? 'Reverse Bank Transfer?' : 'Reject Bank Transfer?'}
              </DialogTitle>

              <div className="bg-red-50 border border-red-200 p-4 rounded-xl mb-4">
                <p className="text-sm font-medium text-red-800">
                  {rejectModal.status === 'COMPLETED'
                    ? '⚠️ This will REVERSE the transfer. Taka sender er account e ferot jabe.'
                    : 'This will reject the pending bank transfer.'}
                </p>
                <div className="mt-3 pt-3 border-t border-red-200 text-xs text-slate-700 space-y-1">
                  <p>Amount: <span className="font-bold">{formatBDT(rejectModal.amount)}</span></p>
                  <p>Bank: <span className="font-bold">{getBankInfo(rejectModal).bankName || 'N/A'}</span></p>
                  <p>Account: <span className="font-mono">{getBankInfo(rejectModal).accountNumber || 'N/A'}</span></p>
                </div>
              </div>

              <Label className="text-red-600 font-bold">Reason (Required)</Label>
              <Input placeholder="Why rejecting/reversing?" value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="border-red-200 focus:ring-red-500 mt-2" />

              <div className="flex gap-2 mt-4">
                <Button variant="outline" className="flex-1 h-11"
                  onClick={() => setRejectModal(null)} disabled={actionLoading}>Cancel</Button>
                <Button variant="destructive" className="flex-1 h-11"
                  onClick={confirmReject} disabled={actionLoading}>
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