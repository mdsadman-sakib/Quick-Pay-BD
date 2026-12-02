'use client';
import { useState } from 'react';
import { ArrowRight, Search, User, X } from 'lucide-react';
import { BKASH_PINK, BKASH_RED } from './constants';

export function SearchModal({ open, onClose, contacts, onSelect }: {
  open: boolean; onClose: () => void; contacts: any[]; onSelect: (c: any) => void;
}) {
  const [query, setQuery] = useState('');
  if (!open) return null;

  const filtered = contacts.filter(c =>
    c.name?.toLowerCase().includes(query.toLowerCase()) || c.number?.includes(query)
  );

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/70 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md mx-auto bg-white min-h-[100dvh]">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-slate-400" />
            <input autoFocus type="text" placeholder="Search by name or number..." value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 h-10 text-[15px] font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent" />
            <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
            {query ? `${filtered.length} results` : 'Recent contacts'}
          </p>
          <div className="space-y-1">
            {filtered.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">No contacts found</p>
              </div>
            ) : filtered.map((c: any) => (
              <button key={c._id} onClick={() => { onSelect(c); onClose(); }} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-left">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-bold text-slate-900 truncate">{c.name}</p>
                  <p className="text-[12px] text-slate-500 font-mono">{c.number}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}