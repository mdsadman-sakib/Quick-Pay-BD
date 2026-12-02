// app/home/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User, Wallet, Bell, Eye, EyeOff, ChevronRight,
  ArrowUpRight, ArrowDownLeft, ShieldCheck,
  AlertTriangle, XCircle, PlusCircle, KeyRound, Lock, LogOut,
  Phone, CheckCircle2, Receipt, Smartphone, Search,
  Send, Banknote, CreditCard, History, Home, UserCircle,
  Headphones, X, ArrowRight, Gift, TrendingUp, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { Bkash, Nagad, Rocket, Upay, Tap } from 'react-bangla-pay-icons';

import { AddMoneyModal } from '@/components/shared/AddMoneyModal';
import { ServiceModal } from '@/components/shared/ServiceModal';
import { DrivePackModal } from '@/components/shared/DrivePackModal';
import { RechargeModal } from '@/components/shared/RechargeModal';
import { PayBillModal } from '@/components/shared/PayBillModal';
import { BankingModal } from '@/components/shared/BankingModal';
import { EcommerceModal } from '@/components/shared/EcommerceModal';
import { MobileBankingModal } from '@/components/shared/MobileBankingModal';

import { getAdmin } from '@/components/lib/auth';
import { api } from '@/components/lib/api';
import { formatBDT } from '@/components/lib/format';

const MIN_SEND_AMOUNT = 50;

// bKash exact colors
const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';
const BKASH_DARK = '#8B0A43';

// ═══════════════════════════════════════════════════════
// SERVICE ICONS
// ═══════════════════════════════════════════════════════
const AddMoneyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-add-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#34D399" /><stop offset="1" stopColor="#059669" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-add-g)" />
    <path d="M28 46c0-4.4 3.6-8 8-8h56c4.4 0 8 3.6 8 8v36c0 4.4-3.6 8-8 8H36c-4.4 0-8-3.6-8-8V46z" fill="#FFFFFF" fillOpacity="0.96" />
    <path d="M28 56h72" stroke="#A7F3D0" strokeWidth="4" strokeLinecap="round" />
    <rect x="82" y="66" width="18" height="12" rx="3" fill="#D1FAE5" /><circle cx="91" cy="72" r="2" fill="#059669" />
    <circle cx="92" cy="36" r="18" fill="#FFFFFF" /><path d="M92 28v16M84 36h16" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
  </svg>
);
const SendMoneyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-send-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FB7185" /><stop offset="1" stopColor="#E11D48" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-send-g)" />
    <path d="M24 64L108 28L88 104L66 78L24 64Z" fill="#FFFFFF" fillOpacity="0.97" />
    <path d="M66 78L108 28" stroke="#BE123C" strokeWidth="3" strokeLinejoin="round" />
    <path d="M66 78L72 98" stroke="#BE123C" strokeWidth="3" strokeLinecap="round" />
    <circle cx="104" cy="98" r="7" fill="#FBBF24" /><circle cx="22" cy="44" r="4.5" fill="#FBBF24" opacity="0.9" />
  </svg>
);
const DrivePackIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-drive-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FCD34D" /><stop offset="1" stopColor="#D97706" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-drive-g)" />
    <path d="M30 38c0-3.3 2.7-6 6-6h22l10 10h24c3.3 0 6 2.7 6 6v44c0 3.3-2.7 6-6 6H36c-3.3 0-6-2.7-6-6V38z" fill="#FFFFFF" fillOpacity="0.97" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
    <path d="M30 48h68" stroke="#FCD34D" strokeWidth="4" strokeLinecap="round" />
    <rect x="46" y="62" width="36" height="28" rx="4" fill="#FCD34D" />
  </svg>
);
const RechargeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs>
      <linearGradient id="icon-recharge-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#60A5FA" /><stop offset="1" stopColor="#1E40AF" /></linearGradient>
      <linearGradient id="icon-recharge-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FEF08A" /><stop offset="1" stopColor="#F59E0B" /></linearGradient>
    </defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-recharge-g)" />
    <rect x="38" y="20" width="52" height="88" rx="12" fill="#FFFFFF" fillOpacity="0.97" />
    <rect x="44" y="32" width="40" height="62" rx="4" fill="#DBEAFE" />
    <circle cx="64" cy="102" r="3.5" fill="#1E40AF" />
    <path d="M70 40l-18 32h14l-4 28 22-36H68V40z" fill="url(#icon-recharge-b)" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
const PayBillIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-bill-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5EEAD4" /><stop offset="1" stopColor="#0F766E" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-bill-g)" />
    <path d="M36 24h56c2.2 0 4 1.8 4 4v74l-10.7-6-10.7 6-10.7-6-10.7 6-10.7-6-10.6 6V28c0-2.2 1.8-4 4-4z" fill="#FFFFFF" fillOpacity="0.97" stroke="#115E59" strokeWidth="2" strokeLinejoin="round" />
    <path d="M48 44h32M48 56h32M48 68h18" stroke="#5EEAD4" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="92" cy="92" r="20" fill="#10B981" stroke="#FFFFFF" strokeWidth="4" />
    <path d="M83 92l6 6 12-12" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const BankingIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-bank-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#818CF8" /><stop offset="1" stopColor="#4338CA" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-bank-g)" />
    <path d="M64 20L22 44v8h84v-8L64 20z" fill="#FFFFFF" fillOpacity="0.97" stroke="#3730A3" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M64 28l-4 12h8l-4 10" stroke="#FBBF24" strokeWidth="3" strokeLinejoin="round" fill="none" />
    <rect x="34" y="64" width="12" height="32" fill="#FFFFFF" />
    <rect x="52" y="64" width="12" height="32" fill="#FFFFFF" />
    <rect x="70" y="64" width="12" height="32" fill="#FFFFFF" />
    <rect x="88" y="64" width="12" height="32" fill="#FFFFFF" />
    <rect x="26" y="98" width="76" height="9" rx="3" fill="#C7D2FE" stroke="#3730A3" strokeWidth="2" />
  </svg>
);
const AkashBillIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-akash-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C084FC" /><stop offset="1" stopColor="#6D28D9" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-akash-g)" />
    <g transform="rotate(-30 64 64)">
      <rect x="52" y="52" width="24" height="24" rx="5" fill="#FFFFFF" fillOpacity="0.97" stroke="#6D28D9" strokeWidth="2.5" />
      <circle cx="64" cy="64" r="5" fill="#7C3AED" />
      <rect x="28" y="56" width="20" height="16" rx="3" fill="#E9D5FF" stroke="#6D28D9" strokeWidth="2" />
      <rect x="80" y="56" width="20" height="16" rx="3" fill="#E9D5FF" stroke="#6D28D9" strokeWidth="2" />
    </g>
  </svg>
);
const EcommerceIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-ecom-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F9A8D4" /><stop offset="1" stopColor="#BE185D" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-ecom-g)" />
    <path d="M30 46h68l-6 58c-.3 2.6-2.4 4.5-5 4.5H41c-2.6 0-4.7-1.9-5-4.5L30 46z" fill="#FFFFFF" fillOpacity="0.97" stroke="#9D174D" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M46 46v-6a18 18 0 0 1 36 0v6" stroke="#9D174D" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="52" cy="78" r="4" fill="#F472B6" /><circle cx="76" cy="78" r="4" fill="#F472B6" />
    <path d="M52 86c0 5 5 9 12 9s12-4 12-9" stroke="#F472B6" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);
const MCashIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-mcash-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBBF24" /><stop offset="1" stopColor="#B45309" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-mcash-g)" />
    <circle cx="64" cy="64" r="36" fill="#FFFFFF" fillOpacity="0.97" stroke="#78350F" strokeWidth="2.5" />
    <path d="M64 40v4c-9 0-14 4-14 11s6 9 14 11 14 4 14 11-5 11-14 11v4" stroke="#B45309" strokeWidth="4.5" strokeLinecap="round" fill="none" />
  </svg>
);
const SureCashIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
    <defs><linearGradient id="icon-sure-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6EE7B7" /><stop offset="1" stopColor="#047857" /></linearGradient></defs>
    <rect width="128" height="128" rx="32" fill="url(#icon-sure-g)" />
    <path d="M64 22l32 11v28c0 22-15 34-32 45-17-11-32-23-32-45V33l32-11z" fill="#FFFFFF" fillOpacity="0.97" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M48 64l11 11 21-21" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

type Service = { id: string; name: string; bg: string; SvgIcon: ({ className }: { className?: string }) => React.ReactElement; };

const SERVICES: Service[] = [
  { id: 'Send Money', name: 'Send Money', SvgIcon: SendMoneyIcon, bg: 'bg-rose-50' },
  { id: 'Add Money', name: 'Add Money', SvgIcon: AddMoneyIcon, bg: 'bg-emerald-50' },
  { id: 'Recharge', name: 'Mobile Recharge', SvgIcon: RechargeIcon, bg: 'bg-blue-50' },
  { id: 'Pay Bill', name: 'Pay Bill', SvgIcon: PayBillIcon, bg: 'bg-teal-50' },
  { id: 'Banking', name: 'Banking', SvgIcon: BankingIcon, bg: 'bg-indigo-50' },
  { id: 'Drive Pack', name: 'Drive Pack', SvgIcon: DrivePackIcon, bg: 'bg-amber-50' },
  { id: 'Akash Bill', name: 'Akash Bill', SvgIcon: AkashBillIcon, bg: 'bg-purple-50' },
  { id: 'E-commerce', name: 'E-commerce', SvgIcon: EcommerceIcon, bg: 'bg-pink-50' },
];

type Provider = { name: string; bg: string; SvgIcon: React.ComponentType<{ className?: string }>; };

const MOBILE_BANKING: Provider[] = [
  { name: 'bKash', bg: 'bg-pink-50', SvgIcon: Bkash },
  { name: 'Nagad', bg: 'bg-orange-50', SvgIcon: Nagad },
  { name: 'Rocket', bg: 'bg-purple-50', SvgIcon: Rocket },
  { name: 'Upay', bg: 'bg-sky-50', SvgIcon: Upay },
  { name: 'MCash', bg: 'bg-amber-50', SvgIcon: MCashIcon },
  { name: 'SureCash', bg: 'bg-emerald-50', SvgIcon: SureCashIcon },
  { name: 'Tap', bg: 'bg-teal-50', SvgIcon: Tap },
];

