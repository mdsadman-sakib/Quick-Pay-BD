export type GiftBoxStatus =
  | 'LOCKED'
  | 'AVAILABLE'
  | 'PENDING_APPROVAL'
  | 'CLAIMED'
  | 'REJECTED'
  | 'EXPIRED';

export interface GiftBoxUser {
  _id: string;
  fullName?: string;
  phone?: string;
  userId?: string;
}

export interface GiftBox {
  _id: string;
  userId: string | GiftBoxUser;
  rewardPointsUsed: number;
  bonusAmount: number;
  paymentAmount: number;
  totalAmount: number;
  status: GiftBoxStatus;
  title: string;
  description?: string;
  claimedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedAt?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  expiresAt?: string;
  createdAt: string;
  createdBy?: string | { _id: string; fullName?: string; role?: string };
}

export interface ClaimResult {
  success: boolean;
  claimedAmount: number;
  remainingRewardPoints: number;
  newWalletBalance: number;
}

export interface ClaimPendingResult {
  success: boolean;
  message: string;
  status: 'PENDING_APPROVAL';
  bonusAmount: number;
  remainingRewardPoints: number;
}