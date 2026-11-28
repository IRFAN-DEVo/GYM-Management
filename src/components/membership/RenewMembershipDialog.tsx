import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { renewalSchema, RenewalFormData } from '../../schemas/membershipSchema';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useMembershipStore } from '../../store/membershipStore';
import { Member } from '../../types/member';
import { MembershipRecord } from '../../types/membership';
import { calculateExpiryDate, formatDate, getDaysRemaining } from '../../lib/dateUtils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Calendar, ShieldAlert, Sparkles } from 'lucide-react';

interface RenewMembershipDialogProps {
  member: Member;
  currentRecord?: MembershipRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const RenewMembershipDialog: React.FC<RenewMembershipDialogProps> = ({
  member,
  currentRecord,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const plans = useMembershipStore((state) => state.plans.filter((p) => p.isActive));
  const renewMembership = useMembershipStore((state) => state.renewMembership);

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const daysLeft = currentRecord ? getDaysRemaining(currentRecord.expiryDate) : -1;
  const isStillActive = daysLeft >= 0;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RenewalFormData>({
    resolver: zodResolver(renewalSchema),
    defaultValues: {
      planName: plans[0]?.name || 'Monthly Standard',
      durationMonths: plans[0]?.durationMonths || 1,
      amount: plans[0]?.price || 1500,
      paymentDate: todayStr,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
    },
  });

  const selectedPlanName = watch('planName');
  const watchedDuration = watch('durationMonths');
  const watchedPaymentDate = watch('paymentDate');

  useEffect(() => {
    const plan = plans.find((p) => p.name === selectedPlanName);
    if (plan) {
      setValue('durationMonths', plan.durationMonths);
      setValue('amount', plan.price);
    }
  }, [selectedPlanName, plans, setValue]);

  // SPECIFICATION RULE:
  // "If the existing membership is still active, extend the new membership from the current expiry date.
  // If the membership has expired, start the new membership from the selected renewal date."
  const effectiveStartDate = isStillActive && currentRecord ? currentRecord.expiryDate : watchedPaymentDate;
  const calculatedNewExpiry = effectiveStartDate && watchedDuration
    ? calculateExpiryDate(effectiveStartDate, Number(watchedDuration))
    : '';

  const onSubmit = (data: RenewalFormData) => {
    try {
      renewMembership({
        memberId: member.id,
        planName: data.planName,
        durationMonths: Number(data.durationMonths),
        amount: Number(data.amount),
        paymentDate: data.paymentDate,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
      });

      toast.success(`Membership renewed successfully for ${member.fullName}!`);
      onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      toast.error('Failed to renew membership.');
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Renew Membership"
      description={`Extend or restart membership plan for ${member.fullName}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Logic explanation banner */}
        <div className="p-3 rounded-lg border bg-slate-50 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            {isStillActive ? (
              <>
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Active Membership Extension:</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span className="text-amber-700">Expired Membership Restart:</span>
              </>
            )}
          </div>
          <p className="text-slate-600">
            {isStillActive && currentRecord
              ? `Member has ${daysLeft} days remaining. Renewal will extend seamlessly starting from ${formatDate(currentRecord.expiryDate)}.`
              : 'Previous membership is expired. Renewal starts from the chosen payment/start date.'}
          </p>
        </div>

        {/* Plan Selector */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">Select Plan *</label>
          <select
            {...register('planName')}
            className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name} — {p.durationMonths} Month(s) @ ₹{p.price}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            label="Duration (Months) *"
            error={errors.durationMonths?.message}
            {...register('durationMonths')}
          />
          <Input
            type="number"
            label="Fee Amount (₹) *"
            error={errors.amount?.message}
            {...register('amount')}
          />
        </div>

        {/* Dynamic New Expiry Preview */}
        {calculatedNewExpiry && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              New Membership Expiry Date:
            </span>
            <strong className="text-emerald-700 font-bold">{formatDate(calculatedNewExpiry)}</strong>
          </div>
        )}

        {/* Payment details */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 space-y-3">
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Payment Recording
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
              <label className="block text-xs font-semibold text-slate-700">Payment Status *</label>
              <select
                {...register('paymentStatus')}
                className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Confirm Renewal
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
