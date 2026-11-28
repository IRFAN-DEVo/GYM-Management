import React, { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Fingerprint, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAttendanceStore } from '../../store/attendanceStore';
import { Member } from '../../types/member';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface SimulateFingerprintDialogProps {
  member: Member;
  isOpen: boolean;
  onClose: () => void;
  onCheckInSuccess?: () => void;
}

export const SimulateFingerprintDialog: React.FC<SimulateFingerprintDialogProps> = ({
  member,
  isOpen,
  onClose,
  onCheckInSuccess,
}) => {
  const addAttendance = useAttendanceStore((state) => state.addAttendance);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastCheckInTime, setLastCheckInTime] = useState<string | null>(null);

  const handleSimulateCheckIn = () => {
    if (isProcessing) return;

    setIsProcessing(true);
    const now = new Date();
    const currentTimeStr = format(now, 'hh:mm a');

    // Simulate hardware reader latency for 500ms
    setTimeout(() => {
      try {
        addAttendance(member.id);
        setLastCheckInTime(currentTimeStr);
        toast.success(`Check-in recorded for ${member.fullName} at ${currentTimeStr}`);
        if (onCheckInSuccess) onCheckInSuccess();
      } catch (error) {
        console.error(error);
        toast.error('Failed to record check-in.');
      } finally {
        setIsProcessing(false);
      }
    }, 500);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Simulate Fingerprint Check-in"
      description="Hardware demonstration prototype"
      maxWidth="sm"
    >
      <div className="space-y-5 text-center py-2">
        {/* Notice badge */}
        <div className="flex items-center gap-2 p-2.5 bg-amber-50 rounded-lg text-amber-800 border border-amber-200 text-left">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-[11px] leading-tight">
            <strong>Demonstration Only:</strong> Offline desktop deployment will integrate the physical USB biometric fingerprint scanner.
          </p>
        </div>

        {/* Biometric Scanner Visual Icon */}
        <div className="flex flex-col items-center justify-center py-4">
          <div
            onClick={handleSimulateCheckIn}
            className={`w-24 h-24 rounded-2xl flex items-center justify-center transition-all duration-300 cursor-pointer shadow-lg select-none ${
              isProcessing
                ? 'bg-emerald-500 text-white scale-105 shadow-emerald-500/30 ring-4 ring-emerald-300'
                : 'bg-slate-900 text-emerald-400 hover:bg-slate-800 hover:scale-102 shadow-slate-900/20'
            }`}
          >
            <Fingerprint className={`w-14 h-14 ${isProcessing ? 'animate-pulse' : ''}`} />
          </div>
          <p className="text-xs font-semibold text-slate-800 mt-3">{member.fullName}</p>
          <p className="text-[11px] font-mono text-slate-500">{member.memberCode}</p>
        </div>

        {lastCheckInTime && (
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 py-2 px-3 rounded-lg border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Success: Checked in at {lastCheckInTime}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSimulateCheckIn}
            isLoading={isProcessing}
          >
            {isProcessing ? 'Scanning...' : 'Simulate Scan Now'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
