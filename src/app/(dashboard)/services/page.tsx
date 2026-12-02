'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Loader2, Edit } from 'lucide-react';
import { Service } from '@/types';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { usePinGate } from '@/hooks/usePinGate';
import { api, getErrMsg } from '@/components/lib/api';


export default function ServicesPage() {
  const [rows, setRows] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [newKey, setNewKey] = useState('');
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const toast = useToast();
  const { withPin } = usePinGate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/services');
      setRows(res.data.data);
    } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const toggle = (key: string, enabled: boolean) =>
    withPin(async () => {
      try {
        await api.put(`/admin/services/${key}/toggle`, { enabled });
        setRows((r) => r.map((s) => (s.key === key ? { ...s, enabled } : s)));
        toast.show('Updated', `Service ${enabled ? 'ON' : 'OFF'}`, 'success');
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    withPin(async () => {
      try {
        await api.delete(`/admin/services/${id}`);
        setRows((r) => r.filter((s) => s._id !== id));
        toast.show('Deleted', 'Service removed', 'success');
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });
  };

  const openCreate = () => {
    setEditId(null); setNewKey(''); setNewName(''); setIsOpen(true);
  };

  const openEdit = (s: Service) => {
    setEditId(s._id); setNewKey(s.key); setNewName(s.name); setIsOpen(true);
  };

  const handleSave = () => {
    if (!newKey.trim() || !newName.trim()) return toast.show('Required', 'Enter key and name', 'error');
    withPin(async () => {
      setSaving(true);
      try {
        if (editId) {
          await api.put(`/admin/services/${editId}`, { key: newKey, name: newName });
          toast.show('Updated', 'Service updated', 'success');
        } else {
          await api.post('/admin/services', { key: newKey, name: newName });
          toast.show('Created', 'Service added', 'success');
        }
        setIsOpen(false);
        load();
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
      finally { setSaving(false); }
    });
  };

  if (loading) return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Manage Services</h2>
        </div>
        <Button onClick={openCreate} className="bg-primary"><Plus className="w-4 h-4 mr-2" /> Add Service</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map((s) => (
          <Card key={s._id}>
            <CardContent className="p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold truncate">{s.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-muted-foreground font-mono">{s.key}</p>
                  <Badge color={s.enabled ? 'green' : 'red'}>{s.enabled ? 'ON' : 'OFF'}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Switch checked={s.enabled} onCheckedChange={(v) => toggle(s.key, v)} />
                <Button size="icon" variant="ghost" onClick={() => openEdit(s)}><Edit className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="text-red-500" onClick={() => handleDelete(s._id, s.name)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogTitle>{editId ? 'Edit Service' : 'Create New Service'}</DialogTitle>
          <div className="space-y-4 mt-4">
            <div><Label>Service Name</Label><Input placeholder="e.g. Mobile Top Up" value={newName} onChange={(e) => setNewName(e.target.value)} /></div>
            <div><Label>Service Key</Label><Input placeholder="e.g. MOBILE_TOPUP" value={newKey} onChange={(e) => setNewKey(e.target.value.toUpperCase().replace(/\s/g, '_'))} /></div>
            <Button className="w-full h-11" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}