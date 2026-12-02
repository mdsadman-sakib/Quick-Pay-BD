'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Edit } from 'lucide-react';
import { Banner } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePinGate } from '@/hooks/usePinGate';
import { useToast } from '@/components/ui/toast';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { api, getErrMsg } from '@/components/lib/api';

export default function BannersPage() {
  const [rows, setRows] = useState<Banner[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', imageUrl: '', linkUrl: '', order: 0, popup: false });
  const toast = useToast();
  const { withPin } = usePinGate();

  const load = useCallback(async () => {
    try { const r = await api.get('/content/banners'); setRows(r.data.data); } catch { /* */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditId(null);
    setForm({ title: '', imageUrl: '', linkUrl: '', order: 0, popup: false });
    setOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditId(b._id);
    setForm({ title: b.title, imageUrl: b.imageUrl, linkUrl: b.linkUrl || '', order: b.order || 0, popup: b.popup || false });
    setOpen(true);
  };

  const save = () => {
    if (!form.title || !form.imageUrl) return toast.show('Required', 'Title & Image URL required', 'error');
    
    withPin(async () => {
      try {
        if (editId) {
          await api.put(`/admin/banners/${editId}`, form);
          toast.show('Updated', 'Banner updated', 'success');
        } else {
          await api.post('/admin/banners', form);
          toast.show('Created', 'Banner created', 'success');
        }
        setOpen(false);
        load();
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });
  };

  const del = (id: string) => {
    if (!confirm('Delete this banner?')) return;
    return withPin(async () => {
      try { await api.delete(`/admin/banners/${id}`); load(); }
      catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });
  };

  const cols: Column<Banner>[] = [
    { key: 'title', label: 'Title' },
    { key: 'order', label: 'Order' },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex gap-2">
        <Button size="icon" variant="ghost" onClick={() => openEdit(r)}><Edit className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(r._id)}><Trash2 className="w-4 h-4" /></Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> New Banner</Button></div>
      <DataTable columns={cols} rows={rows} rowKey={(r) => r._id} emptyText="No banners" />
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>{editId ? 'Edit Banner' : 'New Banner'}</DialogTitle>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><Label>Image URL</Label><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></div>
            <div><Label>Link URL</Label><Input value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} /></div>
            <div><Label>Order</Label><Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></div>
            <Button className="w-full" onClick={save}>{editId ? 'Update' : 'Save'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}