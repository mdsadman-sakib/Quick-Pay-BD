'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { usePinGate } from '@/hooks/usePinGate';
import { useToast } from '@/components/ui/toast';
import { Skeleton } from '@/components/ui/skeleton';
import { api, getErrMsg } from '@/components/lib/api';


const FIELDS = [
  ['addMoneyMin','Min Add Money'],['addMoneyMax','Max Add Money'],
  ['sendMoneyMin','Min Send Money'],['sendMoneyMax','Max Send Money'],
  ['rechargeMin','Min Recharge'],['rechargeMax','Max Recharge'],
  ['dailyLimit','Daily Limit'],['monthlyLimit','Monthly Limit'],
  ['dailyCount','Max Daily Count'],['monthlyCount','Max Monthly Count'],
] as const;

export default function LimitsPage() {
  const [global, setGlobal] = useState<Record<string, number> | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const { withPin } = usePinGate();

  useEffect(() => {
    api.get('/admin/limits').then((r) => setGlobal(r.data.data.find((x: any) => x.scope === 'GLOBAL')?.limits || {}))
      .catch((e) => toast.show('Error', getErrMsg(e), 'error'));
  }, []);

  const save = () =>
    withPin(async () => {
      setSaving(true);
      try {
        await api.put('/admin/limits', { scope: 'GLOBAL', limits: global });
        toast.show('Saved', 'Limits updated', 'success');
      } catch (e) { toast.show('Error', getErrMsg(e), 'error'); }
      finally { setSaving(false); }
    });

  if (!global) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <Card>
      <CardContent className="p-6">
        <CardTitle className="mb-2">Global Transaction Limits</CardTitle>
        <p className="text-xs text-muted-foreground mb-6">Amounts in poisha (100 = ৳1).</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map(([key, label]) => (
            <div key={key}>
              <Label htmlFor={key}>{label}</Label>
              <Input id={key} type="number" value={global[key] ?? 0} onChange={(e) => setGlobal({ ...global, [key]: Number(e.target.value) })} />
            </div>
          ))}
        </div>
        <Button onClick={save} disabled={saving} className="mt-6">{saving ? 'Saving…' : 'Save Limits'}</Button>
      </CardContent>
    </Card>
  );
}