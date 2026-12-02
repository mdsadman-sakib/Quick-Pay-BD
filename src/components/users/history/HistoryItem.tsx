'use client';

import { formatDateTime } from '@/components/lib/format';
import { BKASH_PINK, TX_CONFIG, STATUS_CONFIG } from './constants';

interface Props {
  txn: any;
}

export function HistoryItem({ txn }: Props) {
  const cfg = TX_CONFIG[txn.type] || TX_CONFIG.SEND_MONEY;
  const statusCfg = STATUS_CONFIG[txn.status] || STATUS_CONFIG.PENDING;
  const Icon = cfg.icon;

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <div className="flex items-start gap-3">
        <div
          className={`w-11 h-11 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}
        >
          <Icon className={`w-5 h-5 ${cfg.color}`} strokeWidth={2.2} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-bold text-slate-900 truncate">
              {cfg.label}
            </p>
            <p
              className={`text-[15px] font-bold ${
                cfg.sign === '+' ? 'text-emerald-600' : ''
              }`}
              style={cfg.sign === '-' ? { color: BKASH_PINK } : undefined}
            >
              {cfg.sign}৳{(txn.amount / 100).toLocaleString('en-BD')}
            </p>
          </div>

          <p className="text-[10.5px] text-slate-500 mt-0.5">
            {formatDateTime(txn.createdAt)}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <div
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${statusCfg.bg}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} ${
                  txn.status === 'PENDING' ? 'animate-pulse' : ''
                }`}
              />
              <span
                className={`text-[9.5px] font-bold uppercase tracking-wider ${statusCfg.text}`}
              >
                {statusCfg.label}
              </span>
            </div>

            {txn.metadata?.receiver && (
              <span className="text-[10px] text-slate-400 font-mono truncate">
                To: {txn.metadata.receiver}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}