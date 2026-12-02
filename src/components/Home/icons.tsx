
import React from 'react';
import {
    Send,
    Wallet,
    Smartphone,
    ReceiptText,
    Landmark,
    FolderOpen,
    Satellite,
    ShoppingBag,
} from 'lucide-react';

interface IconProps {
    className?: string;
}

interface TileProps extends IconProps {
    grad: string;
    children: React.ReactNode;
}

const gradients: Record<string, string> = {
    rose: 'text-rose-600 bg-rose-50',
    emerald: 'text-emerald-600 bg-emerald-50',
    blue: 'text-blue-600 bg-blue-50',
    teal: 'text-teal-600 bg-teal-50',
    indigo: 'text-indigo-600 bg-indigo-50',
    amber: 'text-amber-600 bg-amber-50',
    purple: 'text-purple-600 bg-purple-50',
    pink: 'text-pink-600 bg-pink-50',
};

const Tile = ({ className = '', grad, children }: TileProps) => (
    <div
        className={`
            relative flex h-20 w-20 shrink-0
            items-center justify-center
            rounded-[22px]
            ${gradients[grad] || gradients.blue}
            ${className}
        `}
    >
        {children}
    </div>
);

const iconClass = 'h-10 w-10';

export const SendMoneyIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="rose">
        <Send className={iconClass} strokeWidth={2} />
    </Tile>
);

export const AddMoneyIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="emerald">
        <Wallet className={iconClass} strokeWidth={2} />
        <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white">
            <span className="text-lg font-bold leading-none">+</span>
        </span>
    </Tile>
);

export const RechargeIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="blue">
        <Smartphone className={iconClass} strokeWidth={2} />
    </Tile>
);

export const PayBillIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="teal">
        <ReceiptText className={iconClass} strokeWidth={2} />
    </Tile>
);

export const BankingIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="indigo">
        <Landmark className={iconClass} strokeWidth={2} />
    </Tile>
);

export const DrivePackIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="amber">
        <FolderOpen className={iconClass} strokeWidth={2} />
    </Tile>
);

export const AkashBillIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="purple">
        <Satellite className={iconClass} strokeWidth={2} />
    </Tile>
);

export const EcommerceIcon = ({ className }: IconProps) => (
    <Tile className={className} grad="pink">
        <ShoppingBag className={iconClass} strokeWidth={2} />
    </Tile>
);

// ═══════════════════════════════════════════════════════
// MOBILE BANKING PROVIDER ICONS (যেগুলো react-bangla-pay-icons-এ নেই)
// ═══════════════════════════════════════════════════════

export const MCashIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
        <defs><linearGradient id="icon-mcash-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBBF24" /><stop offset="1" stopColor="#B45309" /></linearGradient></defs>
        <rect width="128" height="128" rx="32" fill="url(#icon-mcash-g)" />
        <circle cx="64" cy="64" r="36" fill="#FFFFFF" fillOpacity="0.97" stroke="#78350F" strokeWidth="2.5" />
        <path d="M64 40v4c-9 0-14 4-14 11s6 9 14 11 14 4 14 11-5 11-14 11v4" stroke="#B45309" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </svg>
);

export const SureCashIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
        <defs><linearGradient id="icon-sure-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6EE7B7" /><stop offset="1" stopColor="#047857" /></linearGradient></defs>
        <rect width="128" height="128" rx="32" fill="url(#icon-sure-g)" />
        <path d="M64 22l32 11v28c0 22-15 34-32 45-17-11-32-23-32-45V33l32-11z" fill="#FFFFFF" fillOpacity="0.97" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M48 64l11 11 21-21" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
);

export const SelfAccountIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" className={className}>
        <defs><linearGradient id="self-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#94A3B8" /><stop offset="1" stopColor="#475569" /></linearGradient></defs>
        <rect width="128" height="128" rx="28" fill="url(#self-g)" />
        <circle cx="64" cy="48" r="16" fill="#FFFFFF" />
        <path d="M32 100c0-17.7 14.3-28 32-28s32 10.3 32 28" fill="#FFFFFF" />
        <circle cx="92" cy="92" r="16" fill="#10B981" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M84 92l5 5 9-9" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);