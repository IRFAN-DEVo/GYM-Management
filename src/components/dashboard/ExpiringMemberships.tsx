import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../lib/dateUtils';
import { Member } from '../../types/member';
import { MembershipRecord } from '../../types/membership';

interface ExpiringMembershipsProps {
  expiring: {
    member: Member;
    record: MembershipRecord;
    daysRemaining: number;
  }[];
}

export const ExpiringMemberships: React.FC<ExpiringMembershipsProps> = ({ expiring }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <span>Expiring Soon</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </CardTitle>
          <p className="text-xs text-slate-500">Memberships due within 7 days</p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          {expiring.length} due
        </span>
      </CardHeader>
      <CardContent className="flex-1 divide-y divide-slate-100 max-h-80 overflow-y-auto">
        {expiring.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No memberships expiring within the next 7 days
          </div>
        ) : (
          expiring.map(({ member, record, daysRemaining }) => (
            <div
              key={record.id}
              className="py-2.5 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
            >
              <div className="min-w-0">
                <Link
                  to={`/members/${member.id}`}
                  className="text-xs font-bold text-slate-900 hover:text-emerald-600 truncate block transition-colors"
                >
                  {member.fullName}
                </Link>
                <p className="text-[11px] text-slate-500">
                  {record.planName} • Exp: {formatDate(record.expiryDate)}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="inline-block px-2 py-0.5 text-xs font-bold rounded-md bg-amber-100 text-amber-800">
                  {daysRemaining === 0
                    ? 'Expires today'
                    : daysRemaining === 1
                    ? '1 day left'
                    : `${daysRemaining} days left`}
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
