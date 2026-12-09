'use client';

export default function RewardPointsCard({ points }: { points: number }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E2136E] via-[#F6921E] to-[#EC1C24] p-6 text-white shadow-lg">
      {/* Background Decoration */}
      <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-white/10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-48 w-48 rounded-full bg-white/5 blur-2xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 text-[13px] font-bold tracking-wide opacity-90">
          <span className="text-2xl drop-shadow-md">⭐</span>
          <span className="uppercase">Reward Points</span>
        </div>
        
        <div className="mt-3 flex items-end gap-2">
          <p className="text-5xl font-black tracking-tighter drop-shadow-md">
            {points.toLocaleString()}
          </p>
          <span className="text-[13px] font-bold mb-1.5 opacity-80">Points</span>
        </div>
        
        <div className="mt-4 inline-flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
          <span className="text-[11px] font-semibold">
            🎁 Gift Box claim করতে এই পয়েন্ট ব্যবহার করুন
          </span>
        </div>
      </div>
    </div>
  );
}