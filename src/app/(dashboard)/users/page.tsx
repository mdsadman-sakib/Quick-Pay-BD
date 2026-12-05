'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  Search, Eye, User as UserIcon, Phone, Wallet, ShieldCheck,
  Clock, ArrowRightLeft, Loader2, ExternalLink, Globe,
  AlertCircle, Trash2, Users as UsersIcon, TrendingUp,
  Filter, X, MapPin, Calendar, Plus, Minus, Wallet2,
  ArrowDownLeft, ArrowUpRight, Sparkles, Shield, ShieldOff,
  Building2,
} from 'lucide-react';
import { User, Paginated } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { usePinGate } from '@/hooks/usePinGate';
import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';

// ─────────────────────────────────────────────────────────
// Console helpers
// ─────────────────────────────────────────────────────────
const L = {
  step: (title: string) =>
    console.log(`%c▶ ${title}`, 'background:#2563eb;color:#fff;padding:3px 10px;border-radius:4px;font-weight:bold'),
  info: (label: string, data?: any) => console.log(`%c[${label}]`, 'color:#0284c7;font-weight:bold', data ?? ''),
  ok: (label: string, data?: any) => console.log(`%c✅ [${label}]`, 'color:#059669;font-weight:bold', data ?? ''),
  warn: (label: string, data?: any) => console.warn(`%c⚠️ [${label}]`, 'color:#d97706;font-weight:bold', data ?? ''),
  err: (label: string, data?: any) => console.error(`%c❌ [${label}]`, 'color:#dc2626;font-weight:bold', data ?? ''),
  data: (label: string, data: any) => {
    console.groupCollapsed(`%c📦 [${label}]`, 'color:#7c3aed;font-weight:bold');
    console.dir(data, { depth: null, colors: true });
    console.groupEnd();
  },
  div: () => console.log('%c──────────────────────────────────────────────', 'color:#94a3b8'),
};

const statusColor: Record<string, 'green' | 'red' | 'yellow' | 'gray'> = {
  ACTIVE: 'green',
  BLOCKED: 'red',
  SUSPENDED: 'yellow',
  PENDING: 'gray',
};
const ALL = '__all__';

const ADMIN_ROLE_OPTIONS = [
  { value: 'MANAGER', label: 'Manager' },
  { value: 'ACCOUNTANT', label: 'Accountant' },
  { value: 'SUPPORT_ADMIN', label: 'Support Admin' },
  { value: 'TRANSACTION_MANAGER', label: 'Transaction Manager' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
];

function useCurrentAdminRole(): string {
  const [role, setRole] = useState<string>('');
  useEffect(() => {
    try {
      const token =
        localStorage.getItem('admin_access_token') ||
        localStorage.getItem('accessToken') ||
        localStorage.getItem('admin_token') ||
        localStorage.getItem('token');
      if (!token) return;
      const payload = JSON.parse(atob(token.split('.')[1]));
      setRole(payload.role || '');
    } catch {
      setRole('');
    }
  }, []);
  return role;
}

// ─────────────────────────────────────────────────────────
// Coords helpers
// ─────────────────────────────────────────────────────────
type Coords = { lat: number; lng: number; accuracy?: number };

function normalizeCoords(input: any): Coords | null {
  if (!input || typeof input !== 'object') return null;
  const lat = typeof input.lat === 'number' ? input.lat : typeof input.latitude === 'number' ? input.latitude : undefined;
  const lng = typeof input.lng === 'number' ? input.lng : typeof input.longitude === 'number' ? input.longitude : undefined;
  if (lat === undefined || lng === undefined) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng, accuracy: typeof input.accuracy === 'number' ? input.accuracy : undefined };
}

function pickUserLocations(user: any): { register: Coords | null; lastLogin: Coords | null } {
  if (!user) return { register: null, lastLogin: null };
  return {
    register: normalizeCoords(user.registerLocation),
    lastLogin: normalizeCoords(user.location),
  };
}

// ─────────────────────────────────────────────────────────
// Bangladesh Division detect helper
// ─────────────────────────────────────────────────────────
type BDDivision =
  | 'ঢাকা' | 'চট্টগ্রাম' | 'রাজশাহী' | 'খুলনা' | 'বরিশাল'
  | 'সিলেট' | 'রংপুর' | 'ময়মনসিংহ' | '';

function detectBDDivision(lat: number, lng: number): BDDivision {
  if (lat < 20.5 || lat > 26.7 || lng < 88.0 || lng > 92.7) return '';

  if (lat >= 23.2 && lat <= 24.5 && lng >= 89.6 && lng <= 91.0) return 'ঢাকা';
  if (lat >= 20.5 && lat <= 24.0 && lng >= 91.0 && lng <= 92.7) return 'চট্টগ্রাম';
  if (lat >= 24.0 && lat <= 25.3 && lng >= 91.0 && lng <= 92.7) return 'সিলেট';
  if (lat >= 24.0 && lat <= 25.2 && lng >= 88.0 && lng <= 89.8) return 'রাজশাহী';
  if (lat >= 25.2 && lat <= 26.7 && lng >= 88.0 && lng <= 89.9) return 'রংপুর';
  if (lat >= 24.4 && lat <= 25.3 && lng >= 89.6 && lng <= 90.9) return 'ময়মনসিংহ';
  if (lat >= 22.0 && lat <= 24.3 && lng >= 88.5 && lng <= 90.0) return 'খুলনা';
  if (lat >= 21.5 && lat <= 23.2 && lng >= 89.8 && lng <= 91.0) return 'বরিশাল';

  return '';
}

