import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentSchema, PaymentFormData } from '../../schemas/paymentSchema';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { usePaymentStore } from '../../store/paymentStore';
import { Member } from '../../types/member';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface AddPaymentDialogProps {
  member: Member;
  membershipRecordId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddPaymentDialog: React.FC<AddPaymentDialogProps> = ({
  member,
  membershipRecordId,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const addPayment = usePaymentStore((state) => state.addPayment);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: 1500,
      paymentDate: format(new Date(), 'yyyy-MM-dd'),
      paymentMethod: 'upi',
      status: 'paid',
      description: 'Membership Fee Payment',
    },
  });

  const onSubmit = (data: PaymentFormData) => {
    try {
      addPayment({
        memberId: member.id,
        membershipRecordId: membershipRecordId || 'custom_payment',
        amount: Number(data.amount),
        paymentDate: data.paymentDate,
        paymentMethod: data.paymentMethod,
        status: data.status,
        description: data.description || 'Gym Payment',
      });

      toast.success('Payment recorded successfully.');
      onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      toast.error('Failed to record payment.');
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Record Payment"
      description={`Record manual payment for ${member.fullName}`}
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <Input
          type="number"
          label="Amount (₹) *"
          error={errors.amount?.message}
          {...register('amount')}
        />

        <Input
          type="date"
          label="Payment Date *"
          error={errors.paymentDate?.message}
          {...register('paymentDate')}
        />

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">Payment Method *</label>
          <select
            {...register('paymentMethod')}
            className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="upi">UPI</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">Status *</label>
          <select
            {...register('status')}
            className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <Input
          label="Description / Notes"
          placeholder="e.g. Monthly fee / Personal Training"
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Save Payment
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
