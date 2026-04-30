export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  walletBalance: number;
  totalSpent: number;
  totalOrders: number;
  weeklySpent: number;
  supportPin: string;
  isVerified: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface DiamondPackage {
  id: string;
  name: string;
  diamondsCount: number;
  priceBDT: number;
  category: 'diamonds' | 'special' | 'combo' | 'membership' | 'level-up' | 'weekly-offer' | 'unipin';
  image?: string;
  description?: string;
  isMembership?: boolean;
}

export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'waiting_verification';

export interface Order {
  id: string;
  userId: string;
  ffUid: string;
  region: string;
  packageId: string;
  packageName: string;
  amount: number;
  status: OrderStatus;
  paymentMethod: string;
  transactionId: string;
  createdAt: any;
  updatedAt: any;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  type: 'fixed' | 'percent';
  expiresAt: string;
}
