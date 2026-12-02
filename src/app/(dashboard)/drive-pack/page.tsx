'use client';
import { useEffect, useState } from 'react';
import { Transaction } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';
import { Phone, Smartphone } from 'lucide-react';

// ═══════════════════════════════════════════════════════
// ✅ OPERATOR HELPERS
// ═══════════════════════════════════════════════════════
const OPERATOR_MAP: Record<string, { name: string; color: string; bg: string }> = {
  gp: { name: 'GP', color: 'text-blue-700', bg: 'bg-blue-100' },
  grameenphone: { name: 'GP', color: 'text-blue-700', bg: 'bg-blue-100' },
  robi: { name: 'Robi', color: 'text-red-700', bg: 'bg-red-100' },
  airtel: { name: 'Airtel', color: 'text-red-700', bg: 'bg-red-100' },
  bl: { name: 'Banglalink', color: 'text-orange-700', bg: 'bg-orange-100' },
  banglalink: { name: 'Banglalink', color: 'text-orange-700', bg: 'bg-orange-100' },
  teletalk: { name: 'Teletalk', color: 'text-green-700', bg: 'bg-green-100' },
  skitto: { name: 'Skitto', color: 'text-purple-700', bg: 'bg-purple-100' },
};

function getOperatorInfo(txn: any) {
  if (!txn) return null;
  const raw =
    txn.metadata?.operator ||
    txn.metadata?.operatorName ||
    txn.operator ||
    null;
  if (!raw) return null;
  const key = String(raw).toLowerCase().trim().replace(/\s/g, '');
  return OPERATOR_MAP[key] || { name: raw, color: 'text-slate-700', bg: 'bg-slate-100' };
}

function getMobile(txn: any): string | null {
  if (!txn) return null;
  return (
    txn.metadata?.mobile ||
    txn.metadata?.receiver ||
    txn.metadata?.receiverPhone ||
    txn.metadata?.accountNumber ||
    null
  );
}

export default function DrivePackPage() {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api.get('/admin/transactions?type=DRIVE_PACK')
      .then((r) => {
        const data = r.data.data;
        // ✅ Robust: array or { rows: [] }
        if (Array.isArray(data)) setRows(data);
        else if (data?.rows) setRows(data.rows);
        else setRows([]);
      })
      .catch((e) => toast.show('Error', getErrMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const columns: Column<Transaction>[] = [
    {
      key: 'id',
      label: 'TX ID',
      render: (t: any) => (
        <span className="font-mono text-[10.5px] text-slate-500">
          {t.transactionId?.slice(0, 12)}
        </span>
      ),
    },
    {
      key: 'user',
      label: 'User',
      render: (t: any) => (
        <div className="min-w-0">
          <p className="font-medium text-slate-800 text-xs truncate">
            {typeof t.senderId === 'object' ? t.senderId?.fullName : 'N/A'}
          </p>
          <p className="text-[10px] text-slate-500 font-mono">
            {typeof t.senderId === 'object' ? t.senderId?.phone : ''}
          </p>
        </div>
      ),
    },
    {
      // ✅ MOBILE NUMBER — jei number e pack activate hobe
      key: 'mobile',
      label: 'Mobile Number',
      render: (t: any) => {
        const mobile = getMobile(t);
        if (!mobile) {
          return (
            <span className="text-[11px] text-slate-400 font-medium">
              —
            </span>
          );
        }
        return (
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center flex-shrink-0">
              <Phone className="w-3 h-3 text-emerald-600" strokeWidth={2.4} />
            </div>
            <span className="font-mono text-xs font-bold text-slate-800 tracking-tight">
              {mobile}
            </span>
          </div>
        );
      },
    },
    {
      // ✅ OPERATOR — GP / Robi / Airtel etc.
      key: 'operator',
      label: 'Operator',
      render: (t: any) => {
        const op = getOperatorInfo(t);
        if (!op) {
          return (
            <span className="text-[11px] text-slate-400 font-medium">—</span>
          );
        }
        return (
          <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${op.bg}`}>
            <Smartphone className={`w-2.5 h-2.5 ${op.color}`} strokeWidth={2.6} />
            <span className={`text-[10px] font-bold uppercase tracking-wide ${op.color}`}>
              {op.name}
            </span>
          </div>
        );
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (t: any) => (
        <span className="font-bold text-emerald-600 text-sm">
          {formatBDT(t.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (t: any) => (
        <Badge
          color={
            t.status === 'COMPLETED'
              ? 'green'
              : t.status === 'PENDING'
              ? 'yellow'
              : t.status === 'REJECTED'
              ? 'red'
              : 'gray'
          }
        >
          {t.status}
        </Badge>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (t: any) => (
        <span className="text-[10.5px] text-slate-500 font-medium">
          {formatDateTime(t.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Drive Pack Orders</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Mobile numbers where packs were sent
          </p>
        </div>
        <Badge color="blue">{rows.length} Total</Badge>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        rowKey={(r: any) => r._id}
        emptyText="No drive pack orders found."
      />
    </div>
  );
}