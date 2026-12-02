'use client';
import { useState, useEffect } from 'react';
import {
  Plus, Edit, Trash2, Package, Loader2, Smartphone,
  Check, X, Phone, Receipt, User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

// ✅ Backend enum
const OPERATORS = [
  { id: 'GRAMEENPHONE', name: 'GP', color: 'bg-blue-500' },
  { id: 'ROBI', name: 'Robi', color: 'bg-red-500' },
  { id: 'AIRTEL', name: 'Airtel', color: 'bg-red-600' },
  { id: 'BANGLALINK', name: 'Banglalink', color: 'bg-orange-500' },
  { id: 'TELETALK', name: 'Teletalk', color: 'bg-green-500' },
  { id: 'SKITTO', name: 'Skitto', color: 'bg-purple-500' },
];

const OP_DISPLAY: Record<string, { name: string; color: string }> = {
  GRAMEENPHONE: { name: 'GP', color: 'bg-blue-500' },
  GP: { name: 'GP', color: 'bg-blue-500' },
  ROBI: { name: 'Robi', color: 'bg-red-500' },
  AIRTEL: { name: 'Airtel', color: 'bg-red-600' },
  BANGLALINK: { name: 'Banglalink', color: 'bg-orange-500' },
  BL: { name: 'Banglalink', color: 'bg-orange-500' },
  TELETALK: { name: 'Teletalk', color: 'bg-green-500' },
  SKITTO: { name: 'Skitto', color: 'bg-purple-500' },
};

export default function RechargePackagesPage() {
  const [activeTab, setActiveTab] = useState<'packages' | 'transactions'>('packages');

  // ── Packages state ──
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    operator: 'GRAMEENPHONE',
    name: '',
    amount: '',
    validity: '30 days',
    type: 'PREPAID',
    description: '',
    enabled: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  // ── Transactions state ──
  const [txns, setTxns] = useState<any[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [txStatusFilter, setTxStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED' | 'REJECTED'>('ALL');

  const toast = useToast();

  // ── Load packages ──
  const loadPackages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/recharge-packages', {
        params: filter !== 'all' ? { operator: filter } : {},
      });
      const data = res.data?.data || [];
      setPackages(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── Load transactions ──
  const loadTransactions = async () => {
    setTxLoading(true);
    try {
      const res = await api.get('/admin/transactions', { params: { type: 'RECHARGE' } });
      const data = res.data?.data;
      const rows = Array.isArray(data) ? data : (data?.rows || []);
      setTxns(rows);
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
      setTxns([]);
    } finally {
      setTxLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'packages') loadPackages();
    else loadTransactions();
  }, [filter, activeTab]);

  // ── Package handlers ──
  const openCreate = () => {
    setEditing(null);
    setForm({
      operator: 'GRAMEENPHONE', name: '', amount: '',
      validity: '30 days', type: 'PREPAID', description: '', enabled: true,
    });
    setModalOpen(true);
  };

  const openEdit = (p: any) => {
    setEditing(p);
    setForm({
      operator: p.operator || 'GRAMEENPHONE',
      name: p.name || '',
      amount: p.amount !== undefined ? String(p.amount) : '',
      validity: p.validity || '30 days',
      type: p.type || 'PREPAID',
      description: p.description || '',
      enabled: p.enabled !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name?.trim()) return toast.show('Required', 'Package name is required', 'error');
    if (!form.validity?.trim()) return toast.show('Required', 'Validity is required', 'error');
    if (!form.amount) return toast.show('Required', 'Amount is required', 'error');

    const numAmount = Number(form.amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return toast.show('Invalid', 'Amount must be greater than 0', 'error');
    }

    setSaving(true);
    try {
      const payload = {
        operator: form.operator,
        name: form.name.trim(),
        amount: numAmount,
        validity: form.validity.trim(),
        type: form.type,
        description: form.description.trim(),
        enabled: form.enabled,
      };

      if (editing) {
        await api.put(`/admin/recharge-packages/${editing._id}`, payload);
        toast.show('Updated', 'Package updated', 'success');
      } else {
        await api.post('/admin/recharge-packages', payload);
        toast.show('Created', 'Package created', 'success');
      }
      setModalOpen(false);
      loadPackages();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/recharge-packages/${deleteTarget._id}`);
      toast.show('Deleted', 'Package removed', 'success');
      setDeleteTarget(null);
      loadPackages();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    }
  };

  const filteredTxns = txns.filter(t => txStatusFilter === 'ALL' || t.status === txStatusFilter);
  const pendingCount = txns.filter(t => t.status === 'PENDING').length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Recharge Management</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage packages and track recharge orders
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('packages')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'packages' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Package className="w-4 h-4" /> Packages
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all relative ${
              activeTab === 'transactions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Receipt className="w-4 h-4" /> Orders
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] font-black flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ═══════════ PACKAGES TAB ═══════════ */}
      {activeTab === 'packages' && (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">Recharge Packages</h3>
            <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700 h-9">
              <Plus className="w-4 h-4 mr-1.5" /> Add Package
            </Button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                filter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}>
              All
            </button>
            {OPERATORS.map((op) => (
              <button key={op.id} onClick={() => setFilter(op.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 ${
                  filter === op.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${op.color}`} />
                {op.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-bold">No packages yet</p>
              <p className="text-sm text-slate-400 mt-1">Click "Add Package" to create one</p>
            </div>
          ) : (
            <div className="grid gap-2.5">
              {packages.map((p) => {
                const opInfo = OP_DISPLAY[p.operator?.toUpperCase?.() || ''] || { name: p.operator, color: 'bg-slate-500' };
                return (
                  <div key={p._id} className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={`w-10 h-10 rounded-lg ${opInfo.color} flex items-center justify-center flex-shrink-0`}>
                          <Smartphone className="w-5 h-5 text-white" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate text-sm">{p.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {p.validity} · <span className="font-bold text-emerald-600">৳{p.amount}</span>
                            {p.type !== 'BOTH' && ` · ${p.type}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <Badge color={p.enabled ? 'green' : 'gray'}>
                          {p.enabled ? 'Active' : 'Off'}
                        </Badge>
                        <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => openEdit(p)}>
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 w-7 p-0 text-red-600" onClick={() => setDeleteTarget(p)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ═══════════ TRANSACTIONS TAB ═══════════ */}
      {activeTab === 'transactions' && (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">
              Recharge Orders
              <span className="ml-2 text-[11px] font-medium text-slate-500">({filteredTxns.length})</span>
            </h3>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { id: 'ALL', label: 'All', color: 'bg-slate-900' },
              { id: 'PENDING', label: 'Pending', color: 'bg-amber-500' },
              { id: 'COMPLETED', label: 'Completed', color: 'bg-emerald-500' },
              { id: 'REJECTED', label: 'Rejected', color: 'bg-rose-500' },
            ].map((f) => (
              <button key={f.id}
                onClick={() => setTxStatusFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 ${
                  txStatusFilter === f.id ? `${f.color} text-white` : 'bg-slate-100 text-slate-700'
                }`}>
                {f.id !== 'ALL' && <span className={`w-1.5 h-1.5 rounded-full ${txStatusFilter === f.id ? 'bg-white' : f.color}`} />}
                {f.label}
              </button>
            ))}
          </div>

          {txLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
          ) : filteredTxns.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-bold">No recharge orders</p>
              <p className="text-sm text-slate-400 mt-1">
                {txStatusFilter !== 'ALL' ? `No ${txStatusFilter.toLowerCase()} orders` : 'Orders will appear here'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTxns.map((t: any) => {
                const operatorRaw = String(t.metadata?.operator || '').toUpperCase();
                const opInfo = OP_DISPLAY[operatorRaw] || { name: operatorRaw || 'N/A', color: 'bg-slate-500' };
                const userId = t.senderId?.userId || t.senderId?._id?.toString()?.slice(-8) || 'N/A';
                return (
                  <div key={t._id} className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg ${opInfo.color} flex items-center justify-center flex-shrink-0`}>
                        <Smartphone className="w-5 h-5 text-white" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            {/* User name + ID + status */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <User className="w-3 h-3 text-blue-600" strokeWidth={2.4} />
                              <p className="font-bold text-slate-900 text-sm truncate">
                                {t.senderId?.fullName || 'User'}
                              </p>
                              <span className="font-mono text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                ID: {userId}
                              </span>
                              <Badge
                                color={
                                  t.status === 'COMPLETED' ? 'green'
                                  : t.status === 'PENDING' ? 'yellow'
                                  : t.status === 'REJECTED' ? 'red'
                                  : 'gray'
                                }
                              >
                                {t.status}
                              </Badge>
                            </div>

                            {/* Mobile + operator */}
                            <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-600">
                              <Phone className="w-3 h-3 text-emerald-600" strokeWidth={2.4} />
                              <span className="font-mono font-bold text-slate-800">
                                {t.metadata?.mobile || 'N/A'}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="font-bold text-slate-700 uppercase text-[10px]">
                                {opInfo.name}
                              </span>
                            </div>

                            {/* Package name */}
                            {t.metadata?.packageName && (
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                📦 {t.metadata.packageName}
                              </p>
                            )}

                            {/* Date */}
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {formatDateTime(t.createdAt)}
                            </p>
                          </div>

                          {/* Amount + actions */}
                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            <p className="text-base font-black text-emerald-600">
                              {formatBDT(t.amount)}
                            </p>

                            {t.status === 'PENDING' && (
                              <div className="flex items-center gap-1">
                                <Button
                                  size="sm"
                                  className="h-7 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold"
                                  onClick={async () => {
                                    if (!window.confirm(`Approve recharge of ৳${t.amount / 100}?`)) return;
                                    try {
                                      await api.post(`/admin/transactions/${t._id}/approve`);
                                      toast.show('Approved', 'Recharge approved', 'success');
                                      loadTransactions();
                                    } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
                                  }}
                                >
                                  <Check className="w-3 h-3 mr-0.5" strokeWidth={3} />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="h-7 px-2 text-[10px] font-bold"
                                  onClick={async () => {
                                    if (!window.confirm('Reject this recharge?')) return;
                                    try {
                                      await api.post(`/admin/transactions/${t._id}/reject`);
                                      toast.show('Rejected', 'Recharge rejected', 'success');
                                      loadTransactions();
                                    } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
                                  }}
                                >
                                  <X className="w-3 h-3 mr-0.5" strokeWidth={3} />
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ═══════════ CREATE/EDIT PACKAGE MODAL ═══════════ */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>{editing ? 'Edit Package' : 'Create Package'}</DialogTitle>
          <div className="space-y-3 mt-4">
            <div>
              <Label>Operator *</Label>
              <select value={form.operator} onChange={(e) => setForm({ ...form, operator: e.target.value })}
                className="w-full h-10 mt-1 rounded-lg border border-slate-300 px-3 text-sm">
                {OPERATORS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <Label>Package Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. 1GB Internet, 30 Days" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Amount (৳) *</Label>
                <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="50" className="mt-1" />
              </div>
              <div>
                <Label>Validity *</Label>
                <Input value={form.validity} onChange={(e) => setForm({ ...form, validity: e.target.value })}
                  placeholder="30 days" className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Type</Label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full h-10 mt-1 rounded-lg border border-slate-300 px-3 text-sm">
                <option value="PREPAID">Prepaid</option>
                <option value="POSTPAID">Postpaid</option>
                <option value="BOTH">Both</option>
              </select>
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. 1GB + 100 mins" className="mt-1" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                id="enabled" className="w-4 h-4" />
              <Label htmlFor="enabled" className="cursor-pointer">Enabled</Label>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)} className="flex-1" disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex-1 bg-emerald-600 hover:bg-emerald-700" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* DELETE MODAL */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Delete Package?</DialogTitle>
          <p className="text-sm text-slate-600 mt-2">
            Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} className="flex-1">Cancel</Button>
            <Button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700">
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}