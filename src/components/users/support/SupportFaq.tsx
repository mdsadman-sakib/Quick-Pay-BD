'use client';

import { useState } from 'react';
import {
  ChevronRight, HelpCircle, MessageCircle, Search,
} from 'lucide-react';
import { FAQS } from './constants';

interface Props {
  onContactClick: () => void;
}

export function SupportFaq({ onContactClick }: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <>
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search for answers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border-2 border-slate-200 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 transition-all"
        />
      </div>

      {/* List */}
      {filteredFaqs.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
          <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-[13px] font-bold text-slate-700">
            No results found
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Try different keywords
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredFaqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full flex items-center gap-2.5 p-3.5 text-left active:bg-slate-50 transition-colors"
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isOpen ? 'bg-pink-100' : 'bg-slate-100'
                    }`}
                  >
                    <HelpCircle
                      className={`w-4 h-4 ${
                        isOpen ? 'text-pink-600' : 'text-slate-500'
                      }`}
                      strokeWidth={2.4}
                    />
                  </div>
                  <span className="flex-1 text-[12.5px] font-bold text-slate-900 leading-snug">
                    {faq.q}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                    strokeWidth={2.4}
                  />
                </button>
                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-0">
                    <div className="ml-9 p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <p className="text-[11.5px] text-slate-700 leading-relaxed">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Still need help */}
      <div className="mt-5 rounded-xl bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200/70 p-4">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-pink-500/15 flex items-center justify-center flex-shrink-0">
            <MessageCircle className="w-4 h-4 text-pink-700" strokeWidth={2.4} />
          </div>
          <div className="flex-1">
            <p className="text-[12.5px] font-bold text-pink-900">
              Still need help?
            </p>
            <p className="text-[11px] text-pink-700/80 mt-0.5 leading-relaxed">
              Our support team is available 24/7
            </p>
            <button
              onClick={onContactClick}
              className="mt-2 h-8 px-3 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors active:scale-95"
            >
              Contact Support
              <ChevronRight className="w-3 h-3" strokeWidth={2.6} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}