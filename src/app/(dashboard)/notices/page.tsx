'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Notice } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { usePinGate } from '@/hooks/usePinGate';
import { api, getErrMsg } from '@/components/lib/api';


export default function NoticesPage() {
  const [rows, setRows] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', imageUrl: '' });
  const toast = useToast();
  const { withPin } = usePinGate();

  const load = useCallback(async () => {
    try { const r = await api.get('/content/notices'); setRows(r.data.data); } catch { /* */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = () =>
    withPin(async () => {
      try {
        await api.post('/admin/notices', form);
        toast.show('Saved', '', 'success');
        setOpen(false);
        setForm({ title: '', body: '', imageUrl: '' });
        load();
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });

  const del = (id: string) => {
    if (!confirm('Delete this notice?')) return;
    return withPin(async () => {
      try { await api.delete(`/admin/notices/${id}`); load(); }
      catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });
  };

  const cols: Column<Notice>[] = [
    { key: 'title', label: 'Title' },
    { key: 'published', label: 'Published', render: (r) => <Badge color={r.published ? 'green' : 'red'}>{r.published ? 'Yes' : 'No'}</Badge> },
    { key: 'actions', label: '', render: (r) => <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(r._id)}><Trash2 className="w-4 h-4" /></Button> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" /> New Notice</Button></div>
      <DataTable columns={cols} rows={rows} rowKey={(r) => r._id} emptyText="No notices" />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>New Notice</DialogTitle>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><Label>Body</Label><textarea className="w-full rounded-lg border p-3 h-32 text-sm bg-background" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
            <div><Label>Image URL (optional)</Label><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></div>
            <Button className="w-full" onClick={save}>Publish</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}