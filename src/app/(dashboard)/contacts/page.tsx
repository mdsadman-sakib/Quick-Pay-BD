'use client';
import { useState, useEffect } from 'react';
import { Phone, Save, Plus, Trash2, Loader2, CheckCircle2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, getErrMsg } from '@/components/lib/api';
import { useToast } from '@/components/ui/toast';

const PROVIDERS = [
  { id: 'bKash', name: 'bKash', color: 'from-[#E2136E] to-[#C80230]', bg: 'bg-pink-50', text: 'text-[#E2136E]' },
  { id: 'Nagad', name: 'Nagad', color: 'from-[#EC1C24] to-[#F6921E]', bg: 'bg-orange-50', text: 'text-[#EC1C24]' },
  { id: 'Rocket', name: 'Rocket', color: 'from-[#8C3494] to-[#6B21A8]', bg: 'bg-purple-50', text: 'text-[#8C3494]' },
];

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({
    bKash: '',
    Nagad: '',
    Rocket: '',
  });
  const toast = useToast();

  // Load existing contacts
  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/content/contacts');
      const list = res.data?.data || [];
      setContacts(list);

      // Map to form
      const newForm: Record<string, string> = { bKash: '', Nagad: '', Rocket: '' };
      list.forEach((c: any) => {
        const key = c.name?.toLowerCase() || c.serviceType?.toLowerCase();
        if (key === 'bkash') newForm.bKash = c.number;
        else if (key === 'nagad') newForm.Nagad = c.number;
        else if (key === 'rocket') newForm.Rocket = c.number;
      });
      setForm(newForm);
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Save one provider
  const handleSave = async (provider: string) => {
    const number = form[provider]?.trim();
    if (!number || number.length < 11) {
      return toast.show('Invalid', 'Please enter a valid 11-digit number', 'error');
    }

    setSaving(provider);
    try {
      // Check if contact exists
      const existing = contacts.find(
        (c) => c.name?.toLowerCase() === provider.toLowerCase() ||
               c.serviceType?.toLowerCase() === provider.toLowerCase()
      );

      if (existing) {
        // Update
        await api.put(`/content/contacts/${existing._id}`, {
          name: provider,
          serviceType: provider,
          number,
        });
      } else {
        // Create
        await api.post('/content/contacts', {
          name: provider,
          serviceType: provider,
          number,
        });
      }

      toast.show('Success', `${provider} number updated successfully`, 'success');
      load();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 p-4">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-pink-400 to-rose-500" />
          <h1 className="text-xl font-black text-slate-900">Payment Numbers</h1>
        </div>
        <p className="text-[12.5px] text-slate-500 ml-3.5">
          Manage bKash, Nagad, and Rocket numbers shown to users on Add Money page.
        </p>
      </div>

      {/* Info box */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
        <Phone className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-[12px] text-amber-900 leading-relaxed">
          These numbers appear on the <b>Add Money</b> page. Users will send money to these numbers.
          Make sure they are <b>verified and active</b>.
        </p>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {PROVIDERS.map((p) => {
          const isSaving = saving === p.id;
          return (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className={`h-1.5 bg-gradient-to-r ${p.color}`} />
              <div className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${p.bg} flex items-center justify-center`}>
                    <span className={`text-xl font-black ${p.text}`}>{p.name[0]}</span>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-[11px] text-slate-500">Personal Number</p>
                  </div>
                </div>

                <Label className="text-[11px] font-bold text-slate-700 mb-1.5 block uppercase tracking-wider">
                  Phone Number
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="tel"
                      placeholder="01XXXXXXXXX"
                      value={form[p.id] || ''}
                      onChange={(e) =>
                        setForm({ ...form, [p.id]: e.target.value.replace(/\D/g, '') })
                      }
                      maxLength={11}
                      className="h-12 pl-10 text-base font-mono font-bold"
                    />
                  </div>
                  <Button
                    onClick={() => handleSave(p.id)}
                    disabled={isSaving}
                    className={`h-12 px-5 text-white font-bold bg-gradient-to-r ${p.color} hover:opacity-90`}
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  </Button>
                </div>

                {/* Show current status */}
                {contacts.find((c) => 
                  c.name?.toLowerCase() === p.id.toLowerCase() ||
                  c.serviceType?.toLowerCase() === p.id.toLowerCase()
                ) && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Currently active
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}