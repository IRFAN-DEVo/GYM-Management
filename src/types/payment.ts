export type PaymentMethod = 'cash' | 'upi' | 'card' | 'bank_transfer';
export type PaymentStatus = 'paid' | 'pending';

export interface Payment {
  id: string;
  memberId: string;
  membershipRecordId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  description: string | null;
  createdAt: string;
}
