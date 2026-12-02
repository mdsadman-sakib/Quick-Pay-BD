
'use client';

interface Props {
  result: {
    success: boolean;
    status?: string;
    bonusAmount?: number;
    paymentAmount?: number;
    message?: string;
    remainingRewardPoints?: number;
    claimedAmount?: number;
    newWalletBalance?: number;
  } | null;
  onClose: () => void;
}

export default function GiftBoxClaimModal({ result, onClose }: Props) {
  if (!result) return null;

  const isPending = result.status === 'PENDING_APPROVAL';

  const payment = Number(
    result.paymentAmount ?? result.claimedAmount ?? 0
  );
  const bonus = Number(result.bonusAmount || 0);
  const total = payment + bonus;

  const formatMoney = (amount: number) =>
    `৳${amount.toLocaleString('en-IN')}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#071426]/65 backdrop-blur-[3px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] bg-[#F5F7FA] shadow-2xl sm:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banking App Header */}
        <div className="relative overflow-hidden bg-[#102B46] px-5 pb-7 pt-6">
          <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full border-[25px] border-white/[0.035]" />
          <div className="absolute -bottom-24 -left-12 h-44 w-44 rounded-full border-[25px] border-white/[0.035]" />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[1.8px] text-blue-200">
                QUICKPAY BD
              </p>
              <p className="mt-1 text-sm font-bold text-white">
                Reward Program
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-xl">
              🎁
            </div>
          </div>

          <div className="relative mt-7 text-center">
            <div className="mx-auto flex h-[62px] w-[62px] items-center justify-center rounded-full border-[3px] border-white/20 bg-white/10 text-3xl">
              {isPending ? '⏳' : '✓'}
            </div>

            <h2 className="mt-4 text-[22px] font-bold text-white">
              {isPending ? 'Request Submitted' : 'Claim Successful'}
            </h2>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
              <span className={`h-2 w-2 rounded-full ${
                isPending ? 'bg-amber-400' : 'bg-emerald-400'
              }`} />
              <span className="text-[10px] font-bold tracking-wide text-white">
                {isPending ? 'PENDING APPROVAL' : 'SUCCESSFUL'}
              </span>
            </div>

            <p className="mt-3 text-xs text-blue-100/80">
              {isPending
                ? 'আপনার Gift Box Claim Request জমা হয়েছে'
                : 'আপনার Gift Box Claim সম্পন্ন হয়েছে'}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-4 px-4 py-5 sm:px-5">

          {/* Offer Summary */}
          <div className="overflow-hidden rounded-2xl border border-[#E7EBF0] bg-white">
            <div className="flex items-center justify-between border-b border-[#EEF1F4] px-4 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-[#172B4D]">
                  Offer Summary
                </h3>
                <p className="mt-0.5 text-[10px] text-[#8994A5]">
                  আপনার Gift Box-এর সম্পূর্ণ হিসাব
                </p>
              </div>
              <span className="text-lg">📋</span>
            </div>

            <div className="space-y-0 px-4">
              {/* Payment */}
              <div className="flex items-center justify-between border-b border-[#F0F2F5] py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF3FA] text-[#244C76]">
                    <span className="text-lg">💳</span>
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-[#344054]">
                      Add Money
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#98A2B3]">
                      আপনাকে জমা দিতে হবে
                    </p>
                  </div>
                </div>

                <p className="text-[17px] font-bold text-[#172B4D]">
                  {formatMoney(payment)}
                </p>
              </div>

              {/* Bonus */}
              <div className="flex items-center justify-between border-b border-[#F0F2F5] py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F7EF] text-emerald-600">
                    <span className="text-lg">🎁</span>
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-[#344054]">
                      Gift Box Bonus
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#98A2B3]">
                      {isPending ? 'Approval অপেক্ষমাণ' : 'Bonus Amount'}
                    </p>
                  </div>
                </div>

                <p className="text-[17px] font-bold text-[#079455]">
                  +{formatMoney(bonus)}
                </p>
              </div>

              {/* Total */}
              <div className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[12px] font-bold text-[#344054]">
                      Total Offer Value
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#98A2B3]">
                      Payment + Bonus
                    </p>
                  </div>

                  <p className="text-[23px] font-extrabold tracking-tight text-[#087E8B]">
                    {formatMoney(total)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reward Points */}
          {result.remainingRewardPoints !== undefined && (
            <div className="flex items-center justify-between rounded-2xl border border-[#E7EBF0] bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6E5] text-xl">
                  ⭐
                </div>
                <div>
                  <p className="text-[12px] font-bold text-[#344054]">
                    Remaining Reward Points
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#98A2B3]">
                    আপনার অবশিষ্ট পয়েন্ট
                  </p>
                </div>
              </div>

              <p className="text-xl font-extrabold text-[#D97706]">
                {Number(result.remainingRewardPoints).toLocaleString('en-IN')}
              </p>
            </div>
          )}

          {/* Instructions */}
          {isPending && (
            <div className="rounded-2xl border border-[#DCE8F5] bg-[#EDF4FC] p-4">
              <div className="flex items-center gap-2">
                <span className="text-[#244C76]">ⓘ</span>
                <p className="text-[12px] font-bold text-[#173B60]">
                  কীভাবে Bonus পাবেন?
                </p>
              </div>

              <div className="mt-3 space-y-2.5">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 text-xs font-bold text-[#087E8B]">01.</span>
                  <p className="text-[11px] leading-5 text-[#52647A]">
                    এজেন্টের মাধ্যমে {formatMoney(payment)} টাকা Add Money করুন।
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <span className="mt-0.5 text-xs font-bold text-[#087E8B]">02.</span>
                  <p className="text-[11px] leading-5 text-[#52647A]">
                    আপনার পেমেন্ট যাচাই করা হবে।
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <span className="mt-0.5 text-xs font-bold text-[#087E8B]">03.</span>
                  <p className="text-[11px] leading-5 text-[#52647A]">
                    Admin অনুমোদন করলে {formatMoney(bonus)} Bonus Wallet-এ যোগ হবে।
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Wallet Balance */}
          {!isPending && result.newWalletBalance !== undefined && (
            <div className="rounded-2xl border border-[#D7EFE2] bg-white p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#079455]">
                Current Wallet Balance
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#087E5A]">
                {formatMoney(Number(result.newWalletBalance))}
              </p>
            </div>
          )}

          {/* Bottom Button */}
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-[#102B46] py-4 text-[13px] font-bold text-white shadow-md transition hover:bg-[#173B60] active:scale-[0.99]"
          >
            ঠিক আছে
          </button>

          <p className="pb-1 text-center text-[9px] font-medium tracking-[1.5px] text-[#A0A9B5]">
            SECURE • SIMPLE • QUICKPAY BD
          </p>
        </div>
      </div>
    </div>
  );
}
