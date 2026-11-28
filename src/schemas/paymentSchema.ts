import { z } from 'zod';

export const paymentSchema = z.object({
  amount: z.coerce.number().min(1, { message: 'Amount must be greater than 0.' }),
  paymentDate: z.string().min(10, { message: 'Please select payment date.' }),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'bank_transfer'] as const),
  status: z.enum(['paid', 'pending'] as const),
  description: z.string().optional(),
});

export type PaymentFormData = z.infer<typeof paymentSchema>;
