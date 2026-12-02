
'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/components/lib/api';

interface RewardPointsResponse {
  success: boolean;
  data?: {
    rewardPoints: number;
  };
  message?: string;
}

export function useRewardPoints() {
  const [points, setPoints] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get<RewardPointsResponse>(
        '/gift-box/reward-points'
      );

      console.log('Reward API Response:', res.data);

      if (res.data.success && res.data.data) {
        setPoints(Number(res.data.data.rewardPoints ?? 0));
      } else {
        console.error('Invalid Reward API Response:', res.data);
      }
    } catch (error: any) {
      console.error(
        'Reward Points API Error:',
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();

    const interval = setInterval(load, 30_000);

    return () => clearInterval(interval);
  }, [load]);

  return {
    points,
    loading,
    reload: load,
  };
}
