import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { MemberAvatar } from '../members/MemberAvatar';
import { Badge } from '../ui/Badge';
import { formatDate } from '../../lib/dateUtils';
import { Member } from '../../types/member';
import { MembershipRecord } from '../../types/membership';
import { ArrowUpRight } from 'lucide-react';

interface RecentMembersProps {
  members: (Member & { currentRecord?: MembershipRecord })[];
}

export const RecentMembers: React.FC<RecentMembersProps> = ({ members }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>Recent Registrations</CardTitle>
          <p className="text-xs text-slate-500">Newly registered gym members</p>
        </div>
        <Link
          to="/members"
          className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 hover:underline"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="flex-1 divide-y divide-slate-100">
        {members.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">No members registered yet</div>
        ) : (
          members.slice(0, 5).map((member) => {
            const isExpired = member.currentRecord?.status === 'expired';
            return (
              <div
                key={member.id}
                className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MemberAvatar name={member.fullName} photo={member.photo} size="sm" />
                  <div className="min-w-0">
                    <Link
                      to={`/members/${member.id}`}
                      className="text-xs font-bold text-slate-900 hover:text-emerald-600 truncate block transition-colors"
                    >
                      {member.fullName}
                    </Link>
                    <p className="text-[11px] text-slate-500 font-mono">{member.memberCode}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-right">
                  <div className="hidden sm:block">
                    <p className="text-[11px] text-slate-400">Joined</p>
                    <p className="text-xs font-medium text-slate-700">{formatDate(member.joiningDate)}</p>
                  </div>
                  <Badge variant={isExpired ? 'destructive' : 'success'}>
                    {isExpired ? 'Expired' : 'Active'}
                  </Badge>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};
