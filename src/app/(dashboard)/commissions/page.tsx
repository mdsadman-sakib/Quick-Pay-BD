'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Commission } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePinGate } from '@/hooks/usePinGate';
import { useToast } from '@/components/ui/toast';

import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api, getErrMsg } from '@/components/lib/api';

export default function CommissionsPage() {
  const [rows, setRows] = useState<Commission[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ service: 'SEND_MONEY', type: 'FIXED', value: 0, feeType: 'PER_THOUSAND', feeValue: 0 });
  const toast = useToast();
  const { withPin } = usePinGate();

  const load = useCallback(async () => {
    try {
      const r = await api.get('/admin/commissions');
      setRows(r.data.data);
    } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const save = () =>
    withPin(async () => {
      try {
        await api.put('/admin/commissions', form);
        toast.show('Saved', '', 'success');
        setOpen(false);
        load();
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
    });

  const cols: Column<Commission>[] = [
    { key: 'service', label: 'Service' },
    { key: 'type', label: 'Commission', render: (r) => <Badge color="blue">{r.type} {r.value}</Badge> },
    { key: 'fee', label: 'Fee', render: (r) => <Badge color="yellow">{r.feeType} {r.feeValue}</Badge> },
    { key: 'enabled', label: 'Active', render: (r) => <Badge color={r.enabled ? 'green' : 'red'}>{r.enabled ? 'Yes' : 'No'}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" /> Add Rule</Button></div>
      <DataTable columns={cols} rows={rows} rowKey={(r) => r._id} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Commission Rule</DialogTitle>
          <div className="space-y-3">
            <div><Label>Service</Label><Input value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} placeholder="SEND_MONEY" /></div>
            <div>
              <Label>Commission Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIXED">Fixed</SelectItem>
                  <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                  <SelectItem value="PER_THOUSAND">Per Thousand</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Commission Value</Label><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} /></div>
            <div>
              <Label>Fee Type</Label>
              <Select value={form.feeType} onValueChange={(v) => setForm({ ...form, feeType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIXED">Fee: Fixed</SelectItem>
                  <SelectItem value="PERCENTAGE">Fee: Percentage</SelectItem>
                  <SelectItem value="PER_THOUSAND">Fee: Per Thousand</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Fee Value</Label><Input type="number" value={form.feeValue} onChange={(e) => setForm({ ...form, feeValue: Number(e.target.value) })} /></div>
            <Button className="w-full" onClick={save}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}