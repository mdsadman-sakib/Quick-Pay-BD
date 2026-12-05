'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { api } from '@/components/lib/api';

interface Banner {
  _id: string;
  title: string;
  imageUrl: string;
  link?: string;
  enabled?: boolean;
}

export default function BannerGrid() {
  const [banners, setBanners] = useState<Banner[]>([]);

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

  if (!banners.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {banners.map((b, i) => {
        const content = (
          <div className="relative rounded-2xl overflow-hidden bg-slate-100 shadow-md group aspect-[2/1]">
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
        return b.link ? (
          <a key={b._id} href={b.link} target="_blank" rel="noreferrer" className="block">
            {content}
          </a>
        ) : (
          <div key={b._id}>{content}</div>
        );
      })}
    </div>
  );
}