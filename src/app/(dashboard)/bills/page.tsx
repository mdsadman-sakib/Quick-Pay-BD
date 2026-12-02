'use client';
import { useEffect, useState } from 'react';
import { Transaction } from '@/types';
import { DataTable, Column } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { api, getErrMsg } from '@/components/lib/api';
import { formatBDT, formatDateTime } from '@/components/lib/format';


export default function BillsPage() {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api.get('/admin/transactions?type=BILL_PAYMENT')
      .then((r) => setRows(r.data.data.rows))
      .catch((e) => toast.show('Error', getErrMsg(e), 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const columns: Column<Transaction>[] = [
    { key: 'id', label: 'TX ID', render: (t) => <span className="font-mono text-xs">{t.transactionId}</span> },
    { key: 'user', label: 'User', render: (t) => typeof t.senderId === 'object' ? t.senderId?.fullName : 'N/A' },
    { key: 'amount', label: 'Amount', render: (t) => <span className="font-bold text-emerald-600">{formatBDT(t.amount)}</span> },
    { key: 'status', label: 'Status', render: (t) => <Badge color="green">{t.status}</Badge> },
    { key: 'date', label: 'Date', render: (t) => formatDateTime(t.createdAt) },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Bill Payment History</h2>
      <DataTable columns={columns} rows={rows} loading={loading} rowKey={(r) => r._id} emptyText="No bill payments found." />
    </div>
  );
}