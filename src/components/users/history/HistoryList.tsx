'use client';

import { Clock, Loader2, XCircle } from 'lucide-react';
import { BKASH_PINK } from './constants';
import { HistoryItem } from './HistoryItem';

interface Props {
  history: any[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}

export function HistoryList({ history, loading, error, onRetry }: Props) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Loader2
          className="w-10 h-10 animate-spin"
          style={{ color: BKASH_PINK }}
        />
        <p className="text-[12px] text-slate-500 font-medium mt-3">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2">
        <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-[12px] font-bold text-rose-800">Failed to load</p>
          <p className="text-[11px] text-rose-700 mt-0.5">{error}</p>
        </div>
        <button
          onClick={onRetry}
          className="text-[11px] font-bold text-rose-700 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="w-9 h-9 text-slate-400" />
        </div>
        <p className="text-[14px] font-bold text-slate-700">
          No transactions yet
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          Your transactions will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {history.map((txn) => (
        <HistoryItem key={txn._id} txn={txn} />
      ))}
    </div>
  );
}