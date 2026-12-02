'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Save, Trash2, Loader2, RefreshCw,
  Settings2, Type, ToggleLeft, ToggleRight,
  LayoutList, AlertCircle, CalendarDays,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { api, getErrMsg } from '@/components/lib/api';

/* ═══════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════ */
interface Rate {
  _id?: string;
  currency: string;
  country: string;
  flag: string;
  buy: number;
  sell: number;
  enabled: boolean;
  order: number;
}

interface Notice {
  _id?: string;
  key: string;
  label: string;
  group: string;
  text: string;
  enabled: boolean;
  order: number;
}

/* ═══════════════════════════════════════════════
   Maps
   ═══════════════════════════════════════════════ */
const FLAG_MAP: Record<string, string> = {
  MYR: '🇲🇾', SAR: '🇸🇦', AED: '🇦🇪', QAR: '🇶🇦', OMR: '🇴🇲', KWD: '🇰🇼',
  MVR: '🇲🇻', USD: '🇺🇸', GBP: '🇬🇧', EUR: '🇪🇺', SGD: '🇸🇬', INR: '🇮🇳',
  JPY: '🇯🇵', CNY: '🇨🇳', KRW: '🇰🇷', BDT: '🇧🇩', PKR: '🇵🇰', LKR: '🇱🇰',
  NPR: '🇳🇵', THB: '🇹🇭', IDR: '🇮🇩', PHP: '🇵🇭', VND: '🇻🇳', EGP: '🇪🇬',
  TRY: '🇹🇷', AUD: '🇦🇺', CAD: '🇨🇦', CHF: '🇨🇭', NZD: '🇳🇿', HKD: '🇭🇰',
  LYD: '🇱🇾', BHD: '🇧🇭', JOD: '🇯🇴',
};

const COUNTRY_MAP: Record<string, string> = {
  MYR: 'Malaysia', SAR: 'Saudi Arabia', AED: 'UAE', QAR: 'Qatar', OMR: 'Oman',
  KWD: 'Kuwait', MVR: 'Maldives', USD: 'USA', GBP: 'UK', EUR: 'EU',
  SGD: 'Singapore', INR: 'India', JPY: 'Japan', CNY: 'China', KRW: 'South Korea',
  BDT: 'Bangladesh', PKR: 'Pakistan', LKR: 'Sri Lanka', NPR: 'Nepal', THB: 'Thailand',
  IDR: 'Indonesia', PHP: 'Philippines', VND: 'Vietnam', EGP: 'Egypt', TRY: 'Turkey',
  AUD: 'Australia', CAD: 'Canada', CHF: 'Switzerland', NZD: 'New Zealand', HKD: 'Hong Kong',
  LYD: 'Libya', BHD: 'Bahrain', JOD: 'Jordan',
};

const GROUP_LABELS: Record<string, string> = {
  header: '📋 হেডার (Header)',
  body: '💬 বডি টেক্সট (Body)',
  rate: '💰 রেট সেকশন (Rate)',
  commission: '🎁 কমিশন প্যাকেজ (Commission)',
  recharge: '📱 রিচার্জ সার্ভিস (Recharge)',
};

