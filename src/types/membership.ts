export interface MembershipPlan {
  id: string;
  name: string;
  durationMonths: number;
  price: number;
  isActive: boolean;
}

export interface MembershipRecord {
  id: string;
  memberId: string;
  planName: string;
  startDate: string;
  expiryDate: string;
  amount: number;
  status: 'active' | 'expired';
  createdAt: string;
}
