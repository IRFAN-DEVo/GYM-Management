import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { AlertTriangle } from 'lucide-react';

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  memberName: string;
  memberCode: string;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  memberName,
  memberCode,
}) => {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Member" maxWidth="sm">
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-lg text-rose-800 border border-rose-100">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
          <p className="text-xs">
            This action cannot be undone. All membership and attendance data for this member will be permanently removed.
          </p>
        </div>

        <p className="text-sm text-slate-600">
          Are you sure you want to delete <strong className="text-slate-900">{memberName}</strong> ({memberCode})?
        </p>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Delete Member
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