/* ═══════════════════════════════════════════════
   Bangla date helpers
   ═══════════════════════════════════════════════ */
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBn(n: number | string): string {
  return String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function formatBnDate(d: Date): string {
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const year = d.getFullYear() % 100;
  return `${toBn(day)}/${toBn(month)}/${toBn(year)}`;
}

function suggestDateRange(): string {
  const from = new Date();
  const to = new Date();
  to.setDate(to.getDate() + 30);
  return `${formatBnDate(from)} থেকে ${formatBnDate(to)} পর্যন্ত মেয়াদ`;
}

export default function ExchangeRatesAdminPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'rates' | 'notices'>('rates');

  const [rates, setRates] = useState<Rate[]>([]);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesSaving, setRatesSaving] = useState(false);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [noticesSaving, setNoticesSaving] = useState(false);

  const [dateRangeText, setDateRangeText] = useState('');

  /* ── Load ── */
  const loadRates = async () => {
    setRatesLoading(true);
    try {
      const res = await api.get('/exchange-rates/admin');
      const data = res.data?.data ?? [];
      setRates(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setRatesLoading(false);
    }
  };

  const loadNotices = async () => {
    setNoticesLoading(true);
    try {
      const res = await api.get('/exchange-rates/admin/notices');
      const data = res.data?.data ?? [];
      const list: Notice[] = Array.isArray(data) ? data : [];
      setNotices(list);
      const dr = list.find((n) => n.key === 'date_range');
      setDateRangeText(dr?.text ?? '');
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setNoticesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'rates') loadRates();
    else loadNotices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  /* ── Rates handlers ── */
  const updateRateRow = (idx: number, patch: Partial<Rate>) => {
    setRates((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const addRateRow = () => {
    setRates((prev) => [
      ...prev,
      { currency: '', country: '', flag: '🌍', buy: 0, sell: 0, enabled: true, order: prev.length + 1 },
    ]);
  };

  const removeRateRow = async (idx: number) => {
    const row = rates[idx];
    if (row._id) {
      if (!confirm(`Delete ${row.currency || 'this currency'}?`)) return;
      try {
        await api.delete(`/exchange-rates/admin/${row._id}`);
        toast.show('Deleted', `${row.currency} removed`, 'success');
      } catch (e) {
        toast.show('Error', getErrMsg(e), 'error');
        return;
      }
    }
    setRates((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveAllRates = async () => {
    setRatesSaving(true);
    try {
      const cleaned = rates
        .filter((r) => r.currency && r.currency.trim().length >= 2)
        .map((r, i) => {
          const cur = r.currency.toUpperCase().trim();
          return {
            currency: cur,
            country: r.country || COUNTRY_MAP[cur] || '',
            flag: r.flag || FLAG_MAP[cur] || '🌍',
            buy: Number(r.buy) || 0,
            sell: Number(r.sell) || 0,
            enabled: r.enabled !== false,
            order: r.order ?? i + 1,
          };
        });

      if (cleaned.length === 0) {
        toast.show('Warning', 'No valid currencies to save', 'error');
        return;
      }

      await api.put('/exchange-rates/admin/bulk', { rates: cleaned });
      toast.show('Saved', `${cleaned.length} rates updated`, 'success');
      loadRates();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setRatesSaving(false);
    }
  };

  /* ── Notices handlers ── */
  const updateNoticeRow = (idx: number, patch: Partial<Notice>) => {
    setNotices((prev) => prev.map((n, i) => (i === idx ? { ...n, ...patch } : n)));
  };

  const saveAllNotices = async () => {
    setNoticesSaving(true);
    try {
      const merged = notices.map((n) =>
        n.key === 'date_range' ? { ...n, text: dateRangeText } : n,
      );

      const cleaned = merged
        .filter((n) => n.key && n.key.trim())
        .map((n) => ({
          key: n.key,
          text: n.text ?? '',
          enabled: n.enabled ?? true,
        }));

      if (cleaned.length === 0) {
        toast.show('Warning', 'No notices to save', 'error');
        return;
      }

      await api.put('/exchange-rates/admin/notices/bulk', { notices: cleaned });
      toast.show('Saved', 'All text updated successfully', 'success');
      loadNotices();
    } catch (e) {
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setNoticesSaving(false);
    }
  };

  /* ── Group notices ── */
  const groupOrder = ['header', 'body', 'rate', 'commission', 'recharge'];

  const noticesWithoutDateRange = useMemo(
    () => notices.filter((n) => n.key !== 'date_range'),
    [notices],
  );

  const groupedNotices = useMemo(() => {
    return noticesWithoutDateRange.reduce((acc, n) => {
      if (!acc[n.group]) acc[n.group] = [];
      acc[n.group].push(n);
      return acc;
    }, {} as Record<string, Notice[]>);
  }, [noticesWithoutDateRange]);

  const sortedGroupKeys = Object.keys(groupedNotices).sort(
    (a, b) => groupOrder.indexOf(a) - groupOrder.indexOf(b),
  );

  const dateRangeEnabled =
    notices.find((n) => n.key === 'date_range')?.enabled ?? true;

  const toggleDateRangeEnabled = () => {
    setNotices((prev) =>
      prev.map((n) =>
        n.key === 'date_range' ? { ...n, enabled: !n.enabled } : n,
      ),
    );
  };

  return (
    <div className="p-3 sm:p-6 space-y-5 max-w-5xl mx-auto min-h-screen">

      {/* HEADER & TABS */}
      <div className="space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <Settings2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 shrink-0" />
            <span>Exchange Rates & Notice Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            ইউজারদের দেখানো এক্সচেঞ্জ রেট এবং মডালের সব লেখা এখান থেকে কন্ট্রোল করুন
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-fit">
          <button
            onClick={() => setActiveTab('rates')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'rates' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutList className="w-4 h-4" /> Exchange Rates
          </button>
          <button
            onClick={() => setActiveTab('notices')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'notices' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Type className="w-4 h-4" /> Notice & Text
          </button>
        </div>
      </div>

      {/* TAB 1: RATES */}
      {activeTab === 'rates' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          {/* Info + actions */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-500 bg-blue-50 px-3 py-2 rounded-lg border border-blue-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Currency টাইপ করলে Flag ও Country অটো সেট হবে।</span>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <Button variant="outline" onClick={loadRates} disabled={ratesLoading} className="text-xs sm:text-sm">
                <RefreshCw className={`w-4 h-4 mr-1 sm:mr-2 ${ratesLoading ? 'animate-spin' : ''}`} /> Refresh
              </Button>
              <Button variant="outline" onClick={addRateRow} className="text-xs sm:text-sm">
                <Plus className="w-4 h-4 mr-1 sm:mr-2" /> Add Currency
              </Button>
              <Button onClick={saveAllRates} disabled={ratesSaving} className="col-span-2 sm:col-span-1 text-xs sm:text-sm">
                {ratesSaving ? <Loader2 className="w-4 h-4 mr-1 sm:mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-1 sm:mr-2" />}
                Save Rates
              </Button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            {/* ── Desktop header (hidden on mobile) ── */}
            <div className="hidden md:grid grid-cols-[90px_1fr_70px_1fr_1fr_70px_50px] gap-2 px-3 py-3 bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
              <span>Currency</span>
              <span>Country</span>
              <span>Flag</span>
              <span>Buy (BDT)</span>
              <span>Sell (BDT)</span>
              <span>Enabled</span>
              <span></span>
            </div>

            {ratesLoading ? (
              <div className="p-10 text-center">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
              </div>
            ) : rates.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No rates yet. Click "Add Currency" to create one.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {rates.map((r, idx) => (
                  <div key={r._id ?? idx}>
                    {/* ── Desktop row ── */}
                    <div className="hidden md:grid grid-cols-[90px_1fr_70px_1fr_1fr_70px_50px] gap-2 px-3 py-2.5 items-center">
                      <Input
                        value={r.currency}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase().slice(0, 6);
                          updateRateRow(idx, {
                            currency: val,
                            flag: r.flag && r.flag !== '🌍' ? r.flag : FLAG_MAP[val] || r.flag,
                            country: r.country || COUNTRY_MAP[val] || r.country,
                          });
                        }}
                        placeholder="MYR"
                        className="h-9 font-mono font-bold"
                      />
                      <Input value={r.country} onChange={(e) => updateRateRow(idx, { country: e.target.value })} placeholder="Malaysia" className="h-9 text-sm" />
                      <Input value={r.flag} onChange={(e) => updateRateRow(idx, { flag: e.target.value })} placeholder="🇲🇾" className="h-9 text-center text-lg" maxLength={4} />
                      <Input type="number" step="0.01" value={r.buy} onChange={(e) => updateRateRow(idx, { buy: Number(e.target.value) })} className="h-9 font-semibold" />
                      <Input type="number" step="0.01" value={r.sell} onChange={(e) => updateRateRow(idx, { sell: Number(e.target.value) })} className="h-9 font-semibold" />
                      <label className="flex items-center justify-center">
                        <input type="checkbox" checked={r.enabled} onChange={(e) => updateRateRow(idx, { enabled: e.target.checked })} className="w-5 h-5 accent-blue-600" />
                      </label>
                      <Button variant="ghost" size="icon" onClick={() => removeRateRow(idx)} className="text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* ── Mobile card ── */}
                    <div className="md:hidden p-3 space-y-2.5">
                      {/* top: currency + flag + delete */}
                      <div className="flex items-center gap-2">
                        <Input
                          value={r.currency}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase().slice(0, 6);
                            updateRateRow(idx, {
                              currency: val,
                              flag: r.flag && r.flag !== '🌍' ? r.flag : FLAG_MAP[val] || r.flag,
                              country: r.country || COUNTRY_MAP[val] || r.country,
                            });
                          }}
                          placeholder="MYR"
                          className="h-9 w-24 font-mono font-bold"
                        />
                        <Input
                          value={r.flag}
                          onChange={(e) => updateRateRow(idx, { flag: e.target.value })}
                          placeholder="🇲🇾"
                          maxLength={4}
                          className="h-9 w-14 text-center text-lg px-1"
                        />
                        <Input
                          value={r.country}
                          onChange={(e) => updateRateRow(idx, { country: e.target.value })}
                          placeholder="Malaysia"
                          className="h-9 flex-1 text-sm"
                        />
                        <Button variant="ghost" size="icon" onClick={() => removeRateRow(idx)} className="text-rose-600 hover:bg-rose-50 shrink-0 h-9 w-9">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* buy / sell / enabled */}
                      <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Buy (BDT)</label>
                          <Input type="number" step="0.01" value={r.buy} onChange={(e) => updateRateRow(idx, { buy: Number(e.target.value) })} className="h-9 font-semibold" />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Sell (BDT)</label>
                          <Input type="number" step="0.01" value={r.sell} onChange={(e) => updateRateRow(idx, { sell: Number(e.target.value) })} className="h-9 font-semibold" />
                        </div>
                        <label className="flex flex-col items-center justify-center h-9 px-2 rounded-md border border-slate-200 bg-slate-50 cursor-pointer">
                          <input type="checkbox" checked={r.enabled} onChange={(e) => updateRateRow(idx, { enabled: e.target.checked })} className="w-4 h-4 accent-blue-600" />
                          <span className="text-[9px] text-slate-500 mt-0.5">On</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: NOTICES */}
      {activeTab === 'notices' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-500 bg-purple-50 px-3 py-2 rounded-lg border border-purple-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-purple-600 shrink-0" />
              <span>এখানে যা লিখবেন, ইউজারের মডালে ঠিক তাই দেখাবে।</span>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <Button variant="outline" onClick={loadNotices} disabled={noticesLoading} className="text-xs sm:text-sm">
                <RefreshCw className={`w-4 h-4 mr-1 sm:mr-2 ${noticesLoading ? 'animate-spin' : ''}`} /> Refresh
              </Button>
              <Button onClick={saveAllNotices} disabled={noticesSaving} className="bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm">
                {noticesSaving ? <Loader2 className="w-4 h-4 mr-1 sm:mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-1 sm:mr-2" />}
                Save All Texts
              </Button>
            </div>
          </div>

          {noticesLoading ? (
            <div className="p-10 text-center">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
            </div>
          ) : (
            <div className="space-y-5 sm:space-y-6">

              {/* DATE RANGE EDITOR */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-amber-100/60 border-b border-amber-200 flex items-center justify-between gap-2">
                  <h2 className="text-xs sm:text-sm font-bold text-amber-900 flex items-center gap-1.5 sm:gap-2">
                    <CalendarDays className="w-4 h-4 shrink-0" />
                    <span>📅 তারিখ / মেয়াদ (Date Range)</span>
                  </h2>
                  <button
                    onClick={toggleDateRangeEnabled}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      dateRangeEnabled
                        ? 'text-emerald-600 bg-emerald-50'
                        : 'text-slate-400 bg-slate-50'
                    }`}
                    title={dateRangeEnabled ? 'Enabled (দেখাবে)' : 'Disabled (দেখাবে না)'}
                  >
                    {dateRangeEnabled ? (
                      <ToggleRight className="w-6 h-6" />
                    ) : (
                      <ToggleLeft className="w-6 h-6" />
                    )}
                  </button>
                </div>
                <div className="p-3 sm:p-4 space-y-3">
                  <div>
                    <label className="text-[10px] sm:text-[11px] font-bold text-amber-900 block mb-1">
                      মেয়াদ (User modal-এ এই লেখাটি দেখাবে)
                    </label>
                    <Input
                      value={dateRangeText}
                      onChange={(e) => setDateRangeText(e.target.value)}
                      placeholder="১/৯/২৬ থেকে ৩০/৯/২ পর্যন্ত মেয়াদ"
                      className="h-10 bg-white border-amber-300 focus:border-amber-500 focus:ring-amber-200 font-medium"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDateRangeText(suggestDateRange())}
                      className="text-[10px] sm:text-[11px] border-amber-300 bg-white hover:bg-amber-50 text-amber-900"
                    >
                      <CalendarDays className="w-3.5 h-3.5 mr-1" />
                      আজ থেকে ৩০ দিন
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const t = new Date();
                        t.setDate(t.getDate() + 30);
                        setDateRangeText(
                          `${formatBnDate(new Date())} থেকে ${formatBnDate(t)} পর্যন্ত মেয়াদ`,
                        );
                      }}
                      className="text-[10px] sm:text-[11px] border-amber-300 bg-white hover:bg-amber-50 text-amber-900"
                    >
                      এ মাসের শেষ দিন পর্যন্ত
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDateRangeText('')}
                      className="text-[10px] sm:text-[11px] border-amber-300 bg-white hover:bg-amber-50 text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      ক্লিয়ার
                    </Button>
                  </div>

                  <p className="text-[10px] text-amber-700">
                    💡 এই লেখাটি user modal-এ "আজকের এক্সচেঞ্জ রেট" এর ঠিক নিচে দেখাবে।
                  </p>
                </div>
              </div>

              {/* Notice groups */}
              {sortedGroupKeys.map((groupKey) => (
                <div key={groupKey} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                  <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-50 border-b border-slate-200">
                    <h2 className="text-xs sm:text-sm font-bold text-slate-700">
                      {GROUP_LABELS[groupKey] || groupKey}
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {groupedNotices[groupKey].map((n) => {
                      const idx = notices.findIndex((x) => x.key === n.key);
                      return (
                        <div key={n.key} className="px-3 sm:px-4 py-3">
                          {/* label + toggle row */}
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-slate-700 break-words">
                                {n.label}
                              </p>
                              <p className="text-[9px] text-slate-400 font-mono mt-0.5 break-all">{n.key}</p>
                            </div>
                            <button
                              onClick={() => updateNoticeRow(idx, { enabled: !n.enabled })}
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                                n.enabled ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-50'
                              }`}
                              title={n.enabled ? 'Enabled (দেখাবে)' : 'Disabled (দেখাবে না)'}
                            >
                              {n.enabled ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                            </button>
                          </div>

                          <textarea
                            value={n.text}
                            onChange={(e) => updateNoticeRow(idx, { text: e.target.value })}
                            rows={2}
                            className="w-full text-sm rounded-md border border-slate-200 p-2 outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-100 resize-y"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}