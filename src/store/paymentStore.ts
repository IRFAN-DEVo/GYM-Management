import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Payment } from '../types/payment';
import { DEMO_PAYMENTS } from '../data/demoData';
import { generateId } from '../lib/utils';

interface PaymentState {
  payments: Payment[];
  addPayment: (payment: Omit<Payment, 'id' | 'createdAt'>) => Payment;
  getMemberPayments: (memberId: string) => Payment[];
  resetToDemo: () => void;
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => ({
      payments: DEMO_PAYMENTS,
      addPayment: (data) => {
        const newPayment: Payment = {
          ...data,
          id: generateId('pay'),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          payments: [newPayment, ...state.payments],
        }));
        return newPayment;
      },
      getMemberPayments: (memberId: string) => {
        return get().payments.filter((p) => p.memberId === memberId);
      },
      resetToDemo: () => set({ payments: DEMO_PAYMENTS }),
    }),
    {
      name: 'iron_fitness_payments',
    }
  )
);
