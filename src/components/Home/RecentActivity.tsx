'use client';
import Link from 'next/link';
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { BKASH_PINK } from './constants';

export function RecentActivity({ transactions }: { transactions: any[] }) {
  const recentTxns = transactions.slice(0, 3);
  if (recentTxns.length === 0) return null;

  return (
    <div className="px-4 mt-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold text-slate-900">Recent Activity</h2>
        <Link href="/history" className="text-[11px] font-bold flex items-center gap-0.5" style={{ color: BKASH_PINK }}>
          View All <ChevronRight className="w-3 h-3" strokeWidth={3} />
        </Link>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-50">
        {recentTxns.map((t: any) => {
          const isCredit = t.type === 'ADD_MONEY';
          return (
            <div key={t._id} className="flex items-center gap-3 p-3.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isCredit ? 'bg-emerald-50' : 'bg-pink-50'}`}>
                {isCredit
                  ? <ArrowDownLeft className="w-5 h-5 text-emerald-600" strokeWidth={2.4} />
                  : <ArrowUpRight className="w-5 h-5" style={{ color: BKASH_PINK }} strokeWidth={2.4} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold text-slate-900 truncate capitalize">{(t.type || '').replace(/_/g, ' ').toLowerCase()}</p>
                <p className="text-[10.5px] text-slate-500 mt-0.5">
                  {new Date(t.createdAt).toLocaleDateString('en-BD', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <p className={`text-[14px] font-bold ${isCredit ? 'text-emerald-600' : ''}`} style={!isCredit ? { color: BKASH_PINK } : undefined}>
                {isCredit ? '+' : '−'}৳{(t.amount / 100).toLocaleString('en-BD')}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}