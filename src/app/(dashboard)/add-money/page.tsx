'use client';
import { useCallback, useEffect, useState } from 'react';
import { Check, X, Eye, AlertCircle } from 'lucide-react';

import { AddMoneyRequest } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

import { formatBDT, formatDateTime } from '@/components/lib/format';
import { api, getErrMsg } from '@/components/lib/api';

const statusColor: Record<string, 'green' | 'red' | 'yellow' | 'blue'> = {
  PENDING: 'yellow',
  UNDER_REVIEW: 'blue',
  APPROVED: 'green',
  REJECTED: 'red',
};

const TABS = ['PENDING', 'APPROVED', 'REJECTED'];

export default function AddMoneyPage() {
  const [rows, setRows] = useState<AddMoneyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('PENDING');
  const [detail, setDetail] = useState<AddMoneyRequest | null>(null);

  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [approvedAmount, setApprovedAmount] = useState<string>('');

  const toast = useToast();

  // ✅ FIX: Notifications page-এর মতো same endpoint ব্যবহার
  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (status === 'PENDING') {
        // Notifications page যেভাবে pending আনছে, সেভাবেই আনছি
        const res = await api.get('/admin/transactions/pending');
        const all: any[] = res.data.data || [];
        // শুধু ADD_MONEY টাইপ ফিল্টার
        const addMoney = all.filter((t: any) => t.type === 'ADD_MONEY');
        setRows(addMoney);
      } else {
        // APPROVED / REJECTED এর জন্য /admin/add-money endpoint চেষ্টা
        // যদি ব্যাকএন্ডে এই endpoint না থাকে, fallback হিসেবে খালি দেখাবে
        try {
          const res = await api.get('/admin/add-money', { params: { status } });
          setRows(res.data.data || []);
        } catch {
          // fallback: pending endpoint থেকে ফিল্টার
          const res = await api.get('/admin/transactions/pending');
          const all: any[] = res.data.data || [];
          setRows(all.filter((t: any) => t.type === 'ADD_MONEY' && t.status === status));
        }
      }
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setLoading(false);
    }
  }, [status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = (r: AddMoneyRequest) => {
    setDetail(r);
    setApprovedAmount((r.amount / 100).toString());
    setNote('');
    setReason('');
  };

  const quickApprove = async (id: string) => {
    if (!window.confirm('Are you sure you want to approve this request for the exact amount?')) return;
    try {
      await api.post(`/admin/add-money/${id}/approve`, { note: 'Approved by Admin' });
      toast.show('Approved', 'Wallet credited successfully', 'success');
      load();
    } catch (e: any) {
      // fallback: transactions endpoint চেষ্টা
      try {
        await api.post(`/admin/transactions/${id}/approve`);
        toast.show('Approved', 'Wallet credited successfully', 'success');
        load();
      } catch {
        toast.show('Error', e.response?.data?.message || e.message, 'error');
      }
    }
  };

  const approve = async (id: string) => {
    if (!approvedAmount || Number(approvedAmount) <= 0) {
      return toast.show('Invalid', 'Please enter a valid amount to credit', 'error');
    }
    try {
      await api.post(`/admin/add-money/${id}/approve`, {
        note: note || 'Approved',
        approvedAmount: Number(approvedAmount) * 100,
      });
      toast.show('Approved', 'Wallet credited successfully', 'success');
      setDetail(null);
      load();
    } catch (e: any) {
      try {
        await api.post(`/admin/transactions/${id}/approve`);
        toast.show('Approved', 'Wallet credited successfully', 'success');
        setDetail(null);
        load();
      } catch {
        const errorMsg = e.response?.data?.message || e.message || 'Something went wrong';
        toast.show('Error', errorMsg, 'error');
      }
    }
  };

  const quickReject = async (id: string) => {
    const r = window.prompt('Enter rejection reason:');
    if (r === null) return;
    if (!r.trim()) return toast.show('Required', 'Reason required', 'error');
    try {
      await api.post(`/admin/add-money/${id}/reject`, { reason: r });
      toast.show('Rejected', 'Request rejected', 'success');
      load();
    } catch (e) {
      try {
        await api.post(`/admin/transactions/${id}/reject`);
        toast.show('Rejected', 'Request rejected', 'success');
        load();
      } catch {
        toast.show('Error', getErrMsg(e), 'error');
      }
    }
  };

  const reject = async (id: string) => {
    if (!reason.trim()) return toast.show('Reason required', 'Please enter rejection reason', 'error');
    try {
      await api.post(`/admin/add-money/${id}/reject`, { reason });
      toast.show('Rejected', 'Request has been rejected', 'success');
      setDetail(null);
      load();
    } catch (e: any) {
      try {
        await api.post(`/admin/transactions/${id}/reject`);
        toast.show('Rejected', 'Request has been rejected', 'success');
        setDetail(null);
        load();
      } catch {
        const errorMsg = e.response?.data?.message || e.message || 'Something went wrong';
        toast.show('Error', errorMsg, 'error');
      }
    }
  };

  const columns: Column<AddMoneyRequest>[] = [
    { key: 'ref', label: 'TX Ref', render: (r) => <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">{r.transactionRef || (r as any).trxId || '—'}</span> },
    { key: 'user', label: 'User Details', render: (r) => (
      <div>
        <p className="font-medium">{r.userId?.fullName || (r as any).senderId?.fullName || 'Unknown'}</p>
        <p className="text-xs text-muted-foreground">{r.userId?.phone || (r as any).senderId?.phone}</p>
      </div>
    )},
    { key: 'amount', label: 'Req. Amount', render: (r) => <span className="font-bold text-emerald-600">{formatBDT(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <Badge color={statusColor[r.status] || 'gray'}>{r.status}</Badge> },
    { key: 'date', label: 'Date', render: (r) => formatDateTime(r.createdAt) },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex items-center gap-2">
        {r.status === 'PENDING' && (
          <>
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 px-2"
              onClick={() => quickApprove(r._id)}
              title="Quick Approve (Exact Amount)"
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="h-8 px-2"
              onClick={() => quickReject(r._id)}
              title="Quick Reject"
            >
              <X className="w-4 h-4" />
            </Button>
          </>
        )}
        <Button size="sm" variant="outline" onClick={() => openDetail(r)}>
          <Eye className="w-4 h-4 mr-1" /> View / Edit
        </Button>
      </div>
    )},
  ];

  const isAmountChanged = detail && Number(approvedAmount) * 100 !== detail.amount;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {TABS.map((s) => (
          <Button key={s} size="sm" variant={status === s ? 'default' : 'outline'} onClick={() => setStatus(s)}>
            {s}
          </Button>
        ))}
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} rowKey={(r) => r._id} emptyText="No requests found." />

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-md">
          {detail && (
            <>
              <DialogTitle>Request Details</DialogTitle>
              <div className="space-y-4 text-sm mt-2">
                <div className="bg-slate-50 p-4 rounded-xl border space-y-2">
                  <div className="flex justify-between"><span className="text-slate-500">User:</span> <span className="font-bold">{detail.userId?.fullName || (detail as any).senderId?.fullName}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Phone:</span> <span className="font-medium">{detail.userId?.phone || (detail as any).senderId?.phone}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">TrxID:</span> <span className="font-mono bg-white px-2 py-0.5 rounded border">{detail.transactionRef || (detail as any).trxId}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Requested:</span> <span className="font-bold text-slate-800">{formatBDT(detail.amount)}</span></div>
                </div>

                {detail.status === 'PENDING' && (
                  <div className="space-y-4 pt-2">
                    <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                      <Label className="text-amber-800 font-bold">Actual Amount to Credit (৳)</Label>
                      <p className="text-xs text-amber-600 mb-2">Edit taka if user sent more/less.</p>
                      <Input
                        type="number"
                        value={approvedAmount}
                        onChange={(e) => setApprovedAmount(e.target.value)}
                        className="text-lg font-bold border-amber-300 focus:ring-amber-500"
                      />
                      {isAmountChanged && (
                        <p className="text-xs font-bold text-red-600 mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Warning: Amount is different from requested!
                        </p>
                      )}
                    </div>

                    <div>
                      <Label>Admin Note (User will see)</Label>
                      <Input placeholder="e.g. Wait 3 minutes..." value={note} onChange={(e) => setNote(e.target.value)} className="mt-1" />
                    </div>

                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-11" onClick={() => approve(detail._id)}>
                      <Check className="w-4 h-4 mr-2" /> Approve & Credit {approvedAmount ? `৳${approvedAmount}` : ''}
                    </Button>

                    <div className="pt-4 border-t mt-2">
                      <Label className="text-red-600">Rejection Reason</Label>
                      <Input placeholder="Why rejecting?" value={reason} onChange={(e) => setReason(e.target.value)} className="border-red-200 mt-1" />
                      <Button variant="destructive" className="w-full mt-2 h-11" onClick={() => reject(detail._id)}>
                        <X className="w-4 h-4 mr-2" /> Reject Request
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}