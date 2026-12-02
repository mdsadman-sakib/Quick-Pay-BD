// src/config/nav.ts
import {
  LayoutDashboard, Users, Wallet, PlusCircle, Send, Receipt, Sliders,
  ToggleLeft, Smartphone, Package, FileText, Building2, Percent, DollarSign,
  Megaphone, Image as ImageIcon, Headphones, BarChart3, Shield, Settings,
  Bell,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  perm: string;
}

export const NAV: NavItem[] = [
  // ── সব role এর জন্য common ──
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, perm: 'reports:read' },

  // ── Users ──
  { label: 'Users', href: '/users', icon: Users, perm: 'users:read' },
  { label: 'Wallets', href: '/wallets', icon: Wallet, perm: 'wallets:read' },

  // ── Add Money ──
  { label: 'Add Money', href: '/add-money', icon: PlusCircle, perm: 'addmoney:read' },

  // ── Transactions ──
  { label: 'Transactions', href: '/transactions', icon: Receipt, perm: 'transactions:read' },
  { label: 'Send Money', href: '/send-money', icon: Send, perm: 'transactions:read' },
  { label: 'Account Number', href: '/contacts', icon: Receipt, perm: 'transactions:read' },

  // ── Admin tools ──
  { label: 'Limits', href: '/limits', icon: Sliders, perm: 'limits:write' },
  { label: 'Gift Box', href: '/gift-box', icon: Sliders, perm: 'gift:write' },
  { label: 'Services', href: '/services', icon: ToggleLeft, perm: 'services:write' },
  { label: 'Recharge', href: '/recharge', icon: Smartphone, perm: 'services:write' },
  { label: 'Drive Pack', href: '/drive-pack', icon: Package, perm: 'services:write' },
  { label: 'Bill Payments', href: '/bills', icon: FileText, perm: 'services:write' },
  { label: 'Banking', href: '/banking', icon: Building2, perm: 'services:write' },
  { label: 'Commissions', href: '/commissions', icon: Percent, perm: 'commissions:write' },
  { label: 'Exchange Rates', href: '/exchange-rates', icon: DollarSign, perm: 'exchange-rates:write' },
  { label: 'Notices', href: '/notices', icon: Megaphone, perm: 'notices:write' },
  { label: 'Banners', href: '/banners', icon: ImageIcon, perm: 'banners:write' },
  { label: 'Support', href: '/support-settings', icon: Headphones, perm: 'support:read' },
  { label: 'Reports', href: '/reports', icon: BarChart3, perm: 'reports:read' },
  { label: 'Admins', href: '/admins', icon: Shield, perm: 'users:write' },
  { label: 'Settings', href: '/settings', icon: Settings, perm: 'services:write' },
   { href: '/notifications', label: 'Notifications', icon: Bell, perm: 'dashboard' },
];