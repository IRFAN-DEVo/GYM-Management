import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useMemberStore } from '../store/memberStore';
import { useMembershipStore } from '../store/membershipStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { usePaymentStore } from '../store/paymentStore';
import { useSettingsStore } from '../store/settingsStore';
import { MemberAvatar } from '../components/members/MemberAvatar';
import { MembershipBadge } from '../components/membership/MembershipBadge';
import { Button } from '../components/ui/Button';
import { Tabs } from '../components/ui/Tabs';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { EditMemberDialog } from '../components/members/EditMemberDialog';
import { SimulateFingerprintDialog } from '../components/attendance/SimulateFingerprintDialog';
import { AttendanceCalendar } from '../components/attendance/AttendanceCalendar';
import { AttendanceStats } from '../components/attendance/AttendanceStats';
import { MonthlyCheckinChart } from '../components/attendance/MonthlyCheckinChart';
import { CurrentMembership } from '../components/membership/CurrentMembership';
import { PaymentHistory } from '../components/payments/PaymentHistory';
import { formatDate, calculateAttendanceStats, getDaysRemaining } from '../lib/dateUtils';
import { formatCurrency } from '../lib/utils';
import {
  ArrowLeft,
  Edit2,
  Fingerprint,
  Phone,
  Calendar,
  User,
  ShieldCheck,
  History,
} from 'lucide-react';

