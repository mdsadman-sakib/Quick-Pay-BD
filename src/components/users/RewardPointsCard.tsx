'use client';

export default function RewardPointsCard({ points }: { points: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 p-6 text-white shadow-lg">
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-white/10" />

      <div className="relative">
        <div className="flex items-center gap-2 text-sm font-medium opacity-90">
          <span className="text-xl">⭐</span>
          <span>Reward Points</span>
        </div>
        <p className="mt-2 text-5xl font-extrabold tracking-tight">
          {points.toLocaleString()}
        </p>
        <p className="mt-3 text-xs opacity-90">
          Gift Box claim করতে এই পয়েন্ট ব্যবহার করুন
        </p>
      </div>
    </div>
  );
}