// ═══════════════════════════════════════════════════════
// INSUFFICIENT BALANCE DIALOG
// ═══════════════════════════════════════════════════════
function InsufficientBalanceDialog({ open, onClose, onAddMoney, currentBalance, attemptedAmount, serviceName }: {
  open: boolean; onClose: () => void; onAddMoney: () => void;
  currentBalance: number; attemptedAmount?: number; serviceName?: string;
}) {
  if (!open) return null;
  const balanceTaka = currentBalance / 100;
  const attemptTaka = attemptedAmount ? attemptedAmount / 100 : 0;
  const shortageTaka = attemptTaka > balanceTaka ? attemptTaka - balanceTaka : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <XCircle className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Insufficient Balance</h3>
          <p className="text-[12px] text-white/90 mt-1">আপনার একাউন্টে পর্যাপ্ত টাকা নেই</p>
        </div>
        <div className="p-5">
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 mb-4">
            <div className="flex items-center justify-between py-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Balance</span>
              <span className="text-[14px] font-bold text-slate-800">{formatBDT(balanceTaka)}</span>
            </div>
            {attemptTaka > 0 && (<>
              <div className="h-px bg-rose-200/50 my-1" />
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Required</span>
                <span className="text-[14px] font-bold text-rose-600">{formatBDT(attemptTaka)}</span>
              </div>
              <div className="h-px bg-rose-200/50 my-1" />
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Shortage</span>
                <span className="text-[14px] font-bold text-rose-700">−{formatBDT(shortageTaka)}</span>
              </div>
            </>)}
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" strokeWidth={2.4} />
            <p className="text-[12px] text-amber-900 leading-relaxed font-medium">
              {serviceName ? `${serviceName} করতে হলে আগে টাকা যোগ করুন।` : 'টাকা পাঠানোর আগে টাকা যোগ করুন।'}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] active:scale-95 transition-transform">Cancel</button>
            <button onClick={onAddMoney} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] active:scale-95 transition-transform flex items-center justify-center gap-1.5" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
              <PlusCircle className="w-4 h-4" strokeWidth={2.5} /> Add Money
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// SEARCH MODAL
// ═══════════════════════════════════════════════════════
function SearchModal({ open, onClose, contacts, onSelect }: { open: boolean; onClose: () => void; contacts: any[]; onSelect: (c: any) => void; }) {
  const [query, setQuery] = useState('');
  if (!open) return null;

  const filtered = contacts.filter(c =>
    c.name?.toLowerCase().includes(query.toLowerCase()) ||
    c.number?.includes(query)
  );

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md mx-auto bg-white min-h-[100dvh]">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-slate-400" />
            <input autoFocus type="text" placeholder="Search by name or number..." value={query} onChange={(e) => setQuery(e.target.value)}
              className="flex-1 h-10 text-[15px] font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent" />
            <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
            {query ? `${filtered.length} results` : 'Recent contacts'}
          </p>
          <div className="space-y-1">
            {filtered.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">No contacts found</p>
              </div>
            ) : filtered.map((c: any) => (
              <button key={c._id} onClick={() => { onSelect(c); onClose(); }} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-left">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-bold text-slate-900 truncate">{c.name}</p>
                  <p className="text-[12px] text-slate-500 font-mono">{c.number}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// NOTIFICATIONS MODAL
// ═══════════════════════════════════════════════════════
function NotificationsModal({ open, onClose }: { open: boolean; onClose: () => void; }) {
  if (!open) return null;

  const notifications = [
    { id: 1, type: 'success', title: 'Money Received', body: 'You received ৳500 from Karim', time: '2 min ago', unread: true },
    { id: 2, type: 'info', title: 'Bill Payment', body: 'Your DESCO bill payment was successful', time: '1 hour ago', unread: true },
    { id: 3, type: 'warning', title: 'Add Money Pending', body: 'Your ৳1000 request is under review', time: '3 hours ago', unread: false },
    { id: 4, type: 'success', title: 'Cashback Earned', body: 'You earned ৳50 cashback on recharge', time: 'Yesterday', unread: false },
  ];

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md mx-auto bg-white min-h-[100dvh]">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-slate-900">Notifications</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
            <X className="w-4 h-4 text-slate-600" />
          </button>
        </div>
        <div className="p-4 space-y-2">
          {notifications.map((n) => (
            <div key={n.id} className={`p-4 rounded-2xl border ${n.unread ? 'bg-pink-50/50 border-pink-100' : 'bg-white border-slate-100'}`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  n.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                  n.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                  'bg-pink-100 text-pink-600'
                }`}>
                  {n.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
                   n.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> :
                   <Bell className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-bold text-slate-900">{n.title}</p>
                    {n.unread && <span className="w-2 h-2 rounded-full bg-pink-500 flex-shrink-0 mt-1.5" />}
                  </div>
                  <p className="text-[12px] text-slate-600 mt-0.5 leading-relaxed">{n.body}</p>
                  <p className="text-[10px] text-slate-400 mt-1.5 font-medium">{n.time}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// PIN CHANGE MODAL
// ═══════════════════════════════════════════════════════
function PinChangeModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (isOpen) { setCurrentPin(''); setNewPin(''); setConfirmPin(''); setError(''); setSuccess(false); setLoading(false); } }, [isOpen]);
  if (!isOpen) return null;

  const handleSubmit = async () => {
    setError('');
    if (!/^\d{4,6}$/.test(currentPin)) return setError('Current PIN must be 4-6 digits');
    if (!/^\d{4,6}$/.test(newPin)) return setError('New PIN must be 4-6 digits');
    if (newPin !== confirmPin) return setError('New PIN and confirm PIN do not match');
    if (newPin === currentPin) return setError('New PIN must be different from current PIN');
    try { setLoading(true); await api.post('/auth/change-pin', { currentPin, newPin }); setSuccess(true); }
    catch (err: any) { setError(err?.response?.data?.message || 'Failed to change PIN. Try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <KeyRound className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Change PIN</h3>
          <p className="text-[12px] text-white/85 mt-1">আপনার পিন পরিবর্তন করুন</p>
        </div>
        {success ? (
          <div className="p-6 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" strokeWidth={2.2} />
            </div>
            <h4 className="text-base font-bold text-slate-800 mb-1">PIN Changed</h4>
            <p className="text-[12px] text-slate-500 mb-6">আপনার নতুন পিন সেট হয়েছে।</p>
            <button onClick={onClose} className="w-full h-11 rounded-xl text-white font-bold text-[13px]" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>Done</button>
          </div>
        ) : (
          <div className="p-5 space-y-3">
            {['Current PIN', 'New PIN', 'Confirm New PIN'].map((label, i) => (
              <div key={i}>
                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">{label}</label>
                <input type="password" inputMode="numeric" maxLength={6}
                  value={i === 0 ? currentPin : i === 1 ? newPin : confirmPin}
                  onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); if (i === 0) setCurrentPin(v); else if (i === 1) setNewPin(v); else setConfirmPin(v); }}
                  placeholder="••••"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-[15px] font-bold tracking-widest text-slate-800 focus:outline-none focus:ring-2 focus:border-pink-500 focus:ring-pink-500/20" />
              </div>
            ))}
            {error && <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5"><p className="text-[11.5px] text-rose-800 font-semibold">{error}</p></div>}
            <div className="flex gap-2 pt-2">
              <button onClick={onClose} disabled={loading} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] disabled:opacity-50">Cancel</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] disabled:opacity-60" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>{loading ? 'Saving...' : 'Update'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// PASSWORD CHANGE MODAL
// ═══════════════════════════════════════════════════════
function PasswordChangeModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) { setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); setShowCurrent(false); setShowNew(false); setShowConfirm(false); setError(''); setSuccess(false); setLoading(false); }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setError('');
    if (currentPassword.length < 6) return setError('Current password must be at least 6 characters');
    if (newPassword.length < 8) return setError('New password must be at least 8 characters');
    if (newPassword !== confirmPassword) return setError('New passwords do not match');
    if (newPassword === currentPassword) return setError('New password must be different from current password');
    try { setLoading(true); await api.post('/auth/change-password', { currentPassword, newPassword }); setSuccess(true); }
    catch (err: any) { setError(err?.response?.data?.message || 'Failed to change password. Try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <Lock className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Change Password</h3>
          <p className="text-[12px] text-white/85 mt-1">আপনার পাসওয়ার্ড পরিবর্তন করুন</p>
        </div>
        {success ? (
          <div className="p-6 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" strokeWidth={2.2} />
            </div>
            <h4 className="text-base font-bold text-slate-800 mb-1">Password Changed</h4>
            <p className="text-[12px] text-slate-500 mb-6">আপনার নতুন পাসওয়ার্ড সেট হয়েছে।</p>
            <button onClick={onClose} className="w-full h-11 rounded-xl text-white font-bold text-[13px]" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>Done</button>
          </div>
        ) : (
          <div className="p-5 space-y-3">
            {[
              { label: 'Current Password', value: currentPassword, set: setCurrentPassword, show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
              { label: 'New Password', value: newPassword, set: setNewPassword, show: showNew, toggle: () => setShowNew(!showNew) },
              { label: 'Confirm New Password', value: confirmPassword, set: setConfirmPassword, show: showConfirm, toggle: () => setShowConfirm(!showConfirm) },
            ].map((f, i) => (
              <div key={i}>
                <label className="text-[11px] font-bold text-slate-500 mb-1.5 block">{f.label}</label>
                <div className="relative">
                  <input type={f.show ? 'text' : 'password'} value={f.value} onChange={(e) => f.set(e.target.value)}
                    placeholder={i === 0 ? 'Enter current password' : i === 1 ? 'Min 8 characters' : 'Re-type new password'}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 pr-12 text-[14px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:border-pink-500 focus:ring-pink-500/20" />
                  <button type="button" onClick={f.toggle} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                    {f.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
            {error && <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5"><p className="text-[11.5px] text-rose-800 font-semibold">{error}</p></div>}
            <div className="flex gap-2 pt-2">
              <button onClick={onClose} disabled={loading} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] disabled:opacity-50">Cancel</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] disabled:opacity-60" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>{loading ? 'Saving...' : 'Update'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// LOGOUT MODAL
// ═══════════════════════════════════════════════════════
function LogoutConfirmModal({ isOpen, onClose, onConfirm, loading }: { isOpen: boolean; onClose: () => void; onConfirm: () => void; loading?: boolean; }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="relative p-6 pb-8 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/20 ring-1 ring-white/30 flex items-center justify-center mb-3">
            <LogOut className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-lg font-bold text-white">Log Out?</h3>
          <p className="text-[12px] text-white/90 mt-1">আপনি কি লগ আউট করতে চান?</p>
        </div>
        <div className="p-5">
          <p className="text-[13px] text-slate-600 leading-relaxed mb-4 text-center">আবার ব্যবহার করতে হলে নতুন করে লগইন করতে হবে।</p>
          <div className="flex gap-2">
            <button onClick={onClose} disabled={loading} className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[13px] disabled:opacity-50">Stay</button>
            <button onClick={onConfirm} disabled={loading} className="flex-1 h-11 rounded-xl text-white font-bold text-[13px] disabled:opacity-60 flex items-center justify-center gap-1.5" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
              <LogOut className="w-4 h-4" strokeWidth={2.5} />{loading ? 'Logging...' : 'Log Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// MAIN HOME PAGE COMPONENT
// ═══════════════════════════════════════════════════════
export default function HomePage() {
  const router = useRouter();
  
  // ── PIN & NOTICE STATE ──
  const [step, setStep] = useState<'pin' | 'notice' | 'confirmed'>('pin');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const pinRef = useRef<HTMLInputElement>(null);
  const CORRECT_PIN = '1234';

  // ── DASHBOARD STATE ──
  const [wallet, setWallet] = useState<any>({ availableBalance: 0 });
  const [contacts, setContacts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [showBalance, setShowBalance] = useState(true);
  const [loading, setLoading] = useState(true);

  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isDrivePackOpen, setIsDrivePackOpen] = useState(false);
  const [isRechargeOpen, setIsRechargeOpen] = useState(false);
  const [isPayBillOpen, setIsPayBillOpen] = useState(false);
  const [isBankingOpen, setIsBankingOpen] = useState(false);
  const [isEcommerceOpen, setIsEcommerceOpen] = useState(false);
  const [isMobileBankingOpen, setIsMobileBankingOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [isPinChangeOpen, setIsPinChangeOpen] = useState(false);
  const [isPasswordChangeOpen, setIsPasswordChangeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [showInsufficientDialog, setShowInsufficientDialog] = useState(false);
  const [attemptedService, setAttemptedService] = useState<string>('');
  const [attemptedAmount, setAttemptedAmount] = useState<number | undefined>(undefined);

  const [activeService, setActiveService] = useState('Send Money');
  const [activeProvider, setActiveProvider] = useState('bKash');

  const user = getAdmin();

  // ── পেজ রিফ্রেশ হলে স্টেট চেক ──
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedStep = sessionStorage.getItem('home_gate_step');
      if (savedStep === 'confirmed') setStep('confirmed');
      else if (savedStep === 'notice') setStep('notice');
      else setStep('pin');
    }
  }, []);

  // ── অটো-সাবমিট লজিক ──
  useEffect(() => {
    if (pin.length === 4) {
      if (pin === CORRECT_PIN) {
        setPinError('');
        setTimeout(() => {
          setStep('notice');
          sessionStorage.setItem('home_gate_step', 'notice');
        }, 300);
      } else {
        setPinError('ভুল পিন! আবার চেষ্টা করুন।');
        setTimeout(() => setPin(''), 500);
      }
    }
  }, [pin]);

  const handleContinue = () => {
    setStep('confirmed');
    sessionStorage.setItem('home_gate_step', 'confirmed');
  };

  // ── ড্যাশবোর্ড ডাটা লোড ──
  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/wallet');
      if (res.data?.data) setWallet(res.data.data);
      else if (res.data?.availableBalance !== undefined) setWallet(res.data);
    } catch { setWallet({ availableBalance: 0 }); }
    finally { setLoading(false); }

    try {
      const res = await api.get('/content/contacts');
      if (res.data?.data) setContacts(res.data.data);
    } catch {}

    try {
      const res = await api.get('/transactions/my');
      if (res.data?.data) setTransactions(res.data.data);
      else if (res.data) setTransactions(res.data);
    } catch {}
  };

  useEffect(() => { 
    if (step === 'confirmed') {
      loadData(); 
    }
  }, [step]);

  const currentBalance = wallet?.availableBalance || 0;
  const hasSufficientBalance = (requiredPaisa: number = MIN_SEND_AMOUNT * 100) => currentBalance >= requiredPaisa;

  const showBalanceError = (serviceName: string, amountPaisa?: number) => {
    setAttemptedService(serviceName);
    setAttemptedAmount(amountPaisa);
    setShowInsufficientDialog(true);
  };

  const handleServiceClick = (serviceName: string) => {
    const isSendMoney = serviceName === 'Send Money';
    const isMobileBanking = ['bKash', 'Nagad', 'Rocket', 'Upay', 'MCash', 'SureCash', 'Tap'].includes(serviceName);

    if (isSendMoney || isMobileBanking) {
      if (!hasSufficientBalance(MIN_SEND_AMOUNT * 100)) {
        showBalanceError(serviceName, MIN_SEND_AMOUNT * 100);
        return;
      }
    }

    setActiveService(serviceName);

    if (serviceName === 'Add Money') setIsAddMoneyOpen(true);
    else if (serviceName === 'Drive Pack') setIsDrivePackOpen(true);
    else if (serviceName === 'Recharge') setIsRechargeOpen(true);
    else if (serviceName === 'Pay Bill' || serviceName === 'Akash Bill') setIsPayBillOpen(true);
    else if (serviceName === 'Banking') setIsBankingOpen(true);
    else if (serviceName === 'E-commerce') setIsEcommerceOpen(true);
    else if (isMobileBanking) { setActiveProvider(serviceName); setIsMobileBankingOpen(true); }
    else { setIsServiceModalOpen(true); }
  };

  const handleAddMoneyFromDialog = () => { setShowInsufficientDialog(false); setIsAddMoneyOpen(true); };
  const handleServiceSuccess = () => { loadData(); };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      try { await api.post('/auth/logout'); } catch {}
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token'); localStorage.removeItem('admin'); localStorage.removeItem('user');
      }
      setIsLogoutConfirmOpen(false); router.push('/login');
    } finally { setLogoutLoading(false); }
  };

  const userInitials = (user?.fullName || 'QP').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
  const displayBalance = currentBalance / 100;

  const recentTxns = transactions.slice(0, 3);

  // ═══════════════════════════════════════════════════════
  // RENDER: PIN SCREEN
  // ═══════════════════════════════════════════════════════
  if (step === 'pin') {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 font-sans flex items-center justify-center">
        <div className="absolute top-0 left-0 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 h-[500px] w-[500px] translate-x-1/2 translate-y-1/2 rounded-full bg-blue-600/20 blur-[120px] pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative z-10 w-full max-w-sm p-4"
        >
          <div className="w-full rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-2xl">
            <div className="mb-10 flex flex-col items-center text-center">
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/40"
              >
                <Lock size={32} strokeWidth={2.5} />
              </motion.div>
              <h1 className="text-2xl font-bold tracking-tight text-white">সিকিউর লগইন</h1>
              <p className="mt-2 text-sm text-slate-400">ডিটেলে প্রবেশ করতে ৪ ডিজিটের পিন দিন</p>
            </div>

            <div className="relative flex justify-center gap-3">
              <input
                ref={pinRef}
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 4) setPin(val);
                }}
                className="absolute inset-0 z-20 h-full w-full opacity-0 cursor-pointer"
                autoFocus
              />
              
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={pinError ? { x: [-5, 5, -5, 5, 0] } : {}}
                  transition={{ duration: 0.4 }}
                  className={`flex h-14 w-12 items-center justify-center rounded-xl border-2 text-2xl font-bold transition-all duration-300 ${
                    pinError 
                      ? 'border-red-500/50 bg-red-500/10' 
                      : pin.length > i
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                        : 'border-white/10 bg-white/5 text-slate-500'
                  }`}
                >
                  {pin.length > i ? (
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      className="h-3 w-3 rounded-full bg-emerald-400"
                    />
                  ) : (
                    <div className="h-3 w-3 rounded-full bg-slate-700/50" />
                  )}
                </motion.div>
              ))}
            </div>

            <div className="mt-6 h-6 text-center">
              {pinError && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-medium text-red-400">
                  {pinError}
                </motion.p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>256-bit এনক্রিপ্টেড সিকিউর কানেকশন</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════
  // RENDER: NOTICE SCREEN
  // ═══════════════════════════════════════════════════════
  if (step === 'notice') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-100 p-3 sm:p-6">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, type: "spring", bounce: 0.3 }}
          className="flex w-full max-w-md flex-col overflow-hidden rounded-[2rem] border border-slate-200/20 bg-white shadow-2xl max-h-[92vh]"
        >
          <div className="relative shrink-0 overflow-hidden bg-slate-900 px-6 py-6 text-center text-white">
            <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-emerald-500/30 blur-2xl"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-2 flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 backdrop-blur-md">
                <Sparkles size={14} className="text-yellow-400" />
                <span className="text-[10px] font-bold tracking-wider text-yellow-400 uppercase">Official Notice</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight">Quickpay BD</h1>
              <p className="mt-1 text-[11px] font-medium text-slate-300">Money Transfer Official এজেন্ট</p>
            </div>
          </div>

          <div className="custom-scrollbar space-y-6 overflow-y-auto p-5 text-sm text-slate-700 bg-slate-50/50">
            <div className="text-center">
              <h2 className="text-lg font-bold text-slate-800">আজকের এক্সচেঞ্জ রেট</h2>
              <p className="text-xs text-slate-500 mt-1">আসসালামু আলাইকুম 🤝</p>
            </div>

            <div className="grid gap-2">
              {[
                { name: 'সাইপ্রাস ১ লিরা', rate: '৩.৫০', flag: '🇨🇾' },
                { name: 'সৌদি ১ রিয়াল', rate: '৩৭.৯৫', flag: '🇸🇦' },
                { name: 'দুবাই ১ দিরহাম', rate: '৩৫.৭০', flag: '🇦🇪' },
                { name: 'লিবিয়া ১ দিনার', rate: '১৯.৭০', flag: '🇱🇾' },
                { name: 'কাতার ১ দিরহাম', rate: '৩৬.০০', flag: '🇶🇦' },
                { name: 'মালয়েশিয়া ১ রিঙ্গিত', rate: '৩৪.৬২', flag: '🇲🇾' },
                { name: 'ওমান ১ রিয়াল', rate: '৩৩২.৯০', flag: '🇴🇲' },
                { name: 'সাইপ্রাস ১ ইউরো', rate: '১৪৯.৩০', flag: '🇪🇺' },
                { name: 'সাইপ্রাস ১ পাউন্ড', rate: '১৭০.১৩', flag: '🇬🇧' },
                { name: 'মালদ্বীপ ১ রুপিয়া', rate: '৮.৫০', flag: '🇲🇻' },
              ].map((item, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={idx} 
                  className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-white p-3 shadow-sm transition-all hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{item.flag}</span>
                    <span className="text-xs font-semibold text-slate-600">{item.name}</span>
                  </div>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600 border border-emerald-100">
                    ৳ {item.rate}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center">
              <p className="rounded-full bg-red-50 border border-red-100 px-4 py-1.5 text-[11px] font-bold text-red-500 shadow-sm">
                ⏳ ১/৯/২৬ থেকে ৩০/৯/২ পর্যন্ত মেয়াদ
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 p-5 text-white shadow-lg shadow-emerald-500/20">
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-xl"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">🎁</span>
                  <h3 className="font-bold text-sm">কমিশন প্যাকেজ</h3>
                </div>
                <ul className="space-y-2 text-[11px] text-emerald-50">
                  <li className="flex items-start gap-2"><span>➡️</span> মালদ্বীপের 2000 রুপিয়া → ১০০ ক্যাশব্যাক</li>
                  <li className="flex items-start gap-2"><span>➡️</span> মালয়েশিয়া/কাতার/সৌদি:</li>
                  <li className="ml-5 flex items-start gap-2"><span>•</span> ৫০০ অ্যাড মানি → ১০০ ক্যাশব্যাক</li>
                  <li className="ml-5 flex items-start gap-2"><span>•</span> ১০০০-১৫০০ অ্যাড মানি → ১৫০ ক্যাশব্যাক</li>
                  <li className="ml-5 flex items-start gap-2"><span>•</span> ২০০০ অ্যাড মানি → ২০০ ক্যাশব্যাক</li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm">
              <div className="space-y-3 text-[11px] leading-relaxed text-slate-600">
                <p>💌 প্রিয় গ্রাহক বৃন্দ, আমাদের সকল রিচার্জ সার্ভিস দিন রাত ২৪ ঘন্টা চালু রয়েছে! 👍</p>
                <p>মাত্র ২-৩ সেকেন্ডে রিচার্জ করুন দেশের যে-কোনো প্রান্ত থেকে!</p>
                <p>💸 সঙ্গে আকর্ষণীয় কমিশন তো রয়েছেই! ‼️</p>
                <div className="rounded-lg bg-slate-50 p-3 font-medium text-slate-800 border border-slate-100 mt-2">
                  অ্যাড ব্যালেন্স চালু আছে, যার যত ব্যালেন্স প্রয়োজন তা "Add Balance" হতে অ্যাড করুন। <br/>
                  <span className="text-emerald-600 font-bold mt-1 inline-block">Demo Telecom</span>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-slate-100 bg-white p-5">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleContinue}
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-slate-900 py-4 text-sm font-semibold text-white shadow-xl shadow-slate-900/20 transition-all hover:bg-slate-800"
            >
              <span className="relative z-10">ডিটেলে প্রবেশ করুন</span>
              <ArrowRight size={18} className="relative z-10 transition-transform group-hover:translate-x-1" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════
  // RENDER: MAIN DASHBOARD (confirmed)
  // ═══════════════════════════════════════════════════════
  return (
    <div className="min-h-[100dvh] bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 min-h-[100dvh] shadow-2xl relative overflow-x-hidden flex flex-col pb-24">

        {/* ═══════ HEADER (bKash Pink) ═══════ */}
        <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-pink-300/20 blur-3xl pointer-events-none" />

          <div className="relative px-4 pt-4 pb-20">
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setIsProfileOpen(true)} className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-md">
                    <User className="w-5 h-5 text-white" strokeWidth={2.2} />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-pink-600" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-semibold text-white/80">Welcome back</p>
                  <p className="text-[14px] font-bold text-white leading-tight truncate max-w-[150px]">{user?.fullName || 'QuickPay User'}</p>
                </div>
              </button>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsSearchOpen(true)} className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform">
                  <Search className="w-4 h-4 text-white" strokeWidth={2.4} />
                </button>
                <button onClick={() => setIsNotificationsOpen(true)} className="relative w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform">
                  <Bell className="w-4 h-4 text-white" strokeWidth={2.4} />
                  <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-yellow-400 rounded-full border border-pink-600" />
                </button>
              </div>
            </div>

            {/* Balance */}
            <div className="text-center mb-2">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <p className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">Available Balance</p>
                <button onClick={() => setShowBalance(!showBalance)} className="w-5 h-5 rounded-full flex items-center justify-center">
                  {showBalance ? <Eye className="w-3.5 h-3.5 text-white/80" strokeWidth={2.4} /> : <EyeOff className="w-3.5 h-3.5 text-white/80" strokeWidth={2.4} />}
                </button>
              </div>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-[24px] font-medium text-white/90">৳</span>
                <h1 className="text-[38px] leading-none font-bold text-white">
                  {loading ? '••••' : showBalance ? displayBalance.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '••••••'}
                </h1>
              </div>
              <div className="inline-flex items-center gap-1 mt-2 bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3 h-3 text-white" strokeWidth={2.6} />
                <span className="text-[10px] font-bold text-white">Verified Account</span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════ QUICK ACTIONS (overlapping) ═══════ */}
        <div className="px-4 -mt-14 relative z-10">
          <div className="bg-white rounded-2xl p-3 shadow-lg border border-slate-100">
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'Send Money', label: 'Send Money', Icon: Send },
                { id: 'Add Money', label: 'Add Money', Icon: PlusCircle },
                { id: 'Recharge', label: 'Recharge', Icon: Smartphone },
                { id: 'Pay Bill', label: 'Pay Bill', Icon: Receipt },
              ].map((action) => (
                <button key={action.id} onClick={() => handleServiceClick(action.id)} className="flex flex-col items-center gap-2 group active:scale-95 transition-transform py-2">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                    <action.Icon className="w-6 h-6 text-white" strokeWidth={2.4} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 text-center leading-tight">{action.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ═══════ ALL SERVICES ═══════ */}
        <div className="px-4 mt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-slate-900">All Services</h2>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{SERVICES.length} Services</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="grid grid-cols-4 gap-y-5 gap-x-2">
              {SERVICES.map((s) => (
                <button key={s.id} onClick={() => handleServiceClick(s.id)} className="flex flex-col items-center gap-2 group outline-none">
                  <div className={`w-[58px] h-[58px] rounded-2xl ${s.bg} flex items-center justify-center shadow-sm group-active:scale-95 transition-transform p-2`}>
                    <s.SvgIcon className="w-full h-full" />
                  </div>
                  <span className="text-[10px] text-center font-bold text-slate-700 leading-tight">{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ═══════ MOBILE BANKING ═══════ */}
        <div className="px-4 mt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-slate-900">Mobile Banking</h2>
            <Link href="#" className="text-[11px] font-bold flex items-center gap-0.5" style={{ color: BKASH_PINK }}>
              View All <ChevronRight className="w-3 h-3" strokeWidth={3} />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {MOBILE_BANKING.map((m) => (
              <button key={m.name} onClick={() => handleServiceClick(m.name)} className="bg-white rounded-2xl p-2.5 shadow-sm border border-slate-100 active:scale-95 transition-transform">
                <div className={`w-[52px] h-[52px] mx-auto rounded-xl ${m.bg} flex items-center justify-center mb-2 p-1`}>
                  <m.SvgIcon className="w-full h-full" />
                </div>
                <p className="text-[10.5px] font-bold text-slate-700 text-center leading-tight">{m.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* ═══════ RECENT TRANSACTIONS ═══════ */}
        {recentTxns.length > 0 && (
          <div className="px-4 mt-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-slate-900">Recent Activity</h2>
              <Link href="/history" className="text-[11px] font-bold flex items-center gap-0.5" style={{ color: BKASH_PINK }}>
                View All <ChevronRight className="w-3 h-3" strokeWidth={3} />
              </Link>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-50">
              {recentTxns.map((t: any) => {
                const isCredit = t.type === 'ADD_MONEY';
                return (
                  <div key={t._id} className="flex items-center gap-3 p-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isCredit ? 'bg-emerald-50' : 'bg-pink-50'}`}>
                      {isCredit ? <ArrowDownLeft className="w-5 h-5 text-emerald-600" strokeWidth={2.4} /> : <ArrowUpRight className="w-5 h-5" style={{ color: BKASH_PINK }} strokeWidth={2.4} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-slate-900 truncate capitalize">{(t.type || '').replace(/_/g, ' ').toLowerCase()}</p>
                      <p className="text-[10.5px] text-slate-500 mt-0.5">
                        {new Date(t.createdAt).toLocaleDateString('en-BD', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <p className={`text-[14px] font-bold ${isCredit ? 'text-emerald-600' : ''}`} style={!isCredit ? { color: BKASH_PINK } : undefined}>
                      {isCredit ? '+' : '−'}৳{(t.amount / 100).toLocaleString('en-BD')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ═══════ PROMO ═══════ */}
        <div className="px-4 mt-5">
          <div className="relative overflow-hidden rounded-2xl p-4" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
            <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/10 blur-xl" />
            <div className="relative flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 mb-1">
                  <Gift className="w-3.5 h-3.5 text-yellow-300" strokeWidth={2.4} />
                  <span className="text-[9.5px] font-bold text-yellow-300 uppercase tracking-wider">Limited Time</span>
                </div>
                <h3 className="text-[14px] font-bold text-white leading-tight mb-0.5">Get 10% Cashback</h3>
                <p className="text-[10.5px] text-white/80 leading-snug">On your first mobile recharge</p>
              </div>
              <button onClick={() => handleServiceClick('Recharge')} className="flex-shrink-0 bg-yellow-400 text-[#8B0A43] text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded-lg active:scale-95 transition-transform">Claim</button>
            </div>
          </div>
        </div>

        {/* ═══════ SETTINGS ═══════ */}
        <div className="px-4 mt-5">
          <h2 className="text-[15px] font-bold text-slate-900 mb-3">Settings</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-100">
            {[
              { icon: User, label: 'Profile', sub: 'View your details', action: () => setIsProfileOpen(true) },
              { icon: KeyRound, label: 'Change PIN', sub: 'Update transaction PIN', action: () => setIsPinChangeOpen(true) },
              { icon: Lock, label: 'Change Password', sub: 'Update login password', action: () => setIsPasswordChangeOpen(true) },
              { icon: LogOut, label: 'Logout', sub: 'Sign out', action: () => setIsLogoutConfirmOpen(true) },
            ].map((item) => (
              <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 p-3.5 active:bg-slate-50 transition-colors text-left">
                <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5" style={{ color: BKASH_PINK }} strokeWidth={2.4} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-slate-900">{item.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{item.sub}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" strokeWidth={2.4} />
              </button>
            ))}
          </div>
        </div>

        {/* ═══════ FOOTER ═══════ */}
        <div className="px-4 mt-6 mb-24">
          <div className="flex flex-col items-center gap-2 py-4">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.4} />
              Secured by 256-bit SSL
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-bold text-slate-500">PCIDSS</span>
              <div className="w-px h-3 bg-slate-300" />
              <span className="text-[9px] font-bold text-slate-500">ISO 27001</span>
            </div>
          </div>
        </div>

        {/* ═══════ BOTTOM NAV ═══════ */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
          <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
            {[
              { id: 'home', label: 'Home', icon: Home, href: '/' },
              { id: 'history', label: 'History', icon: History, href: '/history' },
              { id: 'support', label: 'Support', icon: Headphones, href: '/support' },
              { id: 'profile', label: 'Profile', icon: User, href: '#' },
            ].map((item) => (
              <button key={item.id} onClick={() => { if (item.id === 'profile') setIsProfileOpen(true); else router.push(item.href); }} className="flex flex-col items-center gap-0.5 py-1.5 px-3 min-w-[60px]">
                <item.icon className="w-5 h-5" style={{ color: item.id === 'home' ? BKASH_PINK : '#94a3b8' }} strokeWidth={item.id === 'home' ? 2.6 : 2.2} />
                <span className="text-[9.5px] font-bold" style={{ color: item.id === 'home' ? BKASH_PINK : '#94a3b8' }}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ═══════ MODALS ═══════ */}
        <InsufficientBalanceDialog open={showInsufficientDialog} onClose={() => setShowInsufficientDialog(false)} onAddMoney={handleAddMoneyFromDialog} currentBalance={currentBalance} attemptedAmount={attemptedAmount} serviceName={attemptedService} />
        <SearchModal open={isSearchOpen} onClose={() => setIsSearchOpen(false)} contacts={contacts} onSelect={(c) => { setIsSearchOpen(false); setActiveService('Send Money'); setIsServiceModalOpen(true); }} />
        <NotificationsModal open={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
        <AddMoneyModal isOpen={isAddMoneyOpen} onClose={() => setIsAddMoneyOpen(false)} onSuccess={handleServiceSuccess} contacts={contacts} />
        <ServiceModal isOpen={isServiceModalOpen} onClose={() => setIsServiceModalOpen(false)} onSuccess={handleServiceSuccess} serviceName={activeService} />
        <DrivePackModal isOpen={isDrivePackOpen} onClose={() => setIsDrivePackOpen(false)} onSuccess={handleServiceSuccess} />
        <PayBillModal isOpen={isPayBillOpen} onClose={() => setIsPayBillOpen(false)} onSuccess={handleServiceSuccess} />
        <BankingModal isOpen={isBankingOpen} onClose={() => setIsBankingOpen(false)} onSuccess={handleServiceSuccess} />
        <EcommerceModal isOpen={isEcommerceOpen} onClose={() => setIsEcommerceOpen(false)} />
        <RechargeModal isOpen={isRechargeOpen} onClose={() => setIsRechargeOpen(false)} onSuccess={handleServiceSuccess} contacts={contacts} />
        <MobileBankingModal isOpen={isMobileBankingOpen} onClose={() => setIsMobileBankingOpen(false)} onSuccess={handleServiceSuccess} providerName={activeProvider} contacts={contacts} />
        <PinChangeModal isOpen={isPinChangeOpen} onClose={() => setIsPinChangeOpen(false)} />
        <PasswordChangeModal isOpen={isPasswordChangeOpen} onClose={() => setIsPasswordChangeOpen(false)} />
        <LogoutConfirmModal isOpen={isLogoutConfirmOpen} onClose={() => setIsLogoutConfirmOpen(false)} onConfirm={handleLogout} loading={logoutLoading} />

        {/* Profile Modal */}
        {isProfileOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-sm" onClick={() => setIsProfileOpen(false)}>
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="relative px-6 pt-10 pb-16 text-center" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                <button onClick={() => setIsProfileOpen(false)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                  <X className="w-5 h-5" strokeWidth={2.4} />
                </button>
                <div className="relative z-10">
                  <div className="mx-auto w-24 h-24 rounded-full bg-white/20 ring-2 ring-white/40 flex items-center justify-center text-white font-bold text-3xl mb-3 shadow-xl">{userInitials}</div>
                  <h3 className="text-xl font-bold text-white">{user?.fullName || 'QuickPay User'}</h3>
                  <div className="inline-flex items-center gap-1.5 mt-2 bg-white/20 px-3 py-1 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-yellow-300" strokeWidth={2.6} />
                    <p className="text-[10px] font-bold text-white uppercase">Verified Account</p>
                  </div>
                </div>
              </div>
              <div className="px-5 pb-6 -mt-8">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-lg p-5 space-y-4 relative z-20">
                  {[
                    { label: 'Full Name', value: user?.fullName, icon: User },
                    { label: 'Phone', value: user?.phone, icon: Phone },
                    ...(user?.role ? [{ label: 'Role', value: user.role, icon: ShieldCheck }] : []),
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center flex-shrink-0">
                          <item.icon className="w-5 h-5" style={{ color: BKASH_PINK }} strokeWidth={2.4} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                          <p className="text-[14px] font-bold text-slate-800 mt-0.5 truncate capitalize">{item.value || '—'}</p>
                        </div>
                      </div>
                      {i < 2 && <div className="h-px bg-slate-100 mt-4" />}
                    </div>
                  ))}
                </div>
                <button onClick={() => setIsProfileOpen(false)} className="w-full mt-5 h-12 rounded-xl text-white font-bold text-[14px] active:scale-95 transition-transform" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}