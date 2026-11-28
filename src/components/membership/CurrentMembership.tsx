import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { MembershipBadge } from './MembershipBadge';
import { MembershipRecord } from '../../types/membership';
import { Member } from '../../types/member';
import { formatDate, getDaysRemaining } from '../../lib/dateUtils';
import { formatCurrency } from '../../lib/utils';
import { RenewMembershipDialog } from './RenewMembershipDialog';
import { ShieldCheck, Calendar, RefreshCw, Clock } from 'lucide-react';

interface CurrentMembershipProps {
  member: Member;
  currentRecord?: MembershipRecord;
  onRenewSuccess?: () => void;
}

export const CurrentMembership: React.FC<CurrentMembershipProps> = ({
  member,
  currentRecord,
  onRenewSuccess,
}) => {
  const [isRenewOpen, setIsRenewOpen] = useState(false);

  const daysLeft = currentRecord ? getDaysRemaining(currentRecord.expiryDate) : 0;
  const isExpired = !currentRecord || currentRecord.status === 'expired' || daysLeft < 0;

  return (
    <>
      <Card className="border-slate-200/80 shadow-xs">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Current Membership</CardTitle>
              <p className="text-xs text-slate-500">Active subscription details and tier</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MembershipBadge status={isExpired ? 'expired' : 'active'} />
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsRenewOpen(true)}
              className="gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Renew Membership</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="pt-2">
          {currentRecord ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Membership Plan
                </p>
                <p className="text-base font-bold text-slate-900 mt-0.5">
                  {currentRecord.planName}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Fee: {formatCurrency(currentRecord.amount)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Start Date
                </p>
                <div className="flex items-center gap-1.5 text-slate-800 font-medium text-sm mt-0.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>{formatDate(currentRecord.startDate)}</span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Expiry Date
                </p>
                <div className="flex items-center gap-1.5 text-slate-800 font-medium text-sm mt-0.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>{formatDate(currentRecord.expiryDate)}</span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Time Remaining
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span
                    className={`text-sm font-bold ${
                      isExpired
                        ? 'text-rose-600'
                        : daysLeft <= 7
                        ? 'text-amber-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {isExpired
                      ? `Expired (${Math.abs(daysLeft)} days ago)`
                      : daysLeft === 0
                      ? 'Expires today'
                      : `${daysLeft} days remaining`}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200/60">
              No active membership record found. Click "Renew Membership" to assign a plan.
            </div>
          )}
        </CardContent>
      </Card>

      {isRenewOpen && (
        <RenewMembershipDialog
          member={member}
          currentRecord={currentRecord}
          isOpen={isRenewOpen}
          onClose={() => setIsRenewOpen(false)}
          onSuccess={() => {
            if (onRenewSuccess) onRenewSuccess();
          }}
        />
      )}
    </>
  );
};
