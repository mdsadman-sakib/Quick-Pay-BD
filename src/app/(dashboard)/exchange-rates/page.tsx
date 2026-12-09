'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Save, Trash2, Loader2, RefreshCw,
  Settings2, Type, ToggleLeft, ToggleRight,
  LayoutList, AlertCircle, CalendarDays, Globe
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

// ✅ রিয়েল নাম (Real Labels)
const GROUP_LABELS: Record<string, string> = {
  header: '📋 Header & Notice',
  body: '💬 Welcome Message',
  rate: '💰 Exchange Rate Title',
  commission: '🎁 Commission Packages',
  recharge: '📱 Recharge Information',
};

// ✅ কী-এর জায়গায় রিয়েল নাম
const NOTICE_LABELS: Record<string, string> = {
  header_title: 'Main Header Title',
  header_subtitle: 'Header Subtitle',
  salam_text: 'Welcome / Salam Text',
  rate_title: 'Exchange Rate Section Title',
  date_range: 'Validity Period',
  commission_title: 'Commission Section Title',
  maldives_text: 'Maldives Cashback Offer',
  malaysia_500: 'Offer: MY/QA/SA - ৫০০',
  malaysia_1000: 'Offer: MY/QA/SA - ১০০০',
  malaysia_2000: 'Offer: MY/QA/SA - ২০০০',
  recharge_msg: 'Recharge Welcome Message',
  recharge_seconds: 'Recharge Speed Notice',
  commission_reminder: 'Commission Reminder',
  search_placeholder: 'Search Bar Placeholder',
  loading_text: 'Loading Text',
  refresh_label: 'Refresh Button Text',
  continue_label: 'Continue Button Text',
  no_results: 'No Results Text',
  no_rates: 'No Rates Text',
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
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto min-h-screen bg-[#F8FAFC]">

      {/* HEADER & TABS */}
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2 text-slate-900 tracking-tight">
            <Settings2 className="w-6 h-6 text-slate-800 shrink-0" />
            <span>Exchange Rates & Notices</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Manage live exchange rates and user modal texts from here.
          </p>
        </div>

        <div className="flex bg-slate-200/60 p-1.5 rounded-xl w-full sm:w-fit border border-slate-200">
          <button
            onClick={() => setActiveTab('rates')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'rates' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutList className="w-4 h-4" /> Exchange Rates
          </button>
          <button
            onClick={() => setActiveTab('notices')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'notices' ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Type className="w-4 h-4" /> Notices & Text
          </button>
        </div>
      </div>

      {/* TAB 1: RATES */}
      {activeTab === 'rates' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-xs font-medium text-slate-600 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-slate-500 shrink-0" />
              <span>Type currency code to auto-fill Country & Flag.</span>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <Button variant="outline" onClick={loadRates} disabled={ratesLoading} className="text-xs font-bold border-slate-300">
                <RefreshCw className={`w-4 h-4 mr-1.5 ${ratesLoading ? 'animate-spin' : ''}`} /> Refresh
              </Button>
              <Button variant="outline" onClick={addRateRow} className="text-xs font-bold border-slate-300">
                <Plus className="w-4 h-4 mr-1.5" /> Add Rate
              </Button>
              <Button onClick={saveAllRates} disabled={ratesSaving} className="col-span-2 sm:col-span-1 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800">
                {ratesSaving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
                Save Changes
              </Button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="hidden md:grid grid-cols-[100px_1fr_80px_1fr_1fr_80px_50px] gap-3 px-4 py-3.5 bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              <span>Currency</span>
              <span>Country</span>
              <span>Flag</span>
              <span>Buy (BDT)</span>
              <span>Sell (BDT)</span>
              <span className="text-center">Status</span>
              <span></span>
            </div>

            {ratesLoading ? (
              <div className="p-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-300" />
              </div>
            ) : rates.length === 0 ? (
              <div className="p-16 text-center text-sm font-medium text-slate-400">
                No exchange rates found. Click "Add Rate" to begin.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {rates.map((r, idx) => (
                  <div key={r._id ?? idx}>
                    
                    <div className="hidden md:grid grid-cols-[100px_1fr_80px_1fr_1fr_80px_50px] gap-3 px-4 py-3 items-center hover:bg-slate-50/50 transition-colors">
                      <Input
                        value={r.currency}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase().slice(0, 6);
                          updateRateRow(idx, {
                            currency: val,
                            flag: FLAG_MAP[val] || '🌍',
                            country: COUNTRY_MAP[val] || '',
                          });
                        }}
                        placeholder="MYR"
                        className="h-10 font-mono font-bold uppercase bg-white border-slate-200 focus-visible:ring-slate-900 text-slate-900"
                      />
                      <Input value={r.country} onChange={(e) => updateRateRow(idx, { country: e.target.value })} placeholder="Malaysia" className="h-10 text-sm font-medium border-slate-200 focus-visible:ring-slate-900 text-slate-900" />
                      <Input value={r.flag} onChange={(e) => updateRateRow(idx, { flag: e.target.value })} placeholder="🇲🇾" className="h-10 text-center text-lg border-slate-200 focus-visible:ring-slate-900 text-slate-900" maxLength={4} />
                      <Input type="number" step="0.01" value={r.buy} onChange={(e) => updateRateRow(idx, { buy: Number(e.target.value) })} className="h-10 font-bold border-slate-200 focus-visible:ring-slate-900 text-slate-900" />
                      <Input type="number" step="0.01" value={r.sell} onChange={(e) => updateRateRow(idx, { sell: Number(e.target.value) })} className="h-10 font-bold border-slate-200 focus-visible:ring-slate-900 text-slate-900" />
                      <label className="flex items-center justify-center cursor-pointer">
                        <input type="checkbox" checked={r.enabled} onChange={(e) => updateRateRow(idx, { enabled: e.target.checked })} className="w-5 h-5 accent-slate-900 rounded cursor-pointer" />
                      </label>
                      <Button variant="ghost" size="icon" onClick={() => removeRateRow(idx)} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 h-9 w-9">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="md:hidden p-4 space-y-4 bg-white">
                      <div className="flex items-center gap-2">
                        <Input
                          value={r.currency}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase().slice(0, 6);
                            updateRateRow(idx, {
                              currency: val,
                              flag: FLAG_MAP[val] || '🌍',
                              country: COUNTRY_MAP[val] || '',
                            });
                          }}
                          placeholder="MYR"
                          className="h-10 w-24 font-mono font-bold uppercase border-slate-200 text-slate-900"
                        />
                        <Input
                          value={r.flag}
                          onChange={(e) => updateRateRow(idx, { flag: e.target.value })}
                          placeholder="🇲🇾"
                          maxLength={4}
                          className="h-10 w-14 text-center text-lg border-slate-200 px-1 text-slate-900"
                        />
                        <Input
                          value={r.country}
                          onChange={(e) => updateRateRow(idx, { country: e.target.value })}
                          placeholder="Malaysia"
                          className="h-10 flex-1 text-sm border-slate-200 text-slate-900"
                        />
                        <Button variant="ghost" size="icon" onClick={() => removeRateRow(idx)} className="text-rose-600 hover:bg-rose-50 h-10 w-10 shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Buy (BDT)</label>
                          <Input type="number" step="0.01" value={r.buy} onChange={(e) => updateRateRow(idx, { buy: Number(e.target.value) })} className="h-10 font-bold border-slate-200 text-slate-900" />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Sell (BDT)</label>
                          <Input type="number" step="0.01" value={r.sell} onChange={(e) => updateRateRow(idx, { sell: Number(e.target.value) })} className="h-10 font-bold border-slate-200 text-slate-900" />
                        </div>
                        <label className="flex flex-col items-center justify-center h-10 px-3 rounded-md border border-slate-200 bg-slate-50 cursor-pointer">
                          <input type="checkbox" checked={r.enabled} onChange={(e) => updateRateRow(idx, { enabled: e.target.checked })} className="w-4 h-4 accent-slate-900" />
                          <span className="text-[9px] font-bold text-slate-500 mt-0.5 uppercase">Active</span>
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
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-xs font-medium text-slate-600 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-slate-500 shrink-0" />
              <span>Text written here will appear directly on the user modal.</span>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <Button variant="outline" onClick={loadNotices} disabled={noticesLoading} className="text-xs font-bold border-slate-300">
                <RefreshCw className={`w-4 h-4 mr-1.5 ${noticesLoading ? 'animate-spin' : ''}`} /> Refresh
              </Button>
              <Button onClick={saveAllNotices} disabled={noticesSaving} className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                {noticesSaving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
                Save Texts
              </Button>
            </div>
          </div>

          {noticesLoading ? (
            <div className="p-16 text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-300" />
            </div>
          ) : (
            <div className="space-y-6">

              {/* DATE RANGE EDITOR */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Validity Period</span>
                  </h2>
                  <button
                    onClick={toggleDateRangeEnabled}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      dateRangeEnabled ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-100'
                    }`}
                  >
                    {dateRangeEnabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                  </button>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1.5 uppercase tracking-wide">
                      Date Range
                    </label>
                    <Input
                      value={dateRangeText}
                      onChange={(e) => setDateRangeText(e.target.value)}
                      placeholder="১/৯/২৬ থেকে ৩০/৯/২ পর্যন্ত মেয়াদ"
                      className="h-11 bg-white border-slate-200 focus-visible:ring-slate-900 font-medium text-slate-900"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDateRangeText(suggestDateRange())}
                      className="text-[11px] font-bold border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    >
                      <CalendarDays className="w-3.5 h-3.5 mr-1.5" /> Next 30 Days
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDateRangeText('')}
                      className="text-[11px] font-bold border-slate-200 bg-white hover:bg-rose-50 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Clear
                    </Button>
                  </div>
                </div>
              </div>

              {/* Notice groups */}
              {sortedGroupKeys.map((groupKey) => (
                <div key={groupKey} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-500" />
                      {GROUP_LABELS[groupKey] || groupKey}
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {groupedNotices[groupKey].map((n) => {
                      const idx = notices.findIndex((x) => x.key === n.key);
                      return (
                        <div key={n.key} className="px-4 py-4 hover:bg-slate-50/50 transition-colors">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="min-w-0 flex-1">
                              {/* ✅ এখানে রিয়েল নাম দেখানো হচ্ছে */}
                              <p className="text-[13px] font-bold text-slate-900 break-words">
                                {NOTICE_LABELS[n.key] || n.label || n.key}
                              </p>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5 break-all">ID: {n.key}</p>
                            </div>
                            <button
                              onClick={() => updateNoticeRow(idx, { enabled: !n.enabled })}
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                                n.enabled ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-100'
                              }`}
                            >
                              {n.enabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                            </button>
                          </div>

                          <textarea
                            value={n.text}
                            onChange={(e) => updateNoticeRow(idx, { text: e.target.value })}
                            rows={2}
                            className="w-full text-sm rounded-xl border border-slate-200 p-3 outline-none focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 transition-all resize-y bg-white text-slate-900 font-medium"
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