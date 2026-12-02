export interface Admin { _id: string; fullName: string; email: string; username: string; role: string; status: string }
export interface User {
  _id: string; fullName: string; username: string; phone: string; email?: string; userId: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'BLOCKED';
  kycStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  location?: { lat: number; lng: number };
  createdAt: string;
  wallet?: { availableBalance: number; walletId: string };
}
export interface Wallet { _id: string; userId: string; walletId: string; availableBalance: number; pendingBalance: number; frozenBalance: number; status: 'ACTIVE' | 'FROZEN'; currency: string }
export interface Transaction { _id: string; transactionId: string; type: string; status: string; amount: number; fee: number; commission: number; senderId?: User | string; receiverId?: User | string; description?: string; createdAt: string }
export interface AddMoneyRequest {
  _id: string; userId: User; amount: number; paymentMethod: string; senderNumber: string; transactionRef: string;
  proofUrl?: string; status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string; internalNotes?: string; reviewedAt?: string; transactionId?: string; createdAt: string;
}
export interface Service { _id: string; key: string; name: string; enabled: boolean }
export interface ExchangeRate { _id: string; currency: string; buyRate: number; sellRate: number; enabled: boolean }
export interface Commission { _id: string; service: string; type: string; value: number; feeType: string; feeValue: number; enabled: boolean }
export interface DashboardStats { totalUsers: number; activeUsers: number; blockedUsers: number; totalBalance: number; pendingAddMoney: number; totalTransactions: number; todayTransactions: number }
export interface Notice { _id: string; title: string; body: string; imageUrl?: string; published: boolean; expiresAt?: string }
export interface Banner { _id: string; title: string; imageUrl: string; linkUrl?: string; order: number; popup: boolean; enabled: boolean }
export interface SupportTicket { _id: string; userId: User; subject: string; category: string; priority: string; status: string; createdAt: string }
export interface Paginated<T> { rows: T[]; total: number; page: number; limit: number }