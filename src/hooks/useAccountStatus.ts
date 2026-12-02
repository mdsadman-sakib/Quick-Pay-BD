'use client';
import { useState, useCallback } from 'react';
import { api } from '@/components/lib/api';

export type AccountStatus = 'ACTIVE' | 'BLOCKED' | 'SUSPENDED' | 'PENDING';

export function useAccountStatus() {
  const [status, setStatus] = useState<AccountStatus | null>(null);
  const [reason, setReason] = useState<string | undefined>();

  const check = useCallback(async (): Promise<{
    status: AccountStatus;
    reason?: string;
    walletData?: any;
  }> => {
    let resolvedStatus: AccountStatus = 'ACTIVE';
    let resolvedReason: string | undefined;
    let walletData: any = null;

    try {
      const res = await api.get('/wallet');
      walletData = res.data?.data ?? res.data ?? null;
      resolvedStatus = 'ACTIVE';
    } catch (err: any) {
      if (err?.response?.status === 403) {
        const msg = err?.response?.data?.message || '';
        if (/blocked/i.test(msg)) {
          resolvedStatus = 'BLOCKED';
          resolvedReason = msg.replace(/^Account blocked:\s*/i, '') || undefined;
        } else if (/suspended/i.test(msg)) {
          resolvedStatus = 'SUSPENDED';
          resolvedReason = msg.replace(/^Account suspended\.?\s*/i, '') || undefined;
        } else if (/pending/i.test(msg)) {
          resolvedStatus = 'PENDING';
          resolvedReason = msg;
        } else {
          resolvedStatus = 'BLOCKED';
          resolvedReason = msg || 'Access denied';
        }
      } else {
        resolvedStatus = 'ACTIVE';
      }
    }

    setStatus(resolvedStatus);
    setReason(resolvedReason);
    return { status: resolvedStatus, reason: resolvedReason, walletData };
  }, []);

  const disabled = status !== null && status !== 'ACTIVE';

  return { status, reason, disabled, check };
}