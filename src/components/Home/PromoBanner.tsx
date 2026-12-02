'use client';
import { Gift } from 'lucide-react';
import { BKASH_DARK, BKASH_PINK, BKASH_RED } from './constants';
import { GiftBox } from '@/types/giftBox';

interface Props {
  box: GiftBox | null;
  onClaim: () => void;
  loading?: boolean;
  error?: string | null;
}

export function PromoBanner({ box, onClaim, loading, error }: Props) {
  // ✅ Admin gift box set না করলে বা AVAILABLE না হলে hide
  if (!box || box.status !== 'AVAILABLE') return null;

  // ✅ Bonus amount safe check
  const bonus = Number(box.bonusAmount) || 0;
  const pointsRequired = Number(box.rewardPointsUsed) || 0;

  return (
    <div className="px-4 mt-5">
      <div
        className="relative overflow-hidden rounded-2xl p-4 shadow-md"
        style={{
          background: `linear-gradient(135deg, ${BKASH_PINK} 0%, ${BKASH_RED} 100%)`,
        }}
      >
        {/* Decorative blur */}
        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/10 blur-xl" />

        <div className="relative flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 mb-1">
              <Gift className="w-3.5 h-3.5 text-yellow-300" strokeWidth={2.4} />
              <span className="text-[9.5px] font-bold text-yellow-300 uppercase tracking-wider">
                Gift Box
              </span>
            </div>

            <h3 className="text-[14px] font-bold text-white leading-tight mb-0.5">
              ৳ {bonus.toLocaleString('en-BD')} Bonus!
            </h3>

            <p className="text-[10.5px] text-white/80 leading-snug">
              {pointsRequired > 0
                ? `${pointsRequired} reward point দিয়ে claim করুন`
                : box.title || 'Claim your bonus'}
            </p>

            {error && (
              <p className="mt-1 text-[9.5px] text-yellow-200 font-medium leading-tight">
                ⚠️ {error}
              </p>
            )}
          </div>

          <button
            onClick={onClaim}
            disabled={loading}
            className="flex-shrink-0 bg-yellow-400 text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded-lg active:scale-95 transition-transform disabled:opacity-60"
            style={{ color: BKASH_DARK }}
          >
            {loading ? '...' : 'Claim'}
          </button>
        </div>
      </div>
    </div>
  );
}