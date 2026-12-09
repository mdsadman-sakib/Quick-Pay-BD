'use client';

import { useEffect } from 'react';
import { 
  CheckCircle2, Clock, Wallet, TrendingUp, 
  ShieldCheck, Gift 
} from 'lucide-react';

interface Props {
  result: any | null; 
  onClose: () => void;
}

export default function GiftBoxClaimModal({ result, onClose }: Props) {
  
  // ✅ কনসোল লগ: মডালে ডাটা ঢোকার সময় চেক করুন
  useEffect(() => {
    if (result) {
      console.log("🔍 [GiftBox Modal Received Data]:", result);
    }
  }, [result]);

  if (!result) return null;

  const isPending = result.status === 'PENDING_APPROVAL';

  // ✅ এখানে ডাটা এক্সট্রাক্ট করা হচ্ছে (Table এর মতো)
  const payment = Number(result.paymentAmount ?? result.claimedAmount ?? 0);
  const bonus = Number(result.bonusAmount || 0);
  const total = Number(result.totalAmount) || (payment + bonus);

  // ✅ কনসোল লগ: ক্যালকুলেশন চেক করুন
  console.log("🔍 [GiftBox Modal Calculations] => Payment:", payment, "| Bonus:", bonus, "| Total:", total);

  // ✅ ফরম্যাটিং (Table এর মতোই)
  const formatMoney = (amount: number) => `৳${amount.toLocaleString('en-IN')}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4 font-sans animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[32px] sm:rounded-[24px] bg-[#F8FAFC] shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* === HEADER (bKash Style) === */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#E2136E] to-[#C80230] px-5 pb-8 pt-6">
          <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full border-[25px] border-white/[0.08]" />
          <div className="absolute -bottom-24 -left-12 h-44 w-44 rounded-full border-[25px] border-white/[0.08]" />

          <div className="relative flex items-center justify-between z-10">
            <div>
              <p className="text-[11px] font-black tracking-widest text-pink-200 uppercase">
                QuickPay BD
              </p>
              <p className="mt-1 text-[15px] font-bold text-white">
                Reward Program
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 border border-white/20 backdrop-blur-sm shadow-sm">
              <Gift className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="relative mt-6 text-center z-10">
            <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border-[4px] border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
              {isPending ? (
                <Clock className="w-9 h-9 text-amber-300" strokeWidth={2.5} />
              ) : (
                <CheckCircle2 className="w-9 h-9 text-emerald-400" strokeWidth={2.5} />
              )}
            </div>

            <h2 className="mt-4 text-[22px] font-black text-white">
              {isPending ? 'Request Submitted' : 'Claim Successful'}
            </h2>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 backdrop-blur-md">
              <span className={`h-2 w-2 rounded-full ${isPending ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-[10px] font-bold tracking-wide text-white">
                {isPending ? 'PENDING APPROVAL' : 'SUCCESSFUL'}
              </span>
            </div>

            <p className="mt-3 text-[12px] font-medium text-pink-100/90 leading-relaxed px-4">
              {isPending
                ? 'আপনার Gift Box Claim Request সফলভাবে জমা হয়েছে।'
                : 'আপনার Gift Box Claim সম্পন্ন হয়েছে।'}
            </p>
          </div>
        </div>

        {/* === MAIN CONTENT === */}
        <div className="space-y-4 px-4 py-5 sm:px-5 -mt-4 relative z-20">
          
          {/* Offer Summary Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 bg-slate-50">
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">
                  Offer Summary
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-500 font-medium">
                  আপনার Gift Box-এর সম্পূর্ণ হিসাব
                </p>
              </div>
              <span className="text-lg">📋</span>
            </div>

            <div className="space-y-0 px-4">
              {/* Payment */}
              <div className="flex items-center justify-between border-b border-slate-100 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600 border border-pink-100">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-slate-800">
                      Add Money
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500 font-medium">
                      আপনাকে জমা দিতে হবে
                    </p>
                  </div>
                </div>
                <p className="text-[16px] font-black text-slate-900">
                  {formatMoney(payment)}
                </p>
              </div>

              {/* Bonus */}
              <div className="flex items-center justify-between border-b border-slate-100 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-slate-800">
                      Gift Box Bonus
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500 font-medium">
                      {isPending ? 'Approval অপেক্ষমাণ' : 'Bonus Amount'}
                    </p>
                  </div>
                </div>
                <p className="text-[16px] font-black text-emerald-600">
                  +{formatMoney(bonus)}
                </p>
              </div>

              {/* Total */}
              <div className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-bold text-slate-800">
                      Total Offer Value
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500 font-medium">
                      Payment + Bonus
                    </p>
                  </div>
                  <p className="text-[22px] font-black tracking-tight text-[#E2136E]">
                    {formatMoney(total)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reward Points (Optional) */}
          {result.remainingRewardPoints !== undefined && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500 border border-amber-100">
                  <span className="text-xl">⭐</span>
                </div>
                <div>
                  <p className="text-[13px] font-bold text-slate-800">
                    Remaining Points
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500 font-medium">
                    আপনার অবশিষ্ট পয়েন্ট
                  </p>
                </div>
              </div>
              <p className="text-xl font-black text-amber-500">
                {Number(result.remainingRewardPoints).toLocaleString('en-IN')}
              </p>
            </div>
          )}

          {/* Instructions if Pending */}
          {isPending && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <p className="text-[13px] font-bold text-amber-900">
                  কীভাবে Bonus পাবেন?
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-[10px] font-bold shrink-0 mt-0.5">1</span>
                  <p className="text-[12px] leading-relaxed text-amber-800 font-medium">
                    এজেন্টের মাধ্যমে <strong className="font-bold">{formatMoney(payment)}</strong> টাকা Add Money করুন।
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-[10px] font-bold shrink-0 mt-0.5">2</span>
                  <p className="text-[12px] leading-relaxed text-amber-800 font-medium">
                    আপনার পেমেন্ট অ্যাডমিন কর্তৃক যাচাই করা হবে।
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-[10px] font-bold shrink-0 mt-0.5">3</span>
                  <p className="text-[12px] leading-relaxed text-amber-800 font-medium">
                    অনুমোদন পেলে <strong className="font-bold">{formatMoney(bonus)}</strong> বোনাস আপনার ওয়ালেটে যোগ হবে।
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Wallet Balance if Success */}
          {!isPending && result.newWalletBalance !== undefined && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Wallet className="w-4 h-4 text-emerald-700" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Current Wallet Balance
                </p>
              </div>
              <p className="text-[24px] font-black text-emerald-800">
                {formatMoney(Number(result.newWalletBalance))}
              </p>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E2136E] to-[#C80230] py-4 text-[15px] font-bold text-white shadow-lg shadow-pink-600/20 transition hover:opacity-90 active:scale-[0.98] mt-2"
          >
            ঠিক আছে, বুঝেছি
            <CheckCircle2 className="w-5 h-5" />
          </button>

          <p className="pb-2 text-center text-[9px] font-bold tracking-widest text-slate-400 uppercase">
            Secure • Simple • QuickPay BD
          </p>
        </div>
      </div>
    </div>
  );
}