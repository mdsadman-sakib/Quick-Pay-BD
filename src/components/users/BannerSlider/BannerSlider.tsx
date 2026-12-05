'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '@/components/lib/api';
import ExchangeOfferCard from './ExchangeOfferCard';

interface Banner {
  _id: string;
  title: string;
  imageUrl: string;
  link?: string;
  enabled?: boolean;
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

const AUTO_SLIDE_MS = 5000;

export default function BannerSlider() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // fetch
  useEffect(() => {
    api
      .get('/banners')
      .then((res) => setBanners(res.data?.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ✅ Only enabled banners
  const enabledBanners = banners.filter((b) => b.enabled !== false);

  // split
  const offers = enabledBanners.filter((b) => b.offerType === 'exchange-offer');
  const normal = enabledBanners.filter((b) => b.offerType !== 'exchange-offer');

  // auto slide
  useEffect(() => {
    if (normal.length <= 1 || paused) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % normal.length);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(id);
  }, [normal.length, paused]);

  // scroll to active
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[activeIndex] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - el.offsetLeft,
        behavior: 'smooth',
      });
    }
  }, [activeIndex]);

  // manual nav
  const goTo = (i: number) => {
    if (i < 0) i = normal.length - 1;
    if (i >= normal.length) i = 0;
    setActiveIndex(i);
  };

  // swipe sync
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const childCenter = c.offsetLeft + c.clientWidth / 2 - el.offsetLeft;
      const dist = Math.abs(childCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    });
    setActiveIndex(closest);
  };

  if (loading) {
    return (
      <div className="px-3 sm:px-4">
        <div className="w-full h-44 rounded-2xl bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!enabledBanners.length) return null;

  return (
    <div className="px-3 sm:px-4 space-y-3">
      {/* ─── Exchange Offers (priority) ─── */}
      {offers.length > 0 && (
        <div className="space-y-3">
          {offers.map((o) => (
            <ExchangeOfferCard key={o._id} banner={o} />
          ))}
        </div>
      )}

      {/* ─── Normal Banners — carousel ─── */}
      {normal.length > 0 && (
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            ref={scrollRef}
            onScroll={onScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-hide scroll-smooth"
          >
            {normal.map((b, i) => (
              <div
                key={b._id}
                className="min-w-full snap-center shrink-0 relative rounded-2xl overflow-hidden shadow-lg group"
              >
                {b.link ? (
                  <a
                    href={b.link}
                    target="_blank"
                    rel="noreferrer"
                    className="block"
                  >
                    <BannerImage banner={b} active={i === activeIndex} />
                  </a>
                ) : (
                  <BannerImage banner={b} active={i === activeIndex} />
                )}
              </div>
            ))}
          </div>

          {/* Prev / Next */}
          {normal.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="Previous banner"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity sm:opacity-100 sm:bg-black/30 z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="Next banner"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity sm:opacity-100 sm:bg-black/30 z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Dots */}
          {normal.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
              {normal.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`transition-all rounded-full ${
                    i === activeIndex
                      ? 'w-6 h-1.5 bg-white shadow-md'
                      : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BannerImage({ banner, active }: { banner: Banner; active: boolean }) {
  return (
    <div className="relative w-full h-44 sm:h-52 bg-slate-100">
      <Image
        src={banner.imageUrl}
        alt={banner.title || 'Banner'}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        priority={active}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
    </div>
  );
}