// ─────────────────────────────────────────────────────────
// 👇 UserAvatar — now with FULLSCREEN image viewer on click
// ─────────────────────────────────────────────────────────
function UserAvatar({
  user,
  size = 'md',
  dark = false,
  clickable = true,
}: {
  user: any;
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
  clickable?: boolean;
}) {
  const src = user?.avatar || user?.profileImage || user?.photo || user?.image || user?.profilePic;
  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizes = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-14 h-14 text-lg',
    lg: 'w-16 h-16 sm:w-20 sm:h-20 text-xl sm:text-2xl',
  };

  const [open, setOpen] = useState(false);

  // Esc key দিয়ে close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const avatarBox = (
    <div
      className={`${sizes[size]} rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center font-bold ${
        dark
          ? 'bg-white/10 border border-white/20 text-white'
          : 'bg-blue-50 border border-blue-100 text-blue-600'
      } ${src && clickable ? 'cursor-zoom-in hover:ring-2 hover:ring-blue-400 transition-all' : ''}`}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={user?.fullName || 'User'}
          className="w-full h-full object-cover"
          onError={(e) => {
            const el = e.target as HTMLImageElement;
            el.style.display = 'none';
            if (el.parentElement) {
              el.parentElement.textContent = initials;
            }
          }}
        />
      ) : (
        initials
      )}
    </div>
  );

  // No image or not clickable → show as-is
  if (!src || !clickable) return avatarBox;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="focus:outline-none rounded-xl"
        title="Click to view full image"
      >
        {avatarBox}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" strokeWidth={2.4} />
          </button>

          {/* Name label */}
          <div className="absolute top-4 left-4 max-w-[70%]">
            <p className="text-white font-semibold text-sm truncate">
              {user?.fullName || 'User'}
            </p>
            {user?.userId && (
              <p className="text-white/60 font-mono text-[11px] mt-0.5">
                {user.userId}
              </p>
            )}
          </div>

          {/* Image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={user?.fullName || 'User'}
            className="max-w-full max-h-[88vh] object-contain rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Hint */}
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/70 text-xs">
            Click outside or press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/90 font-mono">Esc</kbd> to close
          </p>
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────
// Country detection
// ─────────────────────────────────────────────────────────
type CountryInfo = { code: string; name: string; flag: string };

const countryCache = new Map<string, CountryInfo>();
let nomQueue: Promise<any> = Promise.resolve();
let nomLastAt = 0;

function flagFromCode(code: string): string {
  if (!code || code.length !== 2) return '🌍';
  return code.toUpperCase().split('').map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65)).join('');
}

function guessCountry(lat: number, lng: number): CountryInfo {
  if (lat >= 20.5 && lat <= 26.7 && lng >= 88.0 && lng <= 92.7) return { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' };
  if (lat >= 6.5 && lat <= 35.7 && lng >= 68.0 && lng <= 97.5) return { code: 'IN', name: 'India', flag: '🇮🇳' };
  if (lat >= 23.5 && lat <= 37.1 && lng >= 60.8 && lng <= 77.8) return { code: 'PK', name: 'Pakistan', flag: '🇵🇰' };
  if (lat >= 26.3 && lat <= 30.5 && lng >= 80.0 && lng <= 88.3) return { code: 'NP', name: 'Nepal', flag: '🇳🇵' };
  if (lat >= 5.9 && lat <= 9.9 && lng >= 79.6 && lng <= 81.9) return { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰' };
  return { code: 'UN', name: 'Unknown', flag: '🌍' };
}

async function fetchCountry(lat: number, lng: number): Promise<CountryInfo> {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  if (countryCache.has(key)) return countryCache.get(key)!;
  try {
    const cached = sessionStorage.getItem(`geo_country_${key}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      countryCache.set(key, parsed);
      return parsed;
    }
  } catch {}

  const run = async (): Promise<CountryInfo> => {
    const wait = Math.max(0, 1000 - (Date.now() - nomLastAt));
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    nomLastAt = Date.now();
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en&zoom=3`,
        { headers: { Accept: 'application/json' } },
      );
      const d = await res.json();
      const a = d.address || {};
      const code = (a.country_code || '').toUpperCase();
      const result: CountryInfo = { code: code || 'UN', name: a.country || 'Unknown', flag: flagFromCode(code) };
      countryCache.set(key, result);
      try { sessionStorage.setItem(`geo_country_${key}`, JSON.stringify(result)); } catch {}
      return result;
    } catch {
      const g = guessCountry(lat, lng);
      countryCache.set(key, g);
      return g;
    }
  };
  nomQueue = nomQueue.then(run, run);
  return nomQueue;
}

function useCountry(loc?: Coords | null) {
  const [country, setCountry] = useState<CountryInfo | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loc?.lat || !loc?.lng) { setCountry(null); return; }
    setCountry(guessCountry(loc.lat, loc.lng));
    let cancelled = false;
    setLoading(true);
    fetchCountry(loc.lat, loc.lng).then((c) => {
      if (cancelled) return;
      setCountry(c);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [loc?.lat, loc?.lng]);
  return { country, loading };
}

function TableCountryCell({ user }: { user: any }) {
  const { lastLogin, register } = pickUserLocations(user);
  const loc = lastLogin ?? register;
  const { country, loading } = useCountry(loc);

  if (!loc) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-medium">
        <Globe className="w-3.5 h-3.5" /> —
      </span>
    );
  }

  return (
    <a
      href={`https://www.google.com/maps?q=${loc.lat},${loc.lng}`}
      target="_blank"
      rel="noopener noreferrer"
      title={`${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`}
      className="group inline-flex items-center gap-2 max-w-[180px]"
    >
      <span className="text-base leading-none flex-shrink-0">{country?.flag || '🌍'}</span>
      <span className="truncate text-sm text-slate-700 group-hover:text-blue-600 transition-colors font-medium">
        {loading && !country ? (
          <span className="flex items-center gap-1 text-slate-400">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span className="font-normal">Loading</span>
          </span>
        ) : country?.name || 'Unknown'}
      </span>
      {country?.code && country.code !== 'UN' && (
        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded flex-shrink-0">
          {country.code}
        </span>
      )}
    </a>
  );
}

