'use client';
import { ReactNode } from 'react';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/components/lib/utils';

export interface Column<T> {
  key: string;
  label: string;
  className?: string;
  render?: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  emptyText?: string;
  rowKey: (row: T) => string;
}

export function DataTable<T>({ 
  columns, 
  rows, 
  loading, 
  emptyText = 'No records found', 
  rowKey 
}: Props<T>) {
  
  // ✅ SAFE CHECK: Jodi rows Array na hoy (undefined ba object hoy), tobe empty array use koro
  const safeRows = Array.isArray(rows) ? rows : [];

  return (
    <div className="rounded-xl border bg-card w-full overflow-x-auto shadow-sm">
      <Table className="min-w-max w-full">
        <THead>
          <TR className="bg-slate-50/50">
            {columns.map((c) => (
              <TH key={c.key} className={cn("text-xs font-bold text-slate-600 uppercase tracking-wider", c.className)}>
                {c.label}
              </TH>
            ))}
          </TR>
        </THead>
        
        <TBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TR key={i} className="border-b">
                {columns.map((c) => (
                  <TD key={c.key} className={c.className}>
                    <Skeleton className="h-5 w-24" />
                  </TD>
                ))}
              </TR>
            ))
          ) : safeRows.length === 0 ? ( // ✅ safeRows use kora hoyeche
            <TR>
              <TD colSpan={columns.length} className="text-center py-12 text-slate-400 text-sm font-medium">
                {emptyText}
              </TD>
            </TR>
          ) : (
            safeRows.map((r) => ( // ✅ safeRows use kora hoyeche
              <TR key={rowKey(r)} className="hover:bg-slate-50/80 transition-colors group">
                {columns.map((c) => (
                  <TD key={c.key} className={cn("text-sm text-slate-700", c.className)}>
                    {c.render ? c.render(r) : ((r as any)[c.key] ?? <span className="text-slate-300">—</span>)}
                  </TD>
                ))}
              </TR>
            ))
          )}
        </TBody>
      </Table>
    </div>
  );
}