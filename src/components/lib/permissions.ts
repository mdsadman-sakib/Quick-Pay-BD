// src/config/constants.ts

// ═════════════════════════════════════════════════════════════
// ADMIN ROLES
// ═════════════════════════════════════════════════════════════
export type AdminRole =
  | 'SUPER_ADMIN'
  | 'MANAGER'
  | 'ACCOUNTANT'
  | 'SUPPORT_ADMIN'
  | 'TRANSACTION_MANAGER';

// ═════════════════════════════════════════════════════════════
// PERMISSIONS
// ═════════════════════════════════════════════════════════════
export const PERMISSIONS: Record<AdminRole, string[]> = {
  SUPER_ADMIN: ['*'],

  MANAGER: [
    'users:read', 'users:write',
    'addmoney:read', 'addmoney:approve', 'addmoney:reject',
    'wallets:read', 'wallets:adjust',
    'limits:write', 'reports:read', 'services:write',
    'transactions:read',
    'gift:read', 'gift:write',        // ✅ নতুন — gift box
  ],

  ACCOUNTANT: [
    'addmoney:read', 'addmoney:approve', 'addmoney:reject',
    'wallets:read', 'reports:read',
    'commissions:write', 'exchange-rates:write',
    'transactions:read',
  ],

  SUPPORT_ADMIN: [
    'users:read', 'support:read', 'support:write',
    'notices:write', 'banners:write',
    'transactions:read',               // ✅ নতুন — transaction দেখতে পারবে
  ],

  TRANSACTION_MANAGER: [
    'addmoney:read', 'addmoney:approve', 'addmoney:reject',
    'transactions:read',               // ✅ only read
  ],
};

// ═════════════════════════════════════════════════════════════
// hasPerm helper
// ═════════════════════════════════════════════════════════════
export const hasPerm = (role: string, perm: string) => {
  const p = PERMISSIONS[role as AdminRole] || [];
  return p.includes('*') || p.includes(perm);
};