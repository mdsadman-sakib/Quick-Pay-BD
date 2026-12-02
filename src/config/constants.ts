// src/config/constants.ts

// ═════════════════════════════════════════════════════════════
// USER
// ═════════════════════════════════════════════════════════════
export const USER_STATUS = ['PENDING', 'ACTIVE', 'SUSPENDED', 'BLOCKED'] as const;
export type UserStatus = typeof USER_STATUS[number];

// ═════════════════════════════════════════════════════════════
// ADMIN ROLES
// ═════════════════════════════════════════════════════════════
export const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'MANAGER',
  'ACCOUNTANT',
  'SUPPORT_ADMIN',
  'TRANSACTION_MANAGER',
] as const;

export type AdminRole = typeof ADMIN_ROLES[number];

export const ADMIN_STATUS = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'BLOCKED'] as const;
export type AdminStatus = typeof ADMIN_STATUS[number];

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
    'banking:read', 'banking:approve', 'banking:reject', 'banking:reverse', 'banking:update',
    'admins:read', 'admins:write', 'admins:delete',
    'gift:read', 'gift:write',
    'transactions:read', 'transactions:write',
  ],

  ACCOUNTANT: [
    'addmoney:read', 'addmoney:approve', 'addmoney:reject',
    'wallets:read', 'reports:read',
    'commissions:write', 'exchange-rates:write',
    'banking:read', 'banking:approve', 'banking:reject',
    'transactions:read',
  ],

  SUPPORT_ADMIN: [
    'users:read', 'support:read', 'support:write',
    'notifications:write', 'notices:write', 'banners:write',
    'banking:read',
    'transactions:read',
  ],

  TRANSACTION_MANAGER: [
    'transactions:read',
    'transactions:write',
    'addmoney:read',
  ],
};

export const SUPER_ADMIN_PROTECTED = true;

// ═════════════════════════════════════════════════════════════
// TRANSACTIONS
// ═════════════════════════════════════════════════════════════
export const TX_STATUS = [
  'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REJECTED', 'REVERSED',
] as const;

export const TX_TYPE = [
  'ADD_MONEY', 'SEND_MONEY', 'RECHARGE', 'DRIVE_PACK', 'BILL_PAYMENT',
  'BANKING', 'AKASH_BILL', 'ECOMMERCE', 'MOBILE_BANKING', 'COMMISSION', 'ADJUSTMENT',
] as const;

export const ADD_MONEY_STATUS = ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const;

// ═════════════════════════════════════════════════════════════
// SERVICES
// ═════════════════════════════════════════════════════════════
export const SERVICES = [
  'ADD_MONEY', 'SEND_MONEY', 'DRIVE_PACK', 'RECHARGE', 'PAY_BILL', 'BANKING',
  'AKASH_BILL', 'ECOMMERCE', 'BKASH', 'NAGAD', 'ROCKET', 'UPAY', 'SELFIN',
  'M_CASH', 'SURECASH', 'TAP',
] as const;
export type ServiceKey = typeof SERVICES[number];

export const MOBILE_OPERATORS = ['GRAMEENPHONE', 'ROBI', 'AIRTEL', 'BANGLALINK', 'TELETALK'] as const;
export const BILL_CATEGORIES = ['ELECTRICITY', 'GAS', 'WATER', 'INTERNET'] as const;
export const CURRENCIES = ['MYR', 'SAR', 'MVR', 'AED', 'QAR', 'OMR', 'KWD'] as const;

export const BANKING_PERMISSIONS = [
  'banking:read', 'banking:approve', 'banking:reject', 'banking:reverse', 'banking:update',
] as const;
export type BankingPermission = typeof BANKING_PERMISSIONS[number];