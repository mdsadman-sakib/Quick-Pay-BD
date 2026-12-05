'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { api } from '@/components/lib/api';

interface Banner {
  _id: string;
  title: string;
  imageUrl: string;
  link?: string;
  enabled?: boolean;
}

const AUTO_SLIDE_MS = 5000;

export default function BannerHorizontalScroll() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get('/banners')
      .then((res) => {
        const list = res.data?.data ?? [];
        // ✅ Only enabled banners
        setBanners(list.filter((b: Banner) => b.enabled !== false));
      })
      .catch(() => {});
  }, []);

  // auto slide
  useEffect(() => {
    if (banners.length <= 1 || paused) return;
    const id = setInterval(() => {
      setActiveIndex((p) => (p + 1) % banners.length);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(id);
  }, [banners.length, paused]);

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

  if (!banners.length) return null;

  return (
    <div
      className="relative -mx-3 px-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-hide scroll-smooth"
      >
        {banners.map((b, i) => {
          const img = (
            <div className="relative w-full h-44 sm:h-56 rounded-2xl overflow-hidden bg-slate-100 group shadow-md">
              <Image
                src={b.imageUrl}
                alt={b.title || 'Banner'}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                priority={i === 0}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>
          );
          return (
            <div
              key={b._id}
              className="min-w-[85%] sm:min-w-[45%] snap-center shrink-0"
            >
              {b.link ? (
                <a href={b.link} target="_blank" rel="noreferrer">
                  {img}
                </a>
              ) : (
                img
              )}
            </div>
          );
        })}
      </div>

      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
          {banners.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`transition-all rounded-full ${
                i === activeIndex
                  ? 'w-6 h-1.5 bg-white shadow-md'
                  : 'w-1.5 h-1.5 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}