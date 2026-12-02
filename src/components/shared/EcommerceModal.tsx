'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingBag, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BKASH_PINK = '#E2136E';
const BKASH_RED = '#C80230';

interface Props { isOpen: boolean; onClose: () => void; }

const SHOPS = [
  { id: '1', name: 'Daraz', color: 'bg-orange-500', icon: '🛍️' },
  { id: '2', name: 'Pickaboo', color: 'bg-purple-600', icon: '📦' },
  { id: '3', name: 'Chaldal', color: 'bg-green-600', icon: '🥦' },
  { id: '4', name: 'Foodpanda', color: 'bg-pink-600', icon: '🍔' },
  { id: '5', name: 'AjkerDeal', color: 'bg-blue-600', icon: '🏷️' },
  { id: '6', name: 'Evaly', color: 'bg-teal-500', icon: '🛒' },
];

export function EcommerceModal({ isOpen, onClose }: Props) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleShopClick = () => window.open('https://www.google.com', '_blank');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800"><ArrowLeft className="w-5 h-5" /></button>
          <h2 className="text-xl font-bold text-slate-900">E-commerce</h2>
        </div>

        <div className="rounded-2xl p-5 text-white mb-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-xl" />
          <ShoppingBag className="w-10 h-10 mb-2 text-yellow-300" />
          <h3 className="font-bold text-lg leading-tight mb-1">Shop Your Favorites!</h3>
          <p className="text-white/80 text-xs">Explore top online stores in Bangladesh.</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {SHOPS.map((shop) => (
            <button key={shop.id} onClick={handleShopClick} className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className={`w-12 h-12 rounded-full ${shop.color} flex items-center justify-center text-xl mb-2`}>{shop.icon}</div>
              <span className="text-xs font-bold text-slate-700">{shop.name}</span>
            </button>
          ))}
        </div>

        <Button onClick={handleShopClick} className="w-full h-12 text-white font-bold rounded-xl flex items-center justify-center gap-2" style={{ background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)` }}>
          <ExternalLink className="w-5 h-5" /> Visit Store
        </Button>
      </div>
    </div>
  );
}