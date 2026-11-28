import React from 'react';
import { useMemberStore } from '../store/memberStore';
import { useMembershipStore } from '../store/membershipStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { StatCard } from '../components/dashboard/StatCard';
import { RecentMembers } from '../components/dashboard/RecentMembers';
import { TodayAttendance } from '../components/dashboard/TodayAttendance';
import { ExpiringMemberships } from '../components/dashboard/ExpiringMemberships';
import { Button } from '../components/ui/Button';
import { Users, UserCheck, UserX, Clock, Plus } from 'lucide-react';
import { isTodayDate, getDaysRemaining } from '../lib/dateUtils';
import { AddMemberDialog } from '../components/members/AddMemberDialog';

export const DashboardPage: React.FC = () => {
  const [isAddMemberOpen, setIsAddMemberOpen] = React.useState(false);

  const members = useMemberStore((state) => state.members);
  const records = useMembershipStore((state) => state.records);
  const attendanceRecords = useAttendanceStore((state) => state.attendanceRecords);
  const getMemberCurrentRecord = useMembershipStore((state) => state.getMemberCurrentRecord);

  // 1. Calculate stats from state
  const totalMembers = members.length;

  // Compute active vs expired based on current record
  let activeMembersCount = 0;
  let expiredMembersCount = 0;

  const membersWithRecord = members.map((m) => {
    const curRecord = getMemberCurrentRecord(m.id);
    const isExpired = !curRecord || curRecord.status === 'expired' || getDaysRemaining(curRecord.expiryDate) < 0;
    if (isExpired) {
      expiredMembersCount++;
    } else {
      activeMembersCount++;
    }
    return { ...m, currentRecord: curRecord };
  });

  // 2. Today's check-ins
  const todayCheckIns = attendanceRecords
    .filter((r) => isTodayDate(r.checkInDate))
    .map((record) => ({
      record,
      member: members.find((m) => m.id === record.memberId),
    }))
    // Sort latest check-in first
    .sort((a, b) => new Date(b.record.createdAt).getTime() - new Date(a.record.createdAt).getTime());

  // 3. Expiring memberships within next 7 days
  const expiringMemberships: {
    member: (typeof members)[0];
    record: (typeof records)[0];
    daysRemaining: number;
  }[] = [];

  members.forEach((m) => {
    const rec = getMemberCurrentRecord(m.id);
    if (rec && rec.status === 'active') {
      const daysLeft = getDaysRemaining(rec.expiryDate);
      if (daysLeft >= 0 && daysLeft <= 7) {
        expiringMemberships.push({
          member: m,
          record: rec,
          daysRemaining: daysLeft,
        });
      }
    }
  });

  expiringMemberships.sort((a, b) => a.daysRemaining - b.daysRemaining);

  // 4. Recent registrations
  const recentRegistrations = [...membersWithRecord].sort(
    (a, b) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Dashboard Overview
            </h1>
            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800">
              Live State
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time gym performance, active attendance, and membership expiration metrics.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsAddMemberOpen(true)}
          className="gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Member</span>
        </Button>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Members"
          value={totalMembers}
          subtitle="All registered gym users"
          icon={Users}
          variant="charcoal"
        />
        <StatCard
          title="Active Members"
          value={activeMembersCount}
          subtitle="Valid gym memberships"
          icon={UserCheck}
          variant="emerald"
        />
        <StatCard
          title="Expired Members"
          value={expiredMembersCount}
          subtitle="Pending membership renewal"
          icon={UserX}
          variant="rose"
        />
        <StatCard
          title="Today's Check-ins"
          value={todayCheckIns.length}
          subtitle="Entries logged today"
          icon={Clock}
          variant="blue"
        />
      </div>

      {/* Main Grid Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <TodayAttendance checkIns={todayCheckIns} />
        </div>
        <div className="lg:col-span-1">
          <ExpiringMemberships expiring={expiringMemberships} />
        </div>
        <div className="lg:col-span-1">
          <RecentMembers members={recentRegistrations} />
        </div>
      </div>

      {isAddMemberOpen && (
        <AddMemberDialog
          isOpen={isAddMemberOpen}
          onClose={() => setIsAddMemberOpen(false)}
        />
      )}
    </div>
  );
};
