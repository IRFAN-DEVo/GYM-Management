import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { memberFormSchema, MemberFormData } from '../../schemas/memberSchema';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useMembershipStore } from '../../store/membershipStore';
import { useMemberStore } from '../../store/memberStore';
import { calculateExpiryDate, formatDate } from '../../lib/dateUtils';
import { compressImage } from '../../lib/storage';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Upload, Camera, Calendar, CreditCard, ShieldCheck } from 'lucide-react';

interface AddMemberDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (memberId: string) => void;
}

export const AddMemberDialog: React.FC<AddMemberDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const plans = useMembershipStore((state) => state.plans.filter((p) => p.isActive));
  const addMember = useMemberStore((state) => state.addMember);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const defaultJoining = format(new Date(), 'yyyy-MM-dd');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MemberFormData>({
    resolver: zodResolver(memberFormSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      photo: null,
      membershipPlanId: plans[0]?.id || '',
      joiningDate: defaultJoining,
      durationMonths: plans[0]?.durationMonths || 1,
      amount: plans[0]?.price || 1500,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
    },
  });

  const selectedPlanId = watch('membershipPlanId');
  const watchedJoiningDate = watch('joiningDate');
  const watchedDuration = watch('durationMonths');

  // Auto-fill price and duration when plan selection changes
  useEffect(() => {
    const plan = plans.find((p) => p.id === selectedPlanId);
    if (plan) {
      setValue('durationMonths', plan.durationMonths);
      setValue('amount', plan.price);
    }
  }, [selectedPlanId, plans, setValue]);

  // Handle photo file selection with safe compression
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP).');
      return;
    }

    try {
      setIsCompressing(true);
      const compressed = await compressImage(file, 300, 0.7);
      setPhotoPreview(compressed);
      setValue('photo', compressed);
      toast.success('Photo uploaded and optimized.');
    } catch (err) {
      console.error(err);
      toast.error('Could not process photo.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    setValue('photo', null);
  };

  const calculatedExpiry = watchedJoiningDate && watchedDuration
    ? calculateExpiryDate(watchedJoiningDate, Number(watchedDuration))
    : '';

  const onSubmit = (data: MemberFormData) => {
    try {
      const { member } = addMember(data);
      toast.success(`Member ${member.fullName} registered successfully!`);
      reset();
      setPhotoPreview(null);
      onClose();
      if (onSuccess) onSuccess(member.id);
    } catch (error) {
      console.error(error);
      toast.error('Failed to create member. Please verify fields.');
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Member"
      description="Register a new gym member and record initial membership"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Photo Upload with Preview */}
        <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="relative h-16 w-16 rounded-full bg-slate-200 border-2 border-white shadow-xs overflow-hidden flex items-center justify-center shrink-0">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <Camera className="h-6 w-6 text-slate-400" />
            )}
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-xs font-semibold text-slate-800">Member Photograph</p>
            <p className="text-[11px] text-slate-500">Auto-compressed for local storage</p>
            <div className="flex items-center gap-2 pt-1">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 rounded-md border border-slate-200 shadow-2xs transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={isCompressing}
                  className="hidden"
                />
              </label>
              {photoPreview && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-xs text-rose-600 hover:text-rose-800 font-medium"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Member Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Full Name *"
            placeholder="e.g. Rahul Sharma"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Phone Number *"
            placeholder="10-digit mobile number"
            error={errors.phoneNumber?.message}
            {...register('phoneNumber')}
          />
        </div>

        {/* Membership Details */}
        <div className="p-3 bg-emerald-50/40 rounded-xl border border-emerald-100 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Membership Plan</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Plan *</label>
              <select
                {...register('membershipPlanId')}
                className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.durationMonths} mo)
                  </option>
                ))}
              </select>
            </div>

            <Input
              type="date"
              label="Joining Date *"
              error={errors.joiningDate?.message}
              {...register('joiningDate')}
            />

            <Input
              type="number"
              label="Duration (Months) *"
              error={errors.durationMonths?.message}
              {...register('durationMonths')}
            />
          </div>

          {/* Expiry preview card */}
          {calculatedExpiry && (
            <div className="flex items-center justify-between px-3 py-2 bg-white rounded-lg border border-emerald-200 text-xs text-emerald-900 font-medium">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                Calculated Expiry Date:
              </span>
              <strong className="text-emerald-700">{formatDate(calculatedExpiry)}</strong>
            </div>
          )}
        </div>

        {/* Payment Recording */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <CreditCard className="w-4 h-4 text-slate-600" />
            <span>Payment Recording</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              type="number"
              label="Amount (₹) *"
              error={errors.amount?.message}
              {...register('amount')}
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

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting || isCompressing}>
            Save Member & Activate
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
