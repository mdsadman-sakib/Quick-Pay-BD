
'use client';

import { useState } from 'react';
import { GiftBox, ClaimResult, ClaimPendingResult } from '@/types/giftBox';
import { claimGiftBox } from '../lib/giftBox';

interface Props {
  box: GiftBox;
  onClaimed: (result: ClaimResult | ClaimPendingResult) => void;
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

      setTimeout(() => {
        onClaimed(result);
      }, 900);
    } catch (e: any) {
      setError(e.message || 'Gift Box claim করা যায়নি');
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

        {/* Gift Icon */}
        <div
          className={`mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-3xl text-7xl transition-all duration-700 ${opened
              ? 'scale-110 rotate-6 bg-yellow-100'
              : 'animate-bounce bg-pink-100'
            }`}
        >
          {opened ? '🎉' : '🎁'}
        </div>

        <h3 className="text-xl font-extrabold text-gray-800">
          {box.title}
        </h3>

        {box.description && (
          <p className="mt-2 text-sm text-gray-500">
            {box.description}
          </p>
        )}

        {/* Reward Points */}
        <div className="mt-5 rounded-2xl bg-purple-50 p-4">
          <p className="text-xs font-medium text-purple-600">
            Required Reward Points
          </p>

          <p className="mt-1 text-3xl font-extrabold text-purple-700">
            ⭐ {box.rewardPointsUsed.toLocaleString()}
          </p>
        </div>

        {/* Payment & Bonus Details */}
        <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-left">

          <h4 className="mb-3 text-sm font-bold text-gray-800">
            🎁 Bonus Offer Details
          </h4>

          <div className="space-y-3">

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">
                  আপনাকে Add Money করতে হবে
                </p>
                <p className="text-[10px] text-gray-400">
                  Required Payment
                </p>
              </div>

              <p className="text-lg font-bold text-gray-800">
                ৳ {payment.toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">
                  আপনি Bonus পাবেন
                </p>
                <p className="text-[10px] text-gray-400">
                  Bonus Amount
                </p>
              </div>

              <p className="text-lg font-extrabold text-green-600">
                + ৳ {bonus.toLocaleString()}
              </p>
            </div>

            <div className="border-t border-dashed border-gray-300 pt-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-700">
                  Payment + Bonus
                </p>

                <p className="text-2xl font-extrabold text-purple-700">
                  ৳ {total.toLocaleString()}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Important Notice */}
        <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-left">
          <p className="text-xs font-semibold text-yellow-800">
            ⚠️ গুরুত্বপূর্ণ নির্দেশনা
          </p>

          <p className="mt-1 text-xs leading-relaxed text-yellow-700">
            নির্ধারিত Payment সম্পন্ন করার পর আপনার Gift Box Claim
            Request Admin-এর কাছে যাবে। Admin অনুমোদন করলে Bonus
            আপনার Wallet-এ যোগ হবে।
          </p>
        </div>

        {/* Claim Button */}
        <button
          onClick={handleClaim}
          disabled={claiming || opened}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 py-3.5 font-bold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {claiming
            ? 'Claiming...'
            : opened
              ? 'Claim Submitted ✅'
              : 'Claim Gift Box 🎁'}
        </button>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

      </div>
    </div>
  );
}
