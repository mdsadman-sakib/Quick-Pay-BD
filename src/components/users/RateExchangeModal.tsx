'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  X,
  Search,
  ChevronRight,
  Megaphone,
} from 'lucide-react';

import { api } from '@/components/lib/api';

export interface Rate {
  currency: string;
  country?: string;
  buy: number;
  sell: number;
  flag: string;
}

interface Props {
  open: boolean;
  onContinue: () => void;
}

/* ═══════════════════════════════════════════════
   Currency Bangla Names
   ═══════════════════════════════════════════════ */
const BN_NAMES: Record<string, string> = {
  MYR: 'মালয়েশিয়া', SAR: 'সৌদি আরব', AED: 'দুবাই (UAE)', QAR: 'কাতার',
  OMR: 'ওমান', KWD: 'কুয়েত', BHD: 'বাহরাইন', JOD: 'জর্ডান',
  MVR: 'মালদ্বীপ', USD: 'আমেরিকা', GBP: 'যুক্তরাজ্য (পাউন্ড)', EUR: 'ইউরো',
  SGD: 'সিঙ্গাপুর', INR: 'ভারত', JPY: 'জাপান', CNY: 'চায়না',
  KRW: 'দক্ষিণ কোরিয়া', BDT: 'বাংলাদেশ', PKR: 'পাকিস্তান',
  LKR: 'শ্রীলঙ্কা', NPR: 'নেপাল', THB: 'থাইল্যান্ড', IDR: 'ইন্দোনেশিয়া',
  PHP: 'ফিলিপাইন', VND: 'ভিয়েতনাম', EGP: 'মিশর', TRY: 'তুরস্ক',
  AUD: 'অস্ট্রেলিয়া', CAD: 'কানাডা', CHF: 'সুইজারল্যান্ড',
  NZD: 'নিউজিল্যান্ড', HKD: 'হংকং',
};

/* ═══════════════════════════════════════════════
   Fallbacks
   ═══════════════════════════════════════════════ */
const FALLBACK_RATES: Rate[] = [
  { currency: 'SAR', flag: '🇸🇦', buy: 37.95, sell: 38.45 },
  { currency: 'AED', flag: '🇦🇪', buy: 35.70, sell: 36.20 },
  { currency: 'QAR', flag: '🇶🇦', buy: 36.00, sell: 36.50 },
  { currency: 'MYR', flag: '🇲🇾', buy: 34.62, sell: 35.12 },
  { currency: 'OMR', flag: '🇴🇲', buy: 332.90, sell: 333.90 },
  { currency: 'MVR', flag: '🇲🇻', buy: 8.50, sell: 9.00 },
];

const FALLBACK_NOTICES: Record<string, string> = {
  header_title: 'official notice 🔔 Quickpay BD money transfer official এজেন্ট',
  header_subtitle: 'Money Transfer & Exchange',
  salam_text: 'আসসালামু আলাইকুম 🤲',
  rate_title: 'আজকের এক্সচেঞ্জ রেট',
  date_range: '১/৯/২৬ থেকে ৩০/৯/২ পর্যন্ত মেয়াদ',
  commission_title: 'কমিশন প্যাকেজ',
  maldives_text: 'মালদ্বীপ ২০০০ রুপিয়া ১০০ রুপিয়া ক্যাশব্যাক',
  malaysia_500: '৫০০ রিংগিত বা ৫০০ রিয়াল প্যাকেজ অ্যাড মানি করলে ১০০ রিংগিত বা রিয়াল ক্যাশব্যাক',
  malaysia_1000: '১০০০ থেকে ১৫০০ অ্যাড মানি করলে ১৫০ রিংগিত বা রিয়াল ক্যাশব্যাক',
  malaysia_2000: 'এবং ২০০০ অ্যাড মানি করলে ২০০ রিংগিত বা রিয়াল ক্যাশব্যাক পাবেন 🔄',
  recharge_msg: 'প্রিয় গ্রাহক বৃন্দ আমাদের সকল রিচার্জ সার্ভিস চালু রয়েছে দিন রাত ২৪ ঘন্টা! 👍',
  recharge_seconds: 'মাত্র ২-১০ সেকেন্ডে রিচার্জ করুন দেশের যেকোনো প্রান্ত থেকে!',
  commission_reminder: 'সাথে আকর্ষনীয় কমিশন তো রয়েছেই! 🟢',
  search_placeholder: 'খুঁজুন...',
  loading_text: 'রেট লোড হচ্ছে...',
  refresh_label: 'রিফ্রেশ',
  continue_label: 'ভিতরে প্রবেশ করুন',
  no_results: 'কোনো ফলাফল পাওয়া যায়নি',
  no_rates: 'কোনো রেট পাওয়া যায়নি',
};