export const MemberProfilePage: React.FC = () => {
  const { memberId } = useParams<{ memberId: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'membership'>('overview');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isFingerprintOpen, setIsFingerprintOpen] = useState(false);

  const member = useMemberStore((state) => state.getMemberById(memberId || ''));
  const currentRecord = useMembershipStore((state) =>
    memberId ? state.getMemberCurrentRecord(memberId) : undefined
  );
  const recordHistory = useMembershipStore((state) =>
    memberId ? state.getMemberRecordHistory(memberId) : []
  );
  const attendanceRecords = useAttendanceStore((state) =>
    memberId ? state.getMemberAttendance(memberId) : []
  );
  const payments = usePaymentStore((state) =>
    memberId ? state.getMemberPayments(memberId) : []
  );
  const weeklyHolidays = useSettingsStore((state) => state.settings.weeklyHolidays) || [0];

  if (!member) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Member Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested member profile could not be found.
        </p>
        <Button variant="primary" size="sm" onClick={() => navigate('/members')}>
          Back to Members
        </Button>
      </div>
    );
  }

  const daysLeft = currentRecord ? getDaysRemaining(currentRecord.expiryDate) : -1;
  const isExpired = !currentRecord || currentRecord.status === 'expired' || daysLeft < 0;

  // Attendance stats strictly according to requirements
  const attendanceStats = calculateAttendanceStats(
    attendanceRecords,
    member.joiningDate,
    weeklyHolidays
  );

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'attendance', label: 'Attendance', count: attendanceRecords.length },
    { id: 'membership', label: 'Membership & Payments', count: payments.length },
  ];

  return (
    <div className="space-y-6">
      {/* Back navigation button */}
      <div>
        <Link
          to="/members"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Members</span>
        </Link>
      </div>

      {/* Member Profile Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <MemberAvatar name={member.fullName} photo={member.photo} size="xl" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {member.fullName}
              </h1>
              <MembershipBadge status={isExpired ? 'expired' : 'active'} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
              <span className="font-mono font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {member.memberCode}
              </span>
              <span className="flex items-center gap-1 font-mono">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {member.phoneNumber}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Joined: {formatDate(member.joiningDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            className="gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Member</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsFingerprintOpen(true)}
            className="gap-1.5 bg-slate-900 hover:bg-slate-800 text-white"
          >
            <Fingerprint className="w-3.5 h-3.5 text-emerald-400" />
            <span>Simulate Fingerprint Check-in</span>
          </Button>
        </div>
      </div>

      {/* Strict 3 Tabs: Overview, Attendance, Membership & Payments */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId as any)}
      />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <Card className="border-slate-200/80">
            <CardHeader className="pb-3 flex flex-row items-center gap-2">
              <User className="w-4 h-4 text-emerald-600" />
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-1 divide-y divide-slate-100">
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Full Name</span>
                <span className="font-bold text-slate-900">{member.fullName}</span>
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Member ID</span>
                <span className="font-mono font-bold text-slate-900">{member.memberCode}</span>
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Phone Number</span>
                <span className="font-mono text-slate-900 font-semibold">{member.phoneNumber}</span>
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Joining Date</span>
                <span className="font-semibold text-slate-800">{formatDate(member.joiningDate)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Current Membership Summary */}
          <Card className="border-slate-200/80">
            <CardHeader className="pb-3 flex flex-row items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <CardTitle>Current Membership Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-1 divide-y divide-slate-100">
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Plan</span>
                <span className="font-bold text-slate-900">
                  {currentRecord?.planName || 'None Assigned'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Membership Start Date</span>
                <span className="font-semibold text-slate-800">
                  {currentRecord ? formatDate(currentRecord.startDate) : '—'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Expiry Date</span>
                <span className="font-semibold text-slate-800">
                  {currentRecord ? formatDate(currentRecord.expiryDate) : '—'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Status</span>
                <MembershipBadge status={isExpired ? 'expired' : 'active'} />
              </div>
              <div className="flex justify-between items-center py-2 text-xs">
                <span className="text-slate-500 font-medium">Membership Fee</span>
                <span className="font-bold font-mono text-emerald-700">
                  {currentRecord ? formatCurrency(currentRecord.amount) : '—'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          {/* Attendance Stats Cards */}
          <AttendanceStats stats={attendanceStats} />

          {/* GitHub contribution-style Monthly Attendance Calendar */}
          <AttendanceCalendar attendanceRecords={attendanceRecords} />

          {/* Monthly Check-in Comparison Bar Chart */}
          <MonthlyCheckinChart attendanceRecords={attendanceRecords} />
        </div>
      )}

      {/* TAB 3: MEMBERSHIP & PAYMENTS */}
      {activeTab === 'membership' && (
        <div className="space-y-6">
          {/* Current Membership Card with Renewal Option */}
          <CurrentMembership
            member={member}
            currentRecord={currentRecord}
          />

          {/* Membership History if available */}
          {recordHistory.length > 1 && (
            <Card className="border-slate-200/80">
              <CardHeader className="pb-3 flex flex-row items-center gap-2">
                <History className="w-4 h-4 text-slate-600" />
                <CardTitle>Plan Renewal History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-y border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase text-[10px]">
                        <th className="py-2.5 px-4">Plan</th>
                        <th className="py-2.5 px-4">Start Date</th>
                        <th className="py-2.5 px-4">Expiry Date</th>
                        <th className="py-2.5 px-4">Fee Paid</th>
                        <th className="py-2.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recordHistory.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-4 font-semibold text-slate-800">{rec.planName}</td>
                          <td className="py-2.5 px-4 text-slate-600">{formatDate(rec.startDate)}</td>
                          <td className="py-2.5 px-4 text-slate-600">{formatDate(rec.expiryDate)}</td>
                          <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{formatCurrency(rec.amount)}</td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${rec.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                              {rec.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment History Card with Receipts and Record Payment */}
          <PaymentHistory
            payments={payments}
            member={member}
            membershipRecordId={currentRecord?.id}
          />
        </div>
      )}

      {/* Edit Member Dialog */}
      {isEditOpen && (
        <EditMemberDialog
          member={member}
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {/* Simulate Fingerprint Check-in Dialog */}
      {isFingerprintOpen && (
        <SimulateFingerprintDialog
          member={member}
          isOpen={isFingerprintOpen}
          onClose={() => setIsFingerprintOpen(false)}
        />
      )}
    </div>
  );
};
