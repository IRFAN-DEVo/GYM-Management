import { z } from 'zod';

export const renewalSchema = z.object({
  planName: z.string().min(1, { message: 'Please select a membership plan.' }),
  durationMonths: z.coerce.number().min(1, { message: 'Duration must be at least 1 month.' }),
  amount: z.coerce.number().min(0, { message: 'Amount must be a positive number.' }),
  paymentDate: z.string().min(10, { message: 'Please select a valid payment date.' }),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'bank_transfer'] as const),
  paymentStatus: z.enum(['paid', 'pending'] as const),
});

export type RenewalFormData = z.infer<typeof renewalSchema>;
