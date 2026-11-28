import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Payment } from '../../types/payment';
import { Member } from '../../types/member';
import { formatDate } from '../../lib/dateUtils';
import { formatCurrency } from '../../lib/utils';
import { PaymentReceiptModal } from './PaymentReceiptModal';
import { AddPaymentDialog } from './AddPaymentDialog';
import { Receipt, Plus, CreditCard } from 'lucide-react';

interface PaymentHistoryProps {
  payments: Payment[];
  member: Member;
  membershipRecordId?: string;
  onPaymentAdded?: () => void;
}

export const PaymentHistory: React.FC<PaymentHistoryProps> = ({
  payments,
  member,
  membershipRecordId,
  onPaymentAdded,
}) => {
  const [selectedReceiptPayment, setSelectedReceiptPayment] = useState<Payment | null>(null);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);

  return (
    <>
      <Card className="border-slate-200/80 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>Payment History</span>
            </CardTitle>
            <p className="text-xs text-slate-500">Record of all fees paid and pending</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddPaymentOpen(true)}
            className="gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Payment</span>
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {payments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No payments recorded for this member yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4">Description</th>
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4">Amount</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                        {formatDate(payment.paymentDate)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {payment.description || 'Gym Membership'}
                      </td>
                      <td className="py-3 px-4 font-mono uppercase text-slate-600">
                        {payment.paymentMethod}
                      </td>
                      <td className="py-3 px-4 font-bold font-mono text-slate-900 whitespace-nowrap">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={payment.status === 'paid' ? 'success' : 'warning'}>
                          {payment.status === 'paid' ? 'Paid' : 'Pending'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedReceiptPayment(payment)}
                          className="h-7 px-2 text-slate-600 hover:text-emerald-700"
                        >
                          <Receipt className="w-3.5 h-3.5 mr-1" />
                          <span>Receipt</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedReceiptPayment && (
        <PaymentReceiptModal
          payment={selectedReceiptPayment}
          member={member}
          isOpen={!!selectedReceiptPayment}
          onClose={() => setSelectedReceiptPayment(null)}
        />
      )}

      {isAddPaymentOpen && (
        <AddPaymentDialog
          member={member}
          membershipRecordId={membershipRecordId}
          isOpen={isAddPaymentOpen}
          onClose={() => setIsAddPaymentOpen(false)}
          onSuccess={() => {
            if (onPaymentAdded) onPaymentAdded();
          }}
        />
      )}
    </>
  );
};
