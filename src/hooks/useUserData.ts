'use client';
import { useState, useCallback } from 'react';
import { api } from '@/components/lib/api';

export function useUserData() {
  const [wallet, setWallet] = useState<any>({ availableBalance: 0 });
  const [contacts, setContacts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadContacts = useCallback(async () => {
    try {
      const res = await api.get('/content/contacts');
      if (res.data?.data) setContacts(res.data.data);
    } catch { }
  }, []);

  const loadTransactions = useCallback(async () => {
    try {
      const res = await api.get('/transactions/my');
      if (res.data?.data) setTransactions(res.data.data);
      else if (res.data) setTransactions(res.data);
    } catch { }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([loadContacts(), loadTransactions()]);
    setLoading(false);
  }, [loadContacts, loadTransactions]);

  // ✅ silent refresh — reload ছাড়াই শুধু ডেটা আপডেট
  const silentRefresh = useCallback(async () => {
    try {
      const walletRes = await api.get('/wallet');
      if (walletRes.data?.data) setWallet(walletRes.data.data);
      else if (walletRes.data?.availableBalance !== undefined) setWallet(walletRes.data);
    } catch { }

    await loadTransactions();
  }, [loadTransactions]);

  return {
    wallet,
    setWallet,
    contacts,
    setContacts,
    transactions,
    setTransactions,
    loading,
    setLoading,
    loadAll,
    loadContacts,
    loadTransactions,
    silentRefresh,
  };
}