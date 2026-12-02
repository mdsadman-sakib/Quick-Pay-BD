'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api, getErrMsg } from '@/components/lib/api';
import {
  extractList,
  HistoryHeader,
  HistoryStats,
  HistoryFilter,
  HistoryList,
  HistoryBottomNav,
} from '@/components/users/history';

type FilterType = 'all' | 'in' | 'out';

export default function HistoryPage() {
  const router = useRouter();

  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const loadHistory = useCallback(async (opts: { silent?: boolean } = {}) => {
    if (!opts.silent) setLoading(true);
    else setRefreshing(true);
    setError('');
    try {
      const res = await api.get('/transactions/my');
      const list = extractList(res.data?.data ?? res.data);
      setHistory(list);
    } catch (e: any) {
      setError(getErrMsg(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filtered = history.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'in') return t.type === 'ADD_MONEY';
    return t.type !== 'ADD_MONEY';
  });

  const totalReceived = history
    .filter((t) => t.type === 'ADD_MONEY' && t.status === 'COMPLETED')
    .reduce((s, t) => s + t.amount, 0);

  const totalSent = history
    .filter((t) => t.type !== 'ADD_MONEY' && t.status === 'COMPLETED')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 min-h-[100dvh] shadow-2xl flex flex-col pb-20">
        <HistoryHeader
          refreshing={refreshing}
          onBack={() => router.push('/')}
          onRefresh={() => loadHistory({ silent: true })}
        />

        <HistoryStats totalReceived={totalReceived} totalSent={totalSent} />

        <HistoryFilter filter={filter} onChange={setFilter} />

        <div className="px-4 mt-4 flex-1">
          <HistoryList
            history={filtered}
            loading={loading}
            error={error}
            onRetry={() => loadHistory()}
          />
        </div>

        <HistoryBottomNav
          active="history"
          onNavigate={(href) => router.push(href)}
        />
      </div>
    </div>
  );
}