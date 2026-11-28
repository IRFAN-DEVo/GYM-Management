import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Member } from '../types/member';
import { DEMO_MEMBERS } from '../data/demoData';
import { generateId, generateMemberCode } from '../lib/utils';
import { calculateExpiryDate } from '../lib/dateUtils';
import { MemberFormData } from '../schemas/memberSchema';
import { useMembershipStore } from './membershipStore';
import { usePaymentStore } from './paymentStore';

interface MemberState {
  members: Member[];
  addMember: (data: MemberFormData) => { member: Member };
  updateMember: (id: string, updates: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  getMemberById: (id: string) => Member | undefined;
  resetToDemo: () => void;
}

export const useMemberStore = create<MemberState>()(
  persist(
    (set, get) => ({
      members: DEMO_MEMBERS,
      addMember: (data: MemberFormData) => {
        const memberId = generateId('mem');
        const existingCodes = get().members.map((m) => m.memberCode);
        const memberCode = generateMemberCode(existingCodes);
        const now = new Date().toISOString();

        // 1. Calculate expiry date
        const expiryDate = calculateExpiryDate(data.joiningDate, data.durationMonths);

        // Find plan name if available
        const plans = useMembershipStore.getState().plans;
        const selectedPlan = plans.find((p) => p.id === data.membershipPlanId);
        const planName = selectedPlan ? selectedPlan.name : `${data.durationMonths} Month Plan`;

        // 2. Create the initial membership record
        const membershipRecord = useMembershipStore.getState().createInitialRecord({
          memberId,
          planName,
          startDate: data.joiningDate,
          expiryDate,
          amount: data.amount,
          status: 'active',
        });

        // 3. Create payment record
        usePaymentStore.getState().addPayment({
          memberId,
          membershipRecordId: membershipRecord.id,
          amount: data.amount,
          paymentDate: data.joiningDate,
          paymentMethod: data.paymentMethod,
          status: data.paymentStatus,
          description: `Initial Membership - ${planName}`,
        });

        // 4. Create and save member
        const newMember: Member = {
          id: memberId,
          memberCode,
          fullName: data.fullName,
          phoneNumber: data.phoneNumber,
          photo: data.photo || null,
          joiningDate: data.joiningDate,
          membershipId: membershipRecord.id,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          members: [newMember, ...state.members],
        }));

        return { member: newMember };
      },
      updateMember: (id: string, updates: Partial<Member>) => {
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m
          ),
        }));
      },
      deleteMember: (id: string) => {
        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
        }));
      },
      getMemberById: (id: string) => {
        return get().members.find((m) => m.id === id);
      },
      resetToDemo: () => set({ members: DEMO_MEMBERS }),
    }),
    {
      name: 'iron_fitness_members',
    }
  )
);
