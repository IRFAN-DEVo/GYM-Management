import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Payment } from '../../types/payment';
import { Member } from '../../types/member';
import { formatCurrency } from '../../lib/utils';
import { formatDate } from '../../lib/dateUtils';
import { useSettingsStore } from '../../store/settingsStore';
import { Printer, Dumbbell, CheckCircle2 } from 'lucide-react';

interface PaymentReceiptModalProps {
  payment: Payment;
  member: Member;
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  payment,
  member,
  isOpen,
  onClose,
}) => {
  const settings = useSettingsStore((state) => state.settings);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Payment Receipt"
      description="Gym fee acknowledgement slip"
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Printable section with ID */}
        <div id="printable-receipt" className="border border-slate-200 rounded-xl p-5 bg-white space-y-4 text-xs">
          {/* Gym Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 uppercase">
                  {settings.gymName}
                </h4>
                <p className="text-[10px] text-slate-500">{settings.address}</p>
                <p className="text-[10px] text-slate-500">{settings.phoneNumber}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-[11px] text-slate-400 block">RECEIPT</span>
              <span className="font-mono font-bold text-slate-900 block">{payment.id.slice(-6).toUpperCase()}</span>
            </div>
          </div>

          {/* Member Details */}
          <div className="grid grid-cols-2 gap-3 py-2 bg-slate-50 rounded-lg p-3">
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Billed To</p>
              <p className="font-bold text-slate-900">{member.fullName}</p>
              <p className="text-[11px] font-mono text-slate-600">{member.memberCode}</p>
              <p className="text-[11px] text-slate-600">{member.phoneNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Payment Details</p>
              <p className="font-medium text-slate-800">Date: {formatDate(payment.paymentDate)}</p>
              <p className="font-mono text-slate-600 uppercase">Method: {payment.paymentMethod}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {payment.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Item Description & Amount */}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-bold">
                <th className="py-2">Description</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              <tr>
                <td className="py-2 text-slate-800">
                  {payment.description || 'Gym Membership Fee'}
                </td>
                <td className="py-2 text-right font-mono text-slate-900 font-bold">
                  {formatCurrency(payment.amount)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 font-bold text-slate-900">
                <td className="py-2">Total Paid</td>
                <td className="py-2 text-right font-mono text-sm text-emerald-700">
                  {formatCurrency(payment.amount)}
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="text-center pt-3 border-t border-slate-100 text-[10px] text-slate-400">
            Thank you for being a part of {settings.gymName}! Stay fit & healthy.
          </div>
        </div>

        {/* Modal Buttons */}
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrint} className="gap-1.5">
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
