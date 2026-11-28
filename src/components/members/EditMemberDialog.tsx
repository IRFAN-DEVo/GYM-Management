import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { editMemberSchema, EditMemberFormData } from '../../schemas/memberSchema';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useMemberStore } from '../../store/memberStore';
import { compressImage } from '../../lib/storage';
import { Member } from '../../types/member';
import { toast } from 'sonner';
import { Camera, Upload } from 'lucide-react';

interface EditMemberDialogProps {
  member: Member;
  isOpen: boolean;
  onClose: () => void;
}

export const EditMemberDialog: React.FC<EditMemberDialogProps> = ({
  member,
  isOpen,
  onClose,
}) => {
  const updateMember = useMemberStore((state) => state.updateMember);
  const [photoPreview, setPhotoPreview] = useState<string | null>(member.photo);
  const [isCompressing, setIsCompressing] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EditMemberFormData>({
    resolver: zodResolver(editMemberSchema),
    defaultValues: {
      fullName: member.fullName,
      phoneNumber: member.phoneNumber,
      photo: member.photo,
    },
  });

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const compressed = await compressImage(file, 300, 0.7);
      setPhotoPreview(compressed);
      setValue('photo', compressed);
      toast.success('Photo updated and optimized.');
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

  const onSubmit = (data: EditMemberFormData) => {
    updateMember(member.id, {
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      photo: data.photo || null,
    });
    toast.success('Member details updated successfully');
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Edit Member Details" maxWidth="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Photo edit */}
        <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="relative h-16 w-16 rounded-full bg-slate-200 border-2 border-white shadow-xs overflow-hidden flex items-center justify-center shrink-0">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <Camera className="h-6 w-6 text-slate-400" />
            )}
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-xs font-semibold text-slate-800">Member Photo</p>
            <div className="flex items-center gap-2 pt-1">
              <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 rounded-md border border-slate-200 transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{photoPreview ? 'Change' : 'Upload'}</span>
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

        <Input
          label="Full Name *"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          label="Phone Number *"
          error={errors.phoneNumber?.message}
          {...register('phoneNumber')}
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting || isCompressing}>
            Save Changes
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
