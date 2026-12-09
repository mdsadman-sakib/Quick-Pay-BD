'use client';

import { useState } from 'react';
import { GiftBox } from '@/types/giftBox';
import { claimGiftBox } from '../lib/giftBox';

interface Props {
  box: GiftBox;
  onClaimed: (result: any) => void; 
}

export default function GiftBoxCard({ box, onClaimed }: Props) {
  const [claiming, setClaiming] = useState(false);
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClaim = async () => {
    setError(null);
    setClaiming(true);

    try {
      const result = await claimGiftBox(box._id);
      setOpened(true);
      
      console.log("🔍 [GiftBoxCard] Original Box Data:", box);
      console.log("🔍 [GiftBoxCard] Claim API Response:", result);

      // ✅ এখানে মূল ফিক্স: রেজাল্টের সাথে বক্সের payment ও bonus ডাটা মার্জ করে পাঠানো হচ্ছে
      const finalResult = {
        ...result,
        paymentAmount: box.paymentAmount, // এখান থেকে ১২ লাখ যাবে
        bonusAmount: box.bonusAmount,     // এখান থেকে ৫ লাখ যাবে
        totalAmount: box.totalAmount,     // এখান থেকে ১৭ লাখ যাবে
      };

      console.log("🔍 [GiftBoxCard] Final Merged Result sent to Modal:", finalResult);

      setTimeout(() => {
        onClaimed(finalResult);
      }, 900);
    } catch (e: any) {
      console.error("❌ [GiftBoxCard] Claim Error:", e?.response?.data || e?.message);
      setError(e?.response?.data?.message || e.message || 'Claim করা যায়নি।');
    } finally {
      setClaiming(false);
    }
  };

  const payment = Number(box.paymentAmount || 0);
  const bonus = Number(box.bonusAmount || 0);
  const total = payment + bonus;

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 p-[2px] shadow-xl">
      <div className="rounded-3xl bg-white p-5 text-center">
        
        <div className={`mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-3xl text-7xl transition-all duration-700 ${
          opened ? 'scale-110 rotate-6 bg-yellow-100' : 'animate-bounce bg-pink-100'
        }`}>
          {opened ? '🎉' : '🎁'}
        </div>

        <h3 className="text-xl font-extrabold text-gray-800">{box.title}</h3>
        {box.description && <p className="mt-2 text-sm text-gray-500">{box.description}</p>}

        <div className="mt-5 rounded-2xl bg-purple-50 p-4">
          <p className="text-xs font-medium text-purple-600">Required Reward Points</p>
          <p className="mt-1 text-3xl font-extrabold text-purple-700">
            ⭐ {box.rewardPointsUsed?.toLocaleString() || 0}
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-left">
          <h4 className="mb-3 text-sm font-bold text-gray-800">🎁 Offer Details</h4>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">Payment (Add Money)</p>
                <p className="text-[10px] text-gray-400">Required Payment</p>
              </div>
              <p className="text-lg font-bold text-gray-800">৳ {payment.toLocaleString()}</p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">Bonus Amount</p>
                <p className="text-[10px] text-gray-400">You will get</p>
              </div>
              <p className="text-lg font-extrabold text-green-600">+ ৳ {bonus.toLocaleString()}</p>
            </div>

            <div className="border-t border-dashed border-gray-300 pt-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-700">Total Value</p>
                <p className="text-2xl font-extrabold text-purple-700">৳ {total.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-left">
          <p className="text-xs font-semibold text-yellow-800">⚠️ গুরুত্বপূর্ণ নির্দেশনা</p>
          <p className="mt-1 text-xs leading-relaxed text-yellow-700">
            Payment সম্পন্ন করার পর Admin approve করলে Bonus আপনার Wallet-এ যোগ হবে।
          </p>
        </div>

        <button onClick={handleClaim} disabled={claiming || opened}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 py-3.5 font-bold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
          {claiming ? 'Claiming...' : opened ? 'Claim Submitted ✅' : 'Claim Gift Box 🎁'}
        </button>

        {error && (
          <div className="mt-3 rounded-xl bg-red-50 border border-red-200 p-3 text-left">
            <p className="text-[11px] font-bold text-red-600 flex items-center gap-1.5">
              <span>⚠️</span> {error}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}