// ─────────────────────────────────────────────────────────
// CountryCard — Division badge
// ─────────────────────────────────────────────────────────
function CountryCard({ title, subtitle, location, variant = 'primary' }: {
  title: string; subtitle: string; location?: Coords | null; variant?: 'primary' | 'muted';
}) {
  const { country, loading } = useCountry(location);
  const division = location ? detectBDDivision(location.lat, location.lng) : '';
  const styles = variant === 'primary'
    ? { wrap: 'bg-white border-slate-200', icon: 'bg-blue-50 text-blue-600 ring-blue-100', sub: 'text-slate-500', badge: 'bg-blue-50 text-blue-700 ring-blue-100', link: 'text-blue-600 hover:text-blue-700', divider: 'border-slate-100' }
    : { wrap: 'bg-white border-slate-200', icon: 'bg-slate-50 text-slate-600 ring-slate-100', sub: 'text-slate-500', badge: 'bg-slate-100 text-slate-700 ring-slate-200', link: 'text-slate-700 hover:text-slate-900', divider: 'border-slate-100' };

  return (
    <div className={`rounded-xl border ${styles.wrap} p-4 shadow-sm hover:shadow transition-shadow`}>
      <div className="flex items-center gap-2.5 mb-3">
        <div className={`w-8 h-8 rounded-lg ring-1 ${styles.icon} flex items-center justify-center flex-shrink-0`}>
          <Globe className="w-4 h-4" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 leading-tight">{title}</p>
          <p className={`text-[11px] ${styles.sub} mt-0.5`}>{subtitle}</p>
        </div>
      </div>
      {!location?.lat ? (
        <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
          <AlertCircle className="w-3.5 h-3.5" /><span>No location data</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-2xl leading-none">{country?.flag || '🌍'}</span>
            <div className="min-w-0 flex-1">
              {loading && !country ? (
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Loader2 className="w-3 h-3 animate-spin" /><span>Loading...</span>
                </div>
              ) : (
                <p className="text-sm font-semibold text-slate-900 leading-tight">{country?.name || 'Unknown'}</p>
              )}
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                {country?.code && country.code !== 'UN' && (
                  <span className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ring-1 ${styles.badge}`}>
                    {country.code}
                  </span>
                )}
                {division && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                    <Building2 className="w-2.5 h-2.5" />
                    {division}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className={`pt-2 border-t ${styles.divider}`}>
            <p className="text-[11px] font-mono text-slate-500">{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
            <a href={`https://www.google.com/maps?q=${location.lat},${location.lng}`} target="_blank" rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold ${styles.link} transition-colors`}>
              <ExternalLink className="w-3 h-3" /> Open in Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function StatPill({ icon: Icon, label, value, tone = 'blue' }: {
  icon: any; label: string; value: string | number; tone?: 'blue' | 'emerald' | 'rose' | 'amber';
}) {
  const tones = { blue: 'text-blue-600 bg-blue-50', emerald: 'text-emerald-600 bg-emerald-50', rose: 'text-rose-600 bg-rose-50', amber: 'text-amber-600 bg-amber-50' };
  return (
    <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white border border-slate-200 shadow-sm">
      <div className={`w-8 h-8 rounded-md ${tones[tone]} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-4 h-4" strokeWidth={2.2} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-bold text-slate-900 leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════
// WALLET ADJUST DIALOG
// ═════════════════════════════════════════════════════════
function WalletAdjustDialog({ open, onClose, user, currentBalance, onSuccess, withPin, toast }: {
  open: boolean; onClose: () => void; user: any; currentBalance: number;
  onSuccess: () => void; withPin: (fn: () => Promise<void>) => void; toast: any;
}) {
  const [direction, setDirection] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setDirection('CREDIT'); setAmount(''); setReason(''); setReference(''); setError('');
    }
  }, [open]);

  if (!open || !user) return null;

  const amountNum = Number(amount) || 0;
  const amountPaisa = amountNum * 100;
  const newBalance = direction === 'CREDIT' ? currentBalance + amountPaisa : Math.max(0, currentBalance - amountPaisa);
  const isDebit = direction === 'DEBIT';
  const isInsufficientDebit = isDebit && amountPaisa > currentBalance;
  const quickAmounts = [100, 500, 1000, 5000];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!amountNum || amountNum <= 0) return setError('Please enter a valid amount greater than 0');
    if (!reason.trim() || reason.trim().length < 3) return setError('Please provide a clear reason (min 3 characters)');
    if (isInsufficientDebit) return setError('Debit amount exceeds available balance');

    withPin(async () => {
      setLoading(true);
      try {
        L.step('WALLET ADJUST — START');
        const res = await api.post('/admin/wallets/adjust', {
          userId: user._id,
          direction,
          amount: amountPaisa,
          reason: reason.trim(),
          transactionRef: reference.trim() || `ADJ-${Date.now()}`,
        });
        L.ok('WALLET ADJUST — SUCCESS', res.data);
        toast.show(
          isDebit ? 'Balance Removed' : 'Balance Added',
          `৳${amountNum.toLocaleString('en-BD')} ${isDebit ? 'removed from' : 'added to'} ${user.fullName}'s wallet`,
          'success',
        );
        onSuccess();
        onClose();
      } catch (e: any) {
        L.err('WALLET ADJUST — FAILED', { message: e?.message, status: e?.response?.status, responseData: e?.response?.data });
        setError(getErrMsg(e));
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="max-w-md p-0 gap-0 border-0 overflow-hidden rounded-2xl shadow-2xl">
        <div className={`relative px-5 py-5 overflow-hidden ${isDebit ? 'bg-gradient-to-br from-rose-500 via-red-500 to-orange-500' : 'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500'}`}>
          <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-white/20 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="relative flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 flex items-center justify-center flex-shrink-0">
              <Wallet2 className="w-5 h-5 text-white" strokeWidth={2.4} />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-base font-black text-white tracking-tight leading-tight">Adjust Wallet Balance</DialogTitle>
              <p className="text-[11px] text-white/85 mt-0.5 font-medium truncate">{user.fullName} · {user.phone}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-white">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Current Balance</p>
            <p className="text-2xl font-black text-slate-900 tracking-tight">{formatBDT(currentBalance)}</p>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">Action</label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setDirection('CREDIT')}
                className={`relative flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${direction === 'CREDIT' ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20' : 'border-slate-200 bg-white hover:border-emerald-300'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${direction === 'CREDIT' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Plus className="w-4 h-4" strokeWidth={2.8} />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-tight">Add</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Credit</p>
                </div>
              </button>
              <button type="button" onClick={() => setDirection('DEBIT')}
                className={`relative flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${direction === 'DEBIT' ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/20' : 'border-slate-200 bg-white hover:border-rose-300'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${direction === 'DEBIT' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Minus className="w-4 h-4" strokeWidth={2.8} />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-tight">Remove</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Debit</p>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">Amount (৳)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg font-bold">৳</span>
              <Input type="number" inputMode="numeric" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="h-14 pl-9 pr-3 text-lg font-black bg-white border-2 border-slate-200 hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-blue-500/10 focus-visible:border-blue-500 rounded-xl transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
            </div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {quickAmounts.map((qa) => (
                <button key={qa} type="button" onClick={() => setAmount(String(qa))}
                  className={`h-9 rounded-lg text-xs font-bold transition-all ${Number(amount) === qa ? (isDebit ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30' : 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30') : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  ৳{qa.toLocaleString('en-BD')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">Reason <span className="text-rose-500">*</span></label>
            <Input type="text" placeholder="e.g. Manual top-up, refund, correction..." value={reason} onChange={(e) => setReason(e.target.value)} required
              className="h-11 text-sm bg-white border-2 border-slate-200 hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-blue-500/10 focus-visible:border-blue-500 rounded-xl transition-all" />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">
              Reference <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <Input type="text" placeholder="e.g. TXN-ABC123" value={reference} onChange={(e) => setReference(e.target.value.toUpperCase())}
              className="h-11 text-sm font-mono bg-white border-2 border-slate-200 hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-blue-500/10 focus-visible:border-blue-500 rounded-xl transition-all" />
          </div>

          {amountNum > 0 && (
            <div className={`rounded-xl p-3 border-2 ${isDebit ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'}`}>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">New Balance Preview</p>
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="text-slate-700">{formatBDT(currentBalance)}</span>
                <span className={isDebit ? 'text-rose-600' : 'text-emerald-600'}>→</span>
                <span className={`font-black ${isDebit ? 'text-rose-700' : 'text-emerald-700'}`}>{formatBDT(newBalance)}</span>
                <span className={`ml-auto text-[10px] font-black px-2 py-0.5 rounded ${isDebit ? 'bg-rose-200 text-rose-800' : 'bg-emerald-200 text-emerald-800'}`}>
                  {isDebit ? '−' : '+'}৳{amountNum.toLocaleString('en-BD')}
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-rose-700 font-semibold leading-relaxed">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" className="flex-1 h-11 border-slate-200" disabled={loading} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading || isInsufficientDebit || !amountNum || !reason.trim()}
              className={`flex-1 h-11 text-white font-bold shadow-lg transition-all active:scale-[0.98] ${isDebit ? 'bg-gradient-to-br from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 shadow-rose-500/30' : 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-500/30'}`}>
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</> : (
                <>{isDebit ? <ArrowUpRight className="w-4 h-4 mr-1.5" strokeWidth={2.6} /> : <ArrowDownLeft className="w-4 h-4 mr-1.5" strokeWidth={2.6} />}
                  Confirm {isDebit ? 'Debit' : 'Credit'}</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ═════════════════════════════════════════════════════════
// STATUS CHANGE DIALOG
// ═════════════════════════════════════════════════════════
function StatusChangeDialog({ open, onClose, user, newStatus, onSuccess, withPin, toast }: {
  open: boolean; onClose: () => void; user: any; newStatus: 'SUSPENDED' | 'BLOCKED' | 'ACTIVE';
  onSuccess: () => void; withPin: (fn: () => Promise<void>) => void; toast: any;
}) {
  const [reason, setReason] = useState('');
  const [suspendedUntil, setSuspendedUntil] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) { setReason(''); setSuspendedUntil(''); setError(''); }
  }, [open]);

  if (!open || !user) return null;

  const isDestructive = newStatus !== 'ACTIVE';
  const requiresReason = newStatus === 'BLOCKED';

  const nowPlusOneMin = new Date(Date.now() + 60_000);
  const localMin = new Date(nowPlusOneMin.getTime() - nowPlusOneMin.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (requiresReason && !reason.trim()) {
      return setError('Reason is required for block');
    }

    if (newStatus === 'SUSPENDED' && suspendedUntil) {
      const until = new Date(suspendedUntil);
      const nowTime = new Date();

      if (isNaN(until.getTime())) {
        return setError('Invalid suspension date. Please pick a valid date & time.');
      }
      if (until.getTime() <= nowTime.getTime()) {
        return setError(
          `Suspension end date must be in the future.\nSelected: ${until.toLocaleString()}\nNow: ${nowTime.toLocaleString()}`,
        );
      }
    }

    withPin(async () => {
      setLoading(true);
      try {
        L.step(`STATUS CHANGE → ${newStatus}`);
        await api.put(`/admin/users/${user._id}/status`, {
          status: newStatus,
          reason: reason.trim() || undefined,
          suspendedUntil:
            newStatus === 'SUSPENDED' && suspendedUntil
              ? new Date(suspendedUntil).toISOString()
              : undefined,
        });
        toast.show('Updated', `${user.fullName} marked as ${newStatus}`, 'success');
        onSuccess();
        onClose();
      } catch (e: any) {
        setError(getErrMsg(e));
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="max-w-md p-0 gap-0 border-0 overflow-hidden rounded-2xl shadow-2xl">
        <div className={`px-6 py-5 ${isDestructive ? 'bg-gradient-to-br from-rose-600 to-red-600' : 'bg-gradient-to-br from-emerald-600 to-teal-600'}`}>
          <DialogTitle className="text-base font-bold text-white">
            {newStatus === 'ACTIVE' && 'Activate Account?'}
            {newStatus === 'SUSPENDED' && 'Suspend Account?'}
            {newStatus === 'BLOCKED' && 'Block Account?'}
          </DialogTitle>
          <p className="text-xs text-white/85 mt-1">{user.fullName} · {user.phone}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-white">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>Note:</strong> {newStatus === 'ACTIVE' && 'User can use the app again.'}
              {newStatus === 'SUSPENDED' && 'User stays logged in but cannot perform any actions until suspension ends.'}
              {newStatus === 'BLOCKED' && 'User stays logged in but is permanently blocked until reactivated.'}
            </p>
          </div>

          {(newStatus === 'BLOCKED' || newStatus === 'SUSPENDED') && (
            <div>
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">
                Reason {requiresReason && <span className="text-rose-500">*</span>}
              </label>
              <Input type="text" placeholder="Why are you taking this action?" value={reason}
                onChange={(e) => setReason(e.target.value)} required={requiresReason}
                className="h-11 text-sm bg-white border-2 border-slate-200 focus-visible:ring-4 focus-visible:ring-blue-500/10 focus-visible:border-blue-500 rounded-xl transition-all" />
            </div>
          )}

          {newStatus === 'SUSPENDED' && (
            <div>
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">
                Suspended Until <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <Input
                type="datetime-local"
                value={suspendedUntil}
                min={localMin}
                onChange={(e) => { setSuspendedUntil(e.target.value); setError(''); }}
                className="h-11 text-sm bg-white border-2 border-slate-200 focus-visible:ring-4 focus-visible:ring-blue-500/10 focus-visible:border-blue-500 rounded-xl transition-all"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Empty রাখলে indefinite suspension হবে। ভবিষ্যতের তারিখ দিন।
              </p>
              {suspendedUntil && (
                <p className="text-[10px] text-blue-600 mt-1 font-medium">
                  Selected: {new Date(suspendedUntil).toLocaleString()}
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-rose-700 font-semibold whitespace-pre-line leading-relaxed">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" className="flex-1 h-11" disabled={loading} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}
              className={`flex-1 h-11 text-white font-bold ${isDestructive ? 'bg-gradient-to-br from-rose-500 to-red-600' : 'bg-gradient-to-br from-emerald-500 to-teal-600'}`}>
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</> : `Confirm ${newStatus}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ═════════════════════════════════════════════════════════
// MAKE ADMIN DIALOG
// ═════════════════════════════════════════════════════════
function MakeAdminDialog({ open, onClose, user, onSuccess, withPin, toast }: {
  open: boolean; onClose: () => void; user: any;
  onSuccess: () => void; withPin: (fn: () => Promise<void>) => void; toast: any;
}) {
  const [role, setRole] = useState('MANAGER');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentAdminRole = useCurrentAdminRole();

  useEffect(() => {
    if (open) { setRole('MANAGER'); setPassword(''); setError(''); }
  }, [open]);

  if (!open || !user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError('');

    withPin(async () => {
      setLoading(true);
      try {
        L.step('MAKE ADMIN — START');
        const res = await api.post(`/admin/users/${user._id}/make-admin`, {
          role,
          password: password.trim() || undefined,
        });
        L.ok('MAKE ADMIN — SUCCESS', res.data);
        toast.show('Promoted', `${user.fullName} is now a ${role}`, 'success');
        onSuccess();
        onClose();
      } catch (e: any) {
        L.err('MAKE ADMIN — FAILED', { message: e?.message, status: e?.response?.status });
        setError(getErrMsg(e));
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="max-w-md p-0 gap-0 border-0 overflow-hidden rounded-2xl shadow-2xl">
        <div className="px-6 py-5 bg-gradient-to-br from-amber-500 to-orange-600">
          <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5" /> Promote to Admin
          </DialogTitle>
          <p className="text-xs text-white/85 mt-1">{user.fullName} · {user.phone}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-white">
          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">
              Admin Role <span className="text-rose-500">*</span>
            </label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="h-11 border-2 border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ADMIN_ROLE_OPTIONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                    {r.value === 'SUPER_ADMIN' && (
                      <span className="ml-2 text-[9px] font-bold text-rose-600">(restricted)</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[10px] text-slate-500 mt-1">
              {currentAdminRole === 'SUPER_ADMIN'
                ? 'আপনি SUPER_ADMIN — যেকোনো রোল দিতে পারবেন।'
                : 'SUPER_ADMIN তৈরি করতে SUPER_ADMIN হতে হবে (backend এ চেক হবে)।'}
            </p>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block">
              Password <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <Input type="password" placeholder="Empty হলে user-এর আগের পাসওয়ার্ড ব্যবহার হবে"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="h-11 text-sm bg-white border-2 border-slate-200 focus-visible:ring-4 focus-visible:ring-blue-500/10 focus-visible:border-blue-500 rounded-xl transition-all" />
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>Note:</strong> ইউজারের স্টেটাস SUSPENDED হবে এবং snapshot সংরক্ষিত হবে। ডিমোট করলে আবার ACTIVE হয়ে ফিরে আসবে।
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-rose-700 font-semibold">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" className="flex-1 h-11" disabled={loading} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}
              className="flex-1 h-11 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Promoting…</> : <><Shield className="w-4 h-4 mr-2" />Promote</>}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ═════════════════════════════════════════════════════════
// DEMOTE ADMIN DIALOG
// ═════════════════════════════════════════════════════════
function DemoteAdminDialog({ open, onClose, user, adminId, adminRole, onSuccess, withPin, toast }: {
  open: boolean; onClose: () => void; user: any; adminId: string; adminRole?: string;
  onSuccess: () => void; withPin: (fn: () => Promise<void>) => void; toast: any;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const currentAdminRole = useCurrentAdminRole();

  if (!open || !user) return null;

  const isSuperAdmin = adminRole === 'SUPER_ADMIN';
  const canDemote = !isSuperAdmin || currentAdminRole === 'SUPER_ADMIN';

  const handleSubmit = () => {
    if (!canDemote) {
      setError('SUPER_ADMIN কে ডিমোট করা যাবে না।');
      return;
    }

    withPin(async () => {
      setLoading(true);
      try {
        L.step('DEMOTE ADMIN — START');
        const res = await api.post(`/admin/admins/${adminId}/demote`);
        L.ok('DEMOTE ADMIN — SUCCESS', res.data);
        toast.show('Demoted', `${user.fullName} is now a regular user`, 'success');
        onSuccess();
        onClose();
      } catch (e: any) {
        L.err('DEMOTE ADMIN — FAILED', { message: e?.message, status: e?.response?.status });
        setError(getErrMsg(e));
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="max-w-md p-0 gap-0 border-0 overflow-hidden rounded-2xl shadow-2xl">
        <div className="px-6 py-5 bg-gradient-to-br from-slate-700 to-slate-900">
          <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
            <ShieldOff className="w-5 h-5" /> Demote to User
          </DialogTitle>
          <p className="text-xs text-white/85 mt-1">{user.fullName} · {user.phone}</p>
          {isSuperAdmin && (
            <span className="inline-block mt-2 text-[10px] font-bold bg-rose-500/30 border border-rose-400/50 text-rose-100 px-2 py-0.5 rounded">
              ⚠️ SUPER_ADMIN — Protected
            </span>
          )}
        </div>

        <div className="p-5 space-y-4 bg-white">
          <div className={`rounded-xl border p-3 ${isSuperAdmin ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'}`}>
            <p className={`text-xs leading-relaxed ${isSuperAdmin ? 'text-rose-800' : 'text-slate-700'}`}>
              {isSuperAdmin ? (
                <><strong>⚠️ সতর্কতা:</strong> এই অ্যাডমিন SUPER_ADMIN। ডিমোট করলে সিস্টেমে কোনো SUPER_ADMIN থাকবে না।</>
              ) : (
                <>অ্যাডমিন ডিলিট হবে এবং <strong>{user.fullName}</strong> আগের snapshot থেকে ফিরে আসবে (ACTIVE ইউজার হিসেবে)।</>
              )}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-rose-700 font-semibold">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" className="flex-1 h-11" disabled={loading} onClick={onClose}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={loading || !canDemote}
              className="flex-1 h-11 bg-gradient-to-br from-slate-700 to-slate-900 hover:from-slate-800 hover:to-black text-white font-bold disabled:opacity-50">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Demoting…</> : 'Demote to User'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────
export default function UsersPage() {
  const [rows, setRows] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string>(ALL);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [walletAdjustTarget, setWalletAdjustTarget] = useState<any>(null);
  const [walletAdjustBalance, setWalletAdjustBalance] = useState(0);

  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [statusChangeNewStatus, setStatusChangeNewStatus] = useState<'ACTIVE' | 'SUSPENDED' | 'BLOCKED'>('ACTIVE');
  const [makeAdminTarget, setMakeAdminTarget] = useState<any>(null);
  const [demoteAdminTarget, setDemoteAdminTarget] = useState<any>(null);

  const toast = useToast();
  const { withPin } = usePinGate();

  const load = useCallback(async () => {
    setLoading(true);
    L.div(); L.step('LIST USERS — START');
    const params: any = {};
    if (q) params.q = q;
    if (status !== ALL) params.status = status;

    try {
      const res = await api.get<{ data: Paginated<User> }>('/admin/users', { params });
      const rowsData = res.data.data.rows;
      L.ok('LIST USERS — RESPONSE', { status: res.status, count: rowsData.length });
      setRows(rowsData);
    } catch (e: any) {
      L.err('LIST USERS — FAILED', { message: e?.message });
      toast.show('Error', getErrMsg(e), 'error');
    } finally {
      setLoading(false); L.div();
    }
  }, [q, status, toast]);

  useEffect(() => { load(); }, [status]);

  const openStatusChange = (user: any, newStatus: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED') => {
    setStatusChangeTarget(user);
    setStatusChangeNewStatus(newStatus);
  };

  const viewDetails = async (id: string) => {
    try {
      const res = await api.get(`/admin/users/${id}/details`);
      setSelectedUser(res.data.data);
    } catch (e: any) {
      toast.show('Error', getErrMsg(e), 'error');
    }
  };

  const openWalletAdjust = (user: any, balance: number) => {
    setWalletAdjustTarget(user);
    setWalletAdjustBalance(balance);
  };

  const refreshUserDetails = async () => {
    if (selectedUser?.user?._id) await viewDetails(selectedUser.user._id);
    load();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    withPin(async () => {
      setDeleting(true);
      try {
        await api.delete(`/admin/users/${deleteTarget._id}`);
        toast.show('Deleted', `${deleteTarget.fullName} deleted successfully`, 'success');
        setDeleteTarget(null);
        load();
      } catch (e: any) {
        toast.show('Error', getErrMsg(e), 'error');
      } finally {
        setDeleting(false);
      }
    });
  };

  const columns: Column<User>[] = [
    {
      key: 'fullName', label: 'Name & ID',
      render: (u: any) => (
        <div className="flex items-center gap-3">
          <UserAvatar user={u} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 text-sm truncate">{u.fullName}</p>
            <p className="text-[11px] font-mono text-slate-500 mt-0.5">{u.userId}</p>
            {u.isAdmin && (
              <span className="inline-flex items-center gap-1 mt-1 text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                <Shield className="w-2.5 h-2.5" /> {u.adminRole}
              </span>
            )}
          </div>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone', render: (u) => <span className="text-sm text-slate-700 font-mono">{u.phone}</span> },
    { key: 'location', label: 'Country', render: (u) => <TableCountryCell user={u as any} /> },
    {
      key: 'balance',
      label: 'Balance',
      render: (u: any) => {
        const balance = u.wallet?.availableBalance ?? u.availableBalance ?? u.balance ?? 0;
        return (
          <div className="flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span className={`font-bold text-sm tracking-tight ${
              balance > 0 ? 'text-emerald-700' : 'text-slate-700'
            }`}>
              {formatBDT(balance)}
            </span>
          </div>
        );
      },
    },
    { key: 'status', label: 'Status', render: (u) => <Badge color={statusColor[u.status]}>{u.status}</Badge> },
    { key: 'kycStatus', label: 'KYC', render: (u) => <Badge color={u.kycStatus === 'VERIFIED' ? 'green' : 'yellow'}>{u.kycStatus}</Badge> },
    { key: 'createdAt', label: 'Joined', render: (u) => <span className="text-xs text-slate-700 font-medium">{formatDateTime(u.createdAt)}</span> },
    {
      key: 'actions', label: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" className="h-8 text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300" onClick={() => viewDetails(u._id)}>
            <Eye className="w-3.5 h-3.5 mr-1" /> View
          </Button>
          <Select onValueChange={(v: any) => openStatusChange(u, v)}>
            <SelectTrigger className="w-20 h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Activate</SelectItem>
              <SelectItem value="SUSPENDED">Suspend</SelectItem>
              <SelectItem value="BLOCKED">Block</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300" onClick={() => setDeleteTarget(u)}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const { register: regLoc, lastLogin: lastLoginLoc } = pickUserLocations(selectedUser?.user);
  const isSameLocation = regLoc && lastLoginLoc && regLoc.lat === lastLoginLoc.lat && regLoc.lng === lastLoginLoc.lng;
  const currentUserBalance = selectedUser?.wallet?.availableBalance ?? 0;
  const isSelectedUserAdmin = !!selectedUser?.adminInfo;
  const selectedAdminId = selectedUser?.adminInfo?.adminId;
  const selectedAdminRole = selectedUser?.adminInfo?.role;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600" />
        <div className="p-5 flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                <UsersIcon className="w-4.5 h-4.5 text-blue-600" strokeWidth={2.2} />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900 tracking-tight">User Management</h1>
                <p className="text-xs text-slate-500 mt-0.5">Manage users, view locations, control access</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <StatPill icon={UsersIcon} label="Total" value={rows.length} tone="blue" />
            <StatPill icon={TrendingUp} label="Active" value={rows.filter((u) => u.status === 'ACTIVE').length} tone="emerald" />
            <StatPill icon={AlertCircle} label="Blocked" value={rows.filter((u) => u.status === 'BLOCKED').length} tone="rose" />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl bg-white border border-slate-200 shadow-sm p-3">
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <Input placeholder="Search by name, phone, or user ID..." className="pl-9 pr-9 h-10 border-slate-200 focus:border-blue-400 focus:ring-blue-100"
              value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(); }} />
            {q && (
              <button onClick={() => setQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none z-10" />
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-44 h-10 pl-9 border-slate-200 focus:border-blue-400"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
                <SelectItem value="BLOCKED">Blocked</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={load} className="h-10 bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
            <Search className="w-3.5 h-3.5 mr-1.5" /> Search
          </Button>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <DataTable columns={columns} rows={rows} loading={loading} rowKey={(u) => u._id} emptyText="No users found" />
      </div>

      {/* User Details Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(o) => !o && setSelectedUser(null)}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto p-0 gap-0 border-0 rounded-2xl shadow-2xl">
          {selectedUser && (
            <>
              <div className="relative bg-slate-900 px-6 py-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="text-[10px] font-semibold tracking-[0.15em] text-slate-300 uppercase mb-3">User Profile</DialogTitle>
                    <div className="flex items-center gap-3.5">
                      <UserAvatar user={selectedUser.user} size="lg" dark />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-lg text-white leading-tight truncate tracking-tight">{selectedUser.user.fullName}</h3>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="text-[10.5px] font-mono text-white bg-white/10 px-2 py-0.5 rounded">{selectedUser.user.userId}</span>
                          <Badge color={selectedUser.user.kycStatus === 'VERIFIED' ? 'green' : 'yellow'}>{selectedUser.user.kycStatus}</Badge>
                          <Badge color={statusColor[selectedUser.user.status]}>{selectedUser.user.status}</Badge>
                          {isSelectedUserAdmin && (
                            <Badge color="blue"><Shield className="w-2.5 h-2.5 inline mr-1" />{selectedUser.adminInfo.role}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {isSelectedUserAdmin ? (
                    <Button onClick={() => setDemoteAdminTarget(selectedUser.user)}
                      className="ml-2 h-9 px-3 bg-gradient-to-br from-slate-700 to-slate-900 hover:from-slate-800 hover:to-black text-white text-xs font-bold shadow-lg border-0 transition-all active:scale-[0.98] flex-shrink-0">
                      <ShieldOff className="w-4 h-4 mr-1.5" strokeWidth={2.4} /> Demote
                    </Button>
                  ) : (
                    <Button onClick={() => setMakeAdminTarget(selectedUser.user)}
                      className="ml-2 h-9 px-3 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold shadow-lg shadow-amber-500/30 border-0 transition-all active:scale-[0.98] flex-shrink-0">
                      <Shield className="w-4 h-4 mr-1.5" strokeWidth={2.4} /> Make Admin
                    </Button>
                  )}
                </div>
              </div>

              <div className="px-6 py-6 space-y-6 bg-slate-50">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Phone</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 font-mono">{selectedUser.user.phone}</p>
                  </div>
                  <div className="rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-4 relative">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">Balance</p>
                      <button onClick={() => openWalletAdjust(selectedUser.user, currentUserBalance)}
                        className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[9.5px] font-bold uppercase tracking-wider transition-colors shadow-sm">
                        <Sparkles className="w-2.5 h-2.5" /> Adjust
                      </button>
                    </div>
                    <p className="text-lg font-bold text-emerald-800 tracking-tight">{formatBDT(currentUserBalance)}</p>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">KYC Status</p>
                    </div>
                    <Badge color={selectedUser.user.kycStatus === 'VERIFIED' ? 'green' : 'yellow'}>{selectedUser.user.kycStatus}</Badge>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Joined</p>
                    </div>
                    <p className="text-xs font-medium text-slate-700 leading-tight">{formatDateTime(selectedUser.user.createdAt)}</p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <h4 className="text-sm font-semibold text-slate-900">Location & Country</h4>
                    <span className="text-[10px] text-slate-400 ml-auto">GPS / IP</span>
                  </div>
                  {isSameLocation ? (
                    <CountryCard title="User Country" subtitle="Register & Login — same location" location={regLoc} variant="primary" />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <CountryCard title="Register" subtitle="At registration" location={regLoc} variant="primary" />
                      <CountryCard title="Last Login" subtitle="Most recent" location={lastLoginLoc} variant="muted" />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <ArrowRightLeft className="w-4 h-4 text-blue-600" />
                    <h4 className="text-sm font-semibold text-slate-900">Recent Transactions</h4>
                    <span className="text-[10px] text-slate-400 ml-auto">{selectedUser.transactions.length} records</span>
                  </div>
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {selectedUser.transactions.length === 0 ? (
                      <div className="text-center py-10 bg-white rounded-lg border border-slate-200">
                        <ArrowRightLeft className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                        <p className="text-xs text-slate-400">No transactions yet</p>
                      </div>
                    ) : (
                      selectedUser.transactions.map((txn: any) => {
                        const isSent = txn.senderId?._id === selectedUser.user._id;
                        const otherPerson = isSent ? txn.receiverId?.fullName : txn.senderId?.fullName;
                        return (
                          <div key={txn._id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 hover:border-slate-300 transition-colors">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${isSent ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                <ArrowRightLeft className="w-4 h-4" strokeWidth={2.2} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-xs text-slate-900 truncate">
                                  {isSent ? 'Sent to' : 'Received from'} <span className="text-slate-900">{otherPerson || 'System'}</span>
                                </p>
                                <p className="text-[10.5px] text-slate-400 mt-0.5">{formatDateTime(txn.createdAt)}</p>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0 ml-2">
                              <p className={`font-semibold text-sm tracking-tight ${isSent ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {isSent ? '−' : '+'}{formatBDT(txn.amount)}
                              </p>
                              <Badge color={txn.status === 'COMPLETED' ? 'green' : 'yellow'}>{txn.status}</Badge>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <WalletAdjustDialog open={!!walletAdjustTarget} onClose={() => setWalletAdjustTarget(null)}
        user={walletAdjustTarget} currentBalance={walletAdjustBalance}
        onSuccess={refreshUserDetails} withPin={withPin} toast={toast} />

      <StatusChangeDialog open={!!statusChangeTarget} onClose={() => setStatusChangeTarget(null)}
        user={statusChangeTarget} newStatus={statusChangeNewStatus}
        onSuccess={load} withPin={withPin} toast={toast} />

      <MakeAdminDialog open={!!makeAdminTarget} onClose={() => setMakeAdminTarget(null)}
        user={makeAdminTarget} onSuccess={refreshUserDetails} withPin={withPin} toast={toast} />

      <DemoteAdminDialog open={!!demoteAdminTarget} onClose={() => setDemoteAdminTarget(null)}
        user={demoteAdminTarget} adminId={selectedAdminId || ''}
        adminRole={selectedAdminRole}
        onSuccess={refreshUserDetails} withPin={withPin} toast={toast} />

      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && !deleting && setDeleteTarget(null)}>
        <DialogContent className="max-w-md p-0 gap-0 border-0 overflow-hidden rounded-2xl shadow-2xl">
          <div className="bg-red-600 px-6 py-5">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-white" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-base font-semibold text-white tracking-tight">Delete user permanently?</DialogTitle>
                <p className="text-[11.5px] text-white/85 mt-1 leading-relaxed">This action cannot be undone.</p>
              </div>
            </div>
          </div>
          <div className="p-5 bg-white space-y-4">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
              <p className="text-xs text-rose-800 leading-relaxed">
                <strong>{deleteTarget?.fullName}</strong> ({deleteTarget?.phone}) will be permanently removed from the system, including all associated data.
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1 h-11" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button onClick={confirmDelete} disabled={deleting}
                className="flex-1 h-11 bg-gradient-to-br from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-bold">
                {deleting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting…</> : <><Trash2 className="w-4 h-4 mr-1.5" />Delete</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}