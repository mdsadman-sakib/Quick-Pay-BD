'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Sparkles, Clock, ArrowRight } from 'lucide-react';

interface Banner {
  _id: string;
  title: string;
  imageUrl: string;
  link?: string;
  offerType?: 'banner' | 'exchange-offer';
  offerTitle?: string;
  offerDescription?: string;
  ctaLabel?: string;
  ctaLink?: string;
  startsAt?: string | null;
  endsAt?: string | null;
  badgeText?: string;
  accentColor?: string;
}

function useCountdown(endsAt?: string | null) {
  const [timeLeft, setTimeLeft] = useState<{
    d: number;
    h: number;
    m: number;
    s: number;
  } | null>(null);

  useEffect(() => {
    if (!endsAt) return;
    const tick = () => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return timeLeft;
}

export default function ExchangeOfferCard({ banner }: { banner: Banner }) {
  const cd = useCountdown(banner.endsAt);
  const accent = banner.accentColor || '#2563eb';
  const href = banner.ctaLink || banner.link || '#';

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-xl text-white"
      style={{
        background: `linear-gradient(135deg, ${accent} 0%, ${accent}cc 55%, #0f172a 100%)`,
      }}
    >
      {/* Background image */}
      {banner.imageUrl && (
        <div className="absolute inset-0">
          <Image
            src={banner.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 600px"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        </div>
      )}

      {/* Soft glow */}
      <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/20 blur-3xl" />

      <div className="relative p-4 sm:p-5 space-y-3">
        {/* Badge */}
        {banner.badgeText && (
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/25 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wide ring-1 ring-white/20">
            <Sparkles className="w-3 h-3" />
            {banner.badgeText}
          </div>
        )}

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold leading-tight drop-shadow-md">
          {banner.offerTitle || banner.title}
        </h3>

        {/* Description */}
        {banner.offerDescription && (
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed line-clamp-2">
            {banner.offerDescription}
          </p>
        )}

        {/* Countdown */}
        {cd && (
          <div className="flex items-center gap-1.5 text-[11px] font-mono flex-wrap">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-white/80">শেষ হচ্ছে:</span>
            <div className="flex gap-1">
              {cd.d > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-white/25 backdrop-blur font-bold tabular-nums">
                  {cd.d}d
                </span>
              )}
              <span className="px-1.5 py-0.5 rounded-md bg-white/25 backdrop-blur font-bold tabular-nums">
                {String(cd.h).padStart(2, '0')}h
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-white/25 backdrop-blur font-bold tabular-nums">
                {String(cd.m).padStart(2, '0')}m
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-white/25 backdrop-blur font-bold tabular-nums">
                {String(cd.s).padStart(2, '0')}s
              </span>
            </div>
          </div>
        )}

        {/* CTA */}
        <a
          href={href}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 active:scale-95 transition-all shadow-lg"
        >
          {banner.ctaLabel || 'এখনই দেখুন'}
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}