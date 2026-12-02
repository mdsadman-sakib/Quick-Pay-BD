export type NotificationType =
  | 'TRANSACTION'
  | 'TRANSACTION_APPROVED'
  | 'TRANSACTION_REJECTED'
  | 'ADD_MONEY_REQUEST'
  | 'ADD_MONEY_APPROVED'
  | 'ADD_MONEY_REJECTED'
  | 'SEND_MONEY'
  | 'BANKING'
  | 'BANKING_APPROVED'
  | 'BANKING_REJECTED'
  | 'RECHARGE'
  | 'RECHARGE_ADMIN'
  | 'BILL_PAYMENT'
  | 'BILL_PAYMENT_ADMIN'
  | 'DRIVE_PACK'
  | 'DRIVE_PACK_ADMIN'
  | 'AKASH_BILL'
  | 'AKASH_BILL_ADMIN'
  | 'ECOMMERCE'
  | 'ECOMMERCE_ADMIN'
  | 'SUPPORT_TICKET'
  | 'SUPPORT_REPLY'
  | 'ACCOUNT_UPDATE'
  | 'NEW_ADMIN'
  | 'NOTICE'
  | 'BANNER'
  | 'BROADCAST';

export interface AppNotification {
  _id: string;
  recipientId: string;
  recipientType: 'USER' | 'ADMIN';
  senderId?: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  soundEnabled: boolean;
  pushEnabled: boolean;
  transactionNotifications: boolean;
  accountNotifications: boolean;
  promotionalNotifications: boolean;
  volume: number; // 0–1
}