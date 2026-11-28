import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MembershipPlan, MembershipRecord } from '../types/membership';
import { DEFAULT_MEMBERSHIP_PLANS, DEMO_MEMBERSHIP_RECORDS } from '../data/demoData';
import { generateId } from '../lib/utils';
import { calculateExpiryDate, getDaysRemaining } from '../lib/dateUtils';
import { PaymentMethod, PaymentStatus } from '../types/payment';
import { usePaymentStore } from './paymentStore';

interface MembershipState {
  plans: MembershipPlan[];
  records: MembershipRecord[];
  addPlan: (plan: Omit<MembershipPlan, 'id'>) => void;
  updatePlan: (id: string, updates: Partial<MembershipPlan>) => void;
  togglePlanStatus: (id: string) => void;
  createInitialRecord: (record: Omit<MembershipRecord, 'id' | 'createdAt'>) => MembershipRecord;
  renewMembership: (data: {
    memberId: string;
    planName: string;
    durationMonths: number;
    amount: number;
    paymentDate: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
  }) => { record: MembershipRecord };
  getMemberCurrentRecord: (memberId: string) => MembershipRecord | undefined;
  getMemberRecordHistory: (memberId: string) => MembershipRecord[];
  resetToDemo: () => void;
}

export const useMembershipStore = create<MembershipState>()(
  persist(
    (set, get) => ({
      plans: DEFAULT_MEMBERSHIP_PLANS,
      records: DEMO_MEMBERSHIP_RECORDS,
      addPlan: (plan) => {
        const newPlan: MembershipPlan = {
          ...plan,
          id: generateId('plan'),
        };
        set((state) => ({ plans: [...state.plans, newPlan] }));
      },
      updatePlan: (id, updates) => {
        set((state) => ({
          plans: state.plans.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }));
      },
      togglePlanStatus: (id) => {
        set((state) => ({
          plans: state.plans.map((p) =>
            p.id === id ? { ...p, isActive: !p.isActive } : p
          ),
        }));
      },
      createInitialRecord: (data) => {
        const newRecord: MembershipRecord = {
          ...data,
          id: generateId('rec'),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ records: [newRecord, ...state.records] }));
        return newRecord;
      },
      renewMembership: (data) => {
        const { memberId, planName, durationMonths, amount, paymentDate, paymentMethod, paymentStatus } = data;
        const currentRecord = get().getMemberCurrentRecord(memberId);

        // SPECIFICATION RULE:
        // If existing membership is still active, extend the new membership from the current expiry date.
        // If the membership has expired (or none), start the new membership from the selected renewal date.
        let newStartDate = paymentDate;
        if (currentRecord) {
          const daysLeft = getDaysRemaining(currentRecord.expiryDate);
          if (daysLeft >= 0) {
            newStartDate = currentRecord.expiryDate;
          }
        }

        const newExpiryDate = calculateExpiryDate(newStartDate, durationMonths);
        const newRecordId = generateId('rec');

        const newRecord: MembershipRecord = {
          id: newRecordId,
          memberId,
          planName,
          startDate: newStartDate,
          expiryDate: newExpiryDate,
          amount,
          status: 'active',
          createdAt: new Date().toISOString(),
        };

        // If previous active record exists, mark it as historical/expired
        const updatedRecords = get().records.map((r) =>
          r.memberId === memberId && r.status === 'active'
            ? { ...r, status: 'expired' as const }
            : r
        );

        set({
          records: [newRecord, ...updatedRecords],
        });

        // Always create a payment record consistent with payment status
        usePaymentStore.getState().addPayment({
          memberId,
          membershipRecordId: newRecordId,
          amount,
          paymentDate,
          paymentMethod,
          status: paymentStatus,
          description: `Renewal - ${planName} (${durationMonths} mo)`,
        });

        return { record: newRecord };
      },
      getMemberCurrentRecord: (memberId: string) => {
        const memberRecords = get().records.filter((r) => r.memberId === memberId);
        // Find active record first, or latest created record
        const activeRec = memberRecords.find((r) => {
          const daysLeft = getDaysRemaining(r.expiryDate);
          return r.status === 'active' && daysLeft >= 0;
        });
        if (activeRec) return activeRec;

        // Return latest record by startDate or createdAt
        return memberRecords.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0];
      },
      getMemberRecordHistory: (memberId: string) => {
        return get()
          .records.filter((r) => r.memberId === memberId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      resetToDemo: () =>
        set({
          plans: DEFAULT_MEMBERSHIP_PLANS,
          records: DEMO_MEMBERSHIP_RECORDS,
        }),
    }),
    {
      name: 'iron_fitness_memberships',
    }
  )
);
