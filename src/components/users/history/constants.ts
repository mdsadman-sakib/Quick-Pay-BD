import {
  PlusCircle,
  Send,
  Smartphone,
  Package,
  FileText,
  Building2,
  Globe,
  ShoppingCart,
  Landmark,
} from 'lucide-react';

export const BKASH_PINK = '#E2136E';
export const BKASH_RED = '#C80230';

export type TxConfig = {
  icon: any;
  label: string;
  bg: string;
  color: string;
  sign: '+' | '-';
};

export const TX_CONFIG: Record<string, TxConfig> = {
  ADD_MONEY:      { icon: PlusCircle,    label: 'Add Money',       bg: 'bg-emerald-50', color: 'text-emerald-600', sign: '+' },
  SEND_MONEY:     { icon: Send,          label: 'Send Money',      bg: 'bg-pink-50',    color: 'text-pink-600',    sign: '-' },
  RECHARGE:       { icon: Smartphone,    label: 'Recharge',        bg: 'bg-blue-50',    color: 'text-blue-600',    sign: '-' },
  DRIVE_PACK:     { icon: Package,       label: 'Drive Pack',      bg: 'bg-amber-50',   color: 'text-amber-600',   sign: '-' },
  BILL_PAYMENT:   { icon: FileText,      label: 'Bill Payment',    bg: 'bg-teal-50',    color: 'text-teal-600',    sign: '-' },
  BANKING:        { icon: Building2,     label: 'Bank Transfer',   bg: 'bg-indigo-50',  color: 'text-indigo-600',  sign: '-' },
  AKASH_BILL:     { icon: Globe,         label: 'Akash Bill',      bg: 'bg-purple-50',  color: 'text-purple-600',  sign: '-' },
  ECOMMERCE:      { icon: ShoppingCart,  label: 'E-commerce',      bg: 'bg-pink-50',    color: 'text-pink-600',    sign: '-' },
  MOBILE_BANKING: { icon: Landmark,      label: 'Mobile Banking',  bg: 'bg-violet-50',  color: 'text-violet-600',  sign: '-' },
};

export type StatusConfig = {
  label: string;
  bg: string;
  text: string;
  dot: string;
};

export const STATUS_CONFIG: Record<string, StatusConfig> = {
  COMPLETED: { label: 'Completed', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  PENDING:   { label: 'Pending',   bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-500'   },
  REJECTED:  { label: 'Rejected',  bg: 'bg-rose-50',    text: 'text-rose-700',    dot: 'bg-rose-500'    },
  FAILED:    { label: 'Failed',    bg: 'bg-rose-50',    text: 'text-rose-700',    dot: 'bg-rose-500'    },
  REVERSED:  { label: 'Reversed',  bg: 'bg-slate-50',   text: 'text-slate-600',   dot: 'bg-slate-500'   },
};