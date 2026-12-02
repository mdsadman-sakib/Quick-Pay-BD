import { api } from '@/components/lib/api';
import {
  GiftBox,
  ClaimResult,
  ClaimPendingResult,
} from '@/types/giftBox';

// ─── USER ─────────────────────────
export const fetchMyGiftBox = async (): Promise<GiftBox | null> => {
  const res = await api.get('/gift-box/my');
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const claimGiftBox = async (
  giftBoxId: string,
): Promise<ClaimPendingResult> => {
  const res = await api.post('/gift-box/claim', { giftBoxId });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const fetchMyProfile = async () => {
  const res = await api.get('/auth/me');
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

// ─── ADMIN ────────────────────────
export const adminCreateGiftBox = async (payload: {
  userId: string;
  rewardPointsUsed: number;
  bonusAmount: number;
  paymentAmount: number;
  title: string;
  description?: string;
}) => {
  const res = await api.post('/gift-box/gift-boxes', payload);
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const adminListGiftBoxes = async (params?: {
  userId?: string;
  status?: string;
}): Promise<GiftBox[]> => {
  const res = await api.get('/gift-box/gift-boxes', { params });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const adminApproveGiftBox = async (id: string) => {
  const res = await api.post(`/gift-box/gift-boxes/${id}/approve`);
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const adminRejectGiftBox = async (id: string, reason?: string) => {
  const res = await api.post(`/gift-box/gift-boxes/${id}/reject`, { reason });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

// ✅ Delete single
export const adminDeleteGiftBox = async (id: string) => {
  const res = await api.delete(`/gift-box/gift-boxes/${id}`);
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

// ✅ Bulk delete history
export const adminDeleteGiftBoxHistory = async (userId?: string) => {
  const res = await api.delete('/gift-box/gift-boxes/history/all', {
    params: { userId },
  });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const adminSetRewardPoints = async (userId: string, points: number) => {
  const res = await api.post('/gift-box/reward-points/set', {
    userId,
    points,
  });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const adminAdjustRewardPoints = async (userId: string, delta: number) => {
  const res = await api.post('/gift-box/reward-points/adjust', {
    userId,
    delta,
  });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};

export const adminListUsers = async (params?: {
  limit?: number;
  q?: string;
}) => {
  const res = await api.get('/admin/users', { params });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
};