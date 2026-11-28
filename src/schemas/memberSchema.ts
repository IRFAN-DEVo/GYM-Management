import { z } from 'zod';

export const memberFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: 'Full name must be at least 2 characters.' })
    .max(80, { message: 'Full name cannot exceed 80 characters.' }),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, {
      message: 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).',
    }),
  photo: z.string().nullable().optional(),
  membershipPlanId: z.string().min(1, { message: 'Please select a membership plan.' }),
  joiningDate: z.string().min(10, { message: 'Please select a valid joining date.' }),
  durationMonths: z.coerce.number().min(1, { message: 'Duration must be at least 1 month.' }),
  amount: z.coerce.number().min(0, { message: 'Amount must be greater than or equal to 0.' }),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'bank_transfer'] as const, {
    required_error: 'Please select a payment method.',
  }),
  paymentStatus: z.enum(['paid', 'pending'] as const, {
    required_error: 'Please select payment status.',
  }),
});

export type MemberFormData = z.infer<typeof memberFormSchema>;

export const editMemberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: 'Full name must be at least 2 characters.' }),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, {
      message: 'Please enter a valid 10-digit Indian mobile number.',
    }),
  photo: z.string().nullable().optional(),
});

export type EditMemberFormData = z.infer<typeof editMemberSchema>;
