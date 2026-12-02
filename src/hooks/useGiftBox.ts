'use client';

import { useCallback, useEffect, useState } from 'react';

import { GiftBox, ClaimResult, ClaimPendingResult } from '@/types/giftBox';
import { claimGiftBox, fetchMyGiftBox } from '@/components/lib/giftBox';

export function useGiftBox() {
  const [box, setBox] = useState<GiftBox | null>(null);
  const [claimResult, setClaimResult] = useState<
    ClaimResult | ClaimPendingResult | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMyGiftBox();
      console.log('🎁 useGiftBox load:', data); // ✅ debug
      setBox(data);
      setError(null);
    } catch (e: any) {
      console.error('🎁 useGiftBox error:', e.message); // ✅ debug
      setError(e.message);
      setBox(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const claim = useCallback(async () => {
    if (!box) return;
    setClaiming(true);
    setError(null);
    try {
      const result = await claimGiftBox(box._id);
      setClaimResult(result);
      setBox(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setClaiming(false);
    }
  }, [box]);

  return {
    box,
    claimResult,
    loading,
    claiming,
    error,
    claim,
    reload: load, // ✅ reload export
    clearClaimResult: () => setClaimResult(null),
  };
}