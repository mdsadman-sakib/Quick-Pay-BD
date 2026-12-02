'use client';

export function SupportAvailability() {
  return (
    <div className="px-4 -mt-10 relative z-10">
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white shadow-lg border border-slate-100 w-fit mx-auto">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="text-[11.5px] font-bold text-slate-700">
          Available Now · Avg reply: 2 min
        </span>
      </div>
    </div>
  );
}