/* ═══════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════ */
function getDisplayName(currency: string, country?: string): string {
  const code = currency?.toUpperCase?.() ?? '';
  return BN_NAMES[code] || country || currency;
}

function getUnitLabel(name: string, currency: string): string {
  if (name.includes('মালয়েশিয়া')) return 'রিংগিত';
  if (name.includes('সৌদি')) return 'রিয়াল';
  if (name.includes('দুবাই')) return 'দিরহাম';
  if (name.includes('কাতার')) return 'দিরহাম';
  if (name.includes('ওমান')) return 'রিয়াল';
  if (name.includes('লিবিয়া')) return 'দিনার';
  if (name.includes('সাইপ্রাস')) return 'ইউরো';
  if (name.includes('মালদ্বীপ')) return 'রুপিয়া';
  return currency;
}

/* ═══════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════ */
export function RateExchangeModal({ open, onContinue }: Props) {
  const [rates, setRates] = useState<Rate[]>([]);
  const [notices, setNotices] = useState<Record<string, string>>(FALLBACK_NOTICES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  /* ── Load rates + notices ── */
  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ratesRes, noticesRes] = await Promise.all([
        api.get('/exchange-rates'),
        api.get('/exchange-rates/notices'),
      ]);

      const ratesData = ratesRes.data?.data ?? ratesRes.data ?? [];
      if (Array.isArray(ratesData) && ratesData.length > 0) {
        setRates(
          ratesData.map((item: any) => ({
            currency: String(item.currency || '').toUpperCase(),
            country: item.country || '',
            flag: item.flag || '🌍',
            buy: Number(item.buy) || 0,
            sell: Number(item.sell) || 0,
          })),
        );
      } else {
        setRates(FALLBACK_RATES);
        setError('লাইভ রেট পাওয়া যাচ্ছে না — বিকল্প রেট দেখানো হচ্ছে');
      }

      const noticesData = noticesRes.data?.data ?? {};
      if (noticesData && typeof noticesData === 'object') {
        setNotices({ ...FALLBACK_NOTICES, ...noticesData });
      }
    } catch {
      setRates(FALLBACK_RATES);
      setNotices(FALLBACK_NOTICES);
      setError('লাইভ রেট পাওয়া যাচ্ছে না — বিকল্প রেট দেখানো হচ্ছে');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const filtered = useMemo(() => {
    if (!query.trim()) return rates;
    const q = query.toLowerCase().trim();
    return rates.filter((r) => {
      const name = getDisplayName(r.currency, r.country).toLowerCase();
      return (
        r.currency.toLowerCase().includes(q) ||
        name.includes(q) ||
        (r.country || '').toLowerCase().includes(q)
      );
    });
  }, [rates, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-md sm:p-4">
      {/* ═══════════ MODAL CONTAINER ═══════════ */}
      <div className="relative flex h-[96dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-slate-100 bg-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.35)] sm:h-auto sm:max-h-[94vh] sm:rounded-3xl">

        {/* ═══════════ HEADER — Soft White ═══════════ */}
        <div className="shrink-0 border-b border-slate-100 bg-white px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-md shadow-purple-200">
              <Megaphone className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h1 className="text-[14px] font-bold text-slate-900 leading-snug">
                  {notices.header_title}
                </h1>
                <button
                  onClick={onContinue}
                  aria-label="Close"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 active:scale-95"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[11px] font-medium text-slate-400">
                {notices.header_subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════ BODY — Pure White ═══════════ */}
        <div className="flex-1 overflow-y-auto bg-white overscroll-contain">
          <div className="px-5 py-5 space-y-5">

            {/* Salaam */}
            <div className="flex items-center gap-2.5">
              <span className="text-lg">👨‍💼</span>
              <p className="text-[13.5px] font-semibold text-slate-800 leading-relaxed">
                {notices.salam_text}
              </p>
            </div>

            {/* Rate Title */}
            <div>
              <p className="text-[13.5px] font-bold text-slate-900 tracking-tight">
                {notices.rate_title}
              </p>
            </div>

            {/* ═══════════ RATE LIST ═══════════ */}
            <div className="space-y-2.5">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
                  <p className="mt-3 text-[11px] font-medium text-slate-500">
                    {notices.loading_text}
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <p className="py-6 text-center text-[11px] font-medium text-slate-400">
                  {query ? notices.no_results : notices.no_rates}
                </p>
              ) : (
                filtered.map((r, idx) => {
                  const name = getDisplayName(r.currency, r.country);
                  return (
                    <div
                      key={`${r.currency}-${idx}`}
                      className="flex items-start gap-2 rounded-lg px-1 py-0.5 transition-colors hover:bg-slate-50/60"
                    >
                      <span className="mt-0.5 text-[13px] leading-none">💰</span>
                      <p className="flex-1 text-[13px] leading-relaxed text-slate-800">
                        <span className="font-semibold text-slate-900">{name}</span>
                        {' ১ '}
                        <span className="font-medium text-slate-500">
                          {getUnitLabel(name, r.currency)}
                        </span>
                        {' '}
                        <span className="font-bold text-purple-600 tabular-nums">
                          {Number(r.buy).toFixed(2)}
                        </span>
                        <span className="font-medium text-slate-600"> টাকা</span>
                        <span className="ml-1">{r.flag}</span>
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Search */}
            {!loading && rates.length > 5 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={notices.search_placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-[11.5px] font-medium text-slate-700 placeholder-slate-400 shadow-sm outline-none transition focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
                />
              </div>
            )}

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {/* Date Range */}
            {notices.date_range && (
              <div className="rounded-lg bg-slate-50/70 px-3 py-2">
                <p className="text-[11.5px] font-medium leading-relaxed text-slate-600">
                  {notices.date_range}
                </p>
              </div>
            )}

            {/* ═══════════ COMMISSION ═══════════ */}
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-[13px]">➡️</span>
                <p className="flex-1 text-[13px] font-bold leading-relaxed text-slate-900">
                  {notices.commission_title}
                </p>
              </div>

              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-[13px]">💰</span>
                <p className="flex-1 text-[12.5px] leading-relaxed text-slate-700">
                  {notices.maldives_text}
                </p>
              </div>

              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-[13px]">💸</span>
                <div className="flex-1 space-y-1.5 text-[12.5px] leading-relaxed text-slate-700">
                  <p>{notices.malaysia_500}</p>
                  <p>{notices.malaysia_1000}</p>
                  <p>{notices.malaysia_2000}</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {/* Recharge */}
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-[13px]">❤️</span>
                <p className="flex-1 text-[12.5px] font-semibold leading-relaxed text-slate-800">
                  {notices.recharge_msg}
                </p>
              </div>

              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-[13px]">⏱️</span>
                <p className="flex-1 text-[12.5px] leading-relaxed text-slate-700">
                  {notices.recharge_seconds}
                </p>
              </div>

              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-[13px]">💰</span>
                <p className="flex-1 text-[12.5px] leading-relaxed text-slate-700">
                  {notices.commission_reminder}
                </p>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2">
                <p className="text-[10.5px] font-medium text-amber-800">{error}</p>
              </div>
            )}

            {/* Refresh */}
            <div className="flex justify-end pt-1">
              <button
                onClick={loadAll}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-purple-600 transition hover:bg-purple-50 hover:text-purple-700 disabled:opacity-60"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
                {notices.refresh_label}
              </button>
            </div>
          </div>
        </div>

        {/* ═══════════ FOOTER ═══════════ */}
        <div className="shrink-0 border-t border-slate-100 bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          <button
            onClick={onContinue}
            className="group flex w-full items-center justify-between rounded-xl bg-emerald-50/60 px-4 py-3 text-[13px] font-bold text-emerald-700 transition hover:bg-emerald-50 active:scale-[0.99]"
          >
            <span className="flex-1 text-right">{notices.continue_label}</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}