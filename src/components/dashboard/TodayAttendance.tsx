import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AttendanceRecord } from '../../types/attendance';
import { Member } from '../../types/member';

interface TodayAttendanceProps {
  checkIns: { record: AttendanceRecord; member?: Member }[];
}

export const TodayAttendance: React.FC<TodayAttendanceProps> = ({ checkIns }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>Today's Attendance</CardTitle>
          <p className="text-xs text-slate-500">Real-time check-in activity for today</p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          {checkIns.length} check-ins
        </span>
      </CardHeader>
      <CardContent className="flex-1 divide-y divide-slate-100 max-h-80 overflow-y-auto">
        {checkIns.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No check-ins recorded today yet
          </div>
        ) : (
          checkIns.map(({ record, member }) => (
            <div
              key={record.id}
              className="py-2.5 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
            >
              <div className="min-w-0">
                {member ? (
                  <Link
                    to={`/members/${member.id}`}
                    className="text-xs font-bold text-slate-900 hover:text-emerald-600 truncate block transition-colors"
                  >
                    {member.fullName}
                  </Link>
                ) : (
                  <p className="text-xs font-bold text-slate-900">Unknown Member</p>
                )}
                <p className="text-[11px] text-slate-500 font-mono">
                  {member?.memberCode || record.memberId}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-slate-700 bg-slate-50 px-2 py-1 rounded-md border border-slate-200/60 shrink-0">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>{record.checkInTime}</span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
