'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  X,
  Search,
  ChevronRight,
  Megaphone,
  ShieldCheck,
  TrendingUp,
  Gift,
  Clock,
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
  header_title: 'QuickPay BD - অফিসিয়াল রেমিট্যান্স ও এক্সচেঞ্জ পার্টনার',
  header_subtitle: 'নিরাপদ ও বিশ্বস্ত মানি ট্রান্সফার সার্ভিস',
  salam_text: 'আসসালামু আলাইকুম, QuickPay BD-তে আপনাকে স্বাগতম।',
  rate_title: 'আজকের অফিসিয়াল এক্সচেঞ্জ রেট',
  date_range: '১/৯/২৬ থেকে ৩০/৯/২ পর্যন্ত মেয়াদ',
  commission_title: 'বিশেষ কমিশন ও ক্যাশব্যাক অফার',
  maldives_text: 'মালদ্বীপ থেকে ২০০০ রুপিয়া পাঠালে ১০০ রুপিয়া নগদ ক্যাশব্যাক।',
  malaysia_500: 'মালয়েশিয়া/কাতার/সৌদি আরব থেকে ৫০০ রিয়াল/রিংগিত পাঠালে ১০০ টাকা ক্যাশব্যাক।',
  malaysia_1000: '১০০০ থেকে ১৫০০ রিয়াল/রিংগিত পাঠালে ১৫০ টাকা ক্যাশব্যাক।',
  malaysia_2000: '২০০০ রিয়াল/রিংগিত বা তার বেশি পাঠালে ২০০ টাকা ক্যাশব্যাক।',
  recharge_msg: 'আমাদের সকল মোবাইল রিচার্জ সার্ভিস ২৪/৭ চালু আছে।',
  recharge_seconds: 'মাত্র ২-১০ সেকেন্ডে দেশের যেকোনো প্রান্তে রিচার্জ করুন।',
  commission_reminder: 'সাথে আকর্ষণীয় এজেন্ট কমিশন তো রয়েছেই।',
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
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm sm:p-4 font-sans animate-in fade-in">
      
      <div className="relative flex h-[96dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[32px] sm:rounded-[24px] border border-slate-200 bg-[#F8FAFC] shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 sm:h-auto sm:max-h-[94vh]">

        {/* ═══════════ HEADER (Banking Style) ═══════════ */}
        <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
              <Megaphone className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h1 className="text-[15px] font-bold text-slate-900 leading-snug">
                  {notices.header_title}
                </h1>
                <button
                  onClick={onContinue}
                  aria-label="Close"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 active:scale-95"
                >
                  <X className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>
              <p className="mt-1 text-[11px] font-medium text-slate-500">
                {notices.header_subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════ BODY ═══════════ */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC] overscroll-contain">
          <div className="px-5 py-5 space-y-6">

            {/* Salaam */}
            <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xl">👨‍💼</span>
              <p className="text-[14px] font-bold text-slate-800 leading-relaxed">
                {notices.salam_text}
              </p>
            </div>

            {/* Rate Title */}
            <div>
              <h2 className="text-[16px] font-black text-slate-900 tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                {notices.rate_title}
              </h2>
            </div>

            {/* ═══════════ RATE LIST ═══════════ */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <RefreshCw className="h-6 w-6 animate-spin text-slate-400" />
                  <p className="mt-3 text-[12px] font-medium text-slate-500">
                    {notices.loading_text}
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <p className="py-8 text-center text-[12px] font-medium text-slate-500">
                  {query ? notices.no_results : notices.no_rates}
                </p>
              ) : (
                filtered.map((r, idx) => {
                  const name = getDisplayName(r.currency, r.country);
                  return (
                    <div
                      key={`${r.currency}-${idx}`}
                      className="flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[16px] leading-none">{r.flag}</span>
                        <div>
                          <p className="text-[13px] font-bold text-slate-800">{name}</p>
                          <p className="text-[10px] text-slate-500 font-medium">১ {getUnitLabel(name, r.currency)}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-[15px] font-black text-slate-900 tabular-nums">
                          ৳ {Number(r.buy).toFixed(2)}
                        </p>
                        <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-wide mt-0.5">Buy Rate</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Search */}
            {!loading && rates.length > 5 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={notices.search_placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-[13px] font-semibold text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                />
              </div>
            )}

            {/* Date Range */}
            {notices.date_range && (
              <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-3 flex items-start gap-2">
                <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-[12px] font-semibold leading-relaxed text-blue-900">
                  {notices.date_range}
                </p>
              </div>
            )}

            {/* ═══════════ COMMISSION ═══════════ */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-start gap-2 border-b border-slate-100 pb-2">
                <Gift className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                <p className="flex-1 text-[14px] font-bold text-slate-900">
                  {notices.commission_title}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="text-[14px] mt-0.5">💰</span>
                <p className="flex-1 text-[12px] leading-relaxed text-slate-600 font-medium">
                  {notices.maldives_text}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="text-[14px] mt-0.5">💸</span>
                <div className="flex-1 space-y-2 text-[12px] leading-relaxed text-slate-600 font-medium">
                  <p>{notices.malaysia_500}</p>
                  <p>{notices.malaysia_1000}</p>
                  <p>{notices.malaysia_2000}</p>
                </div>
              </div>
            </div>

            {/* Recharge */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="text-[14px] mt-0.5">❤️</span>
                <p className="flex-1 text-[12.5px] font-bold leading-relaxed text-slate-800">
                  {notices.recharge_msg}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <TrendingUp className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                <p className="flex-1 text-[12px] leading-relaxed text-slate-600 font-medium">
                  {notices.recharge_seconds}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="text-[14px] mt-0.5">💰</span>
                <p className="flex-1 text-[12px] leading-relaxed text-slate-600 font-medium">
                  {notices.commission_reminder}
                </p>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-[11px] font-bold text-amber-800">{error}</p>
              </div>
            )}

            {/* Refresh */}
            <div className="flex justify-end pt-1">
              <button
                onClick={loadAll}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-bold text-slate-600 transition hover:bg-slate-200 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                {notices.refresh_label}
              </button>
            </div>
          </div>
        </div>

        {/* ═══════════ FOOTER ═══════════ */}
        <div className="shrink-0 border-t border-slate-200 bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
          <button
            onClick={onContinue}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-4 text-[15px] font-bold text-white transition hover:bg-slate-800 active:scale-[0.98] shadow-lg shadow-slate-900/20"
          >
            <span>{notices.continue_label}</span>
            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}