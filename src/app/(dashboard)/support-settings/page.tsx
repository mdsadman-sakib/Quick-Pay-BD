'use client';

import { useEffect, useState } from 'react';
import {
  Save,
  Loader2,
  CheckCircle2,
  MessageCircle,
  Phone,
  Mail,
  Send,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { api, getErrMsg } from '@/components/lib/api';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

type Form = {
  whatsapp: string;
  phone: string;
  email: string;
  telegram: string;
};

const FIELDS = [
  {
    key: 'whatsapp' as const,
    label: 'WhatsApp Number',
    placeholder: '+8801700000000',
    icon: MessageCircle,
    hint: 'International format without spaces',
    accent: {
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      label: 'text-emerald-700',
    },
  },
  {
    key: 'phone' as const,
    label: 'Phone Number',
    placeholder: '+8801700000000',
    icon: Phone,
    hint: 'Country code must be included',
    accent: {
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      label: 'text-blue-700',
    },
  },
  {
    key: 'email' as const,
    label: 'Email Address',
    placeholder: 'support@quickpaybd.com',
    icon: Mail,
    hint: 'Support email address',
    accent: {
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-600',
      label: 'text-rose-700',
    },
  },
  {
    key: 'telegram' as const,
    label: 'Telegram Username',
    placeholder: '@quickpaybd',
    icon: Send,
    hint: 'Include @ prefix',
    accent: {
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      label: 'text-sky-700',
    },
  },
];

export default function SupportSettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Form>({
    whatsapp: '',
    phone: '',
    email: '',
    telegram: '',
  });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/support/settings');
      const data = res.data.data;
      setForm({
        whatsapp: data?.whatsapp || '',
        phone: data?.phone || '',
        email: data?.email || '',
        telegram: data?.telegram || '',
      });
    } catch (e: any) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put('/admin/support/settings', form);
      const data = res.data.data;
      setForm({
        whatsapp: data?.whatsapp || '',
        phone: data?.phone || '',
        email: data?.email || '',
        telegram: data?.telegram || '',
      });
      toast.show('Saved', 'Support settings updated successfully', 'success');
    } catch (e: any) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
        <p className="text-[13px] font-medium text-slate-500">Loading settings…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight leading-tight">
            Support Settings
          </h1>
          <p className="text-[13.5px] text-slate-500 mt-1.5 leading-relaxed">
            Manage the contact information displayed on the public Support page.
          </p>
        </div>
        <Button
          onClick={fetchSettings}
          variant="outline"
          className="h-9 rounded-lg border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 text-[13px] font-medium"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 rounded-xl bg-gradient-to-r from-blue-50 via-blue-50/70 to-indigo-50 border border-blue-200/70 px-4 py-3.5">
        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-4 h-4 text-blue-600" strokeWidth={2.4} />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-blue-900 leading-tight">
            All fields are optional
          </p>
          <p className="text-[12px] text-blue-700/80 mt-0.5 leading-relaxed">
            Leave a field empty to hide that contact method from the Support page.
          </p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
        <CardContent className="p-6 sm:p-8 space-y-6">
          {FIELDS.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.key}>
                <Label
                  htmlFor={f.key}
                  className={`text-[12.5px] font-semibold ${f.accent.label} uppercase tracking-wide flex items-center gap-2 mb-2`}
                >
                  <span
                    className={`w-6 h-6 rounded-md ${f.accent.iconBg} flex items-center justify-center`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${f.accent.iconColor}`}
                      strokeWidth={2.4}
                    />
                  </span>
                  {f.label}
                </Label>
                <Input
                  id={f.key}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="h-11 bg-white border-slate-300 text-[14px] text-slate-900 placeholder:text-slate-400 rounded-lg focus-visible:ring-2 focus-visible:ring-blue-600/20 focus-visible:border-blue-600"
                />
                <p className="text-[11.5px] text-slate-500 mt-1.5 leading-relaxed font-medium">
                  {f.hint}
                </p>
              </div>
            );
          })}

          {/* Success note */}
          <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3.5">
            <CheckCircle2
              className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5"
              strokeWidth={2.4}
            />
            <p className="text-[12.5px] text-emerald-800 leading-relaxed font-medium">
              Changes will appear on the public Support page immediately after saving.
            </p>
          </div>

          {/* Save button */}
          <Button
            onClick={save}
            disabled={saving}
            className="w-full h-11 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-[14px] font-semibold tracking-wide shadow-md shadow-blue-500/20 transition-all active:scale-[0.99] disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" strokeWidth={2.4} /> Save Settings
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}