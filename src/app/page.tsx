'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/components/lib/auth';
import LoadingPAge from '@/components/shared/LoadingPAge';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(isAuthenticated() ? '/' : '/login');
  }, [router]);

  return (
    <div>
      <LoadingPAge />
    </div>
  );
}