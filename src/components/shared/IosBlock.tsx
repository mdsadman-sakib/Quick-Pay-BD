'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

function detectIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iOS = /iPad|iPhone|iPod/i.test(ua);
  const iPadOS = /Macintosh/i.test(ua) && typeof document !== 'undefined' && 'ontouchend' in document;
  return iOS || iPadOS;
}

export function IosBlock({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const ios = detectIos();
    setIsIos(ios);
    setChecked(true);
    if (ios && pathname !== '/unsupported-ios') router.replace('/unsupported-ios');
  }, [pathname, router]);

  if (!checked) return null;
  if (isIos) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-primary/5">
        <div className="text-center px-6">
          <h1 className="text-xl font-bold mb-2">iOS Not Supported</h1>
          <p className="text-sm text-muted-foreground">Please use Android or a desktop browser.</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}