import {
    AddMoneyIcon, SendMoneyIcon, DrivePackIcon, RechargeIcon,
    PayBillIcon, BankingIcon, AkashBillIcon, EcommerceIcon,
    MCashIcon, SureCashIcon, SelfAccountIcon,
} from './icons';

// অফিসিয়াল ব্র্যান্ড আইকন প্যাকেজ থেকে ইমপোর্ট করুন
import { Bkash, Nagad, Rocket, Upay, Tap } from 'react-bangla-pay-icons';

export const MIN_SEND_AMOUNT = 50;
export const BKASH_PINK = '#E2136E';
export const BKASH_RED = '#C80230';
export const BKASH_DARK = '#8B0A43';

export type Service = {
    id: string;
    name: string;
    bg: string;
    SvgIcon: ({ className }: { className?: string }) => React.ReactElement;
};

export const SERVICES: Service[] = [
    { id: 'Add Money', name: 'Add Money', SvgIcon: AddMoneyIcon, bg: 'bg-emerald-50' },
    { id: 'Send Money', name: 'Send Money', SvgIcon: SendMoneyIcon, bg: 'bg-rose-50' },
    { id: 'Recharge', name: 'Mobile Recharge', SvgIcon: RechargeIcon, bg: 'bg-blue-50' },
    { id: 'Pay Bill', name: 'Pay Bill', SvgIcon: PayBillIcon, bg: 'bg-teal-50' },
    { id: 'Banking', name: 'Banking', SvgIcon: BankingIcon, bg: 'bg-indigo-50' },
    { id: 'Drive Pack', name: 'Drive Pack', SvgIcon: DrivePackIcon, bg: 'bg-amber-50' },
    { id: 'Akash Bill', name: 'Akash Bill', SvgIcon: AkashBillIcon, bg: 'bg-purple-50' },
    { id: 'E-commerce', name: 'E-commerce', SvgIcon: EcommerceIcon, bg: 'bg-pink-50' },
];

export type Provider = {
    id: string;
    name: string;
    bg: string;
    SvgIcon: React.ComponentType<{ className?: string }>;
};

export const MOBILE_BANKING: Provider[] = [

    { id: 'bKash', name: 'bKash', bg: 'bg-pink-50', SvgIcon: Bkash },
    { id: 'Nagad', name: 'Nagad', bg: 'bg-orange-50', SvgIcon: Nagad },
    { id: 'Rocket', name: 'Rocket', bg: 'bg-purple-50', SvgIcon: Rocket },
    { id: 'Upay', name: 'Upay', bg: 'bg-sky-50', SvgIcon: Upay },
    { id: 'Self', name: 'Self', bg: 'bg-slate-50', SvgIcon: SelfAccountIcon },
    { id: 'MCash', name: 'MCash', bg: 'bg-amber-50', SvgIcon: MCashIcon },
    { id: 'SureCash', name: 'SureCash', bg: 'bg-emerald-50', SvgIcon: SureCashIcon },
    { id: 'Tap', name: 'Tap', bg: 'bg-teal-50', SvgIcon: Tap },
];