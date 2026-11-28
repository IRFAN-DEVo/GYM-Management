import React from 'react';
import { Card } from '../ui/Card';
import { AttendanceStatsResult } from '../../lib/dateUtils';
import { CheckCircle2, Flame, Percent, Activity } from 'lucide-react';

interface AttendanceStatsProps {
  stats: AttendanceStatsResult;
}

export const AttendanceStats: React.FC<AttendanceStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Check-ins */}
      <Card className="p-4 border-slate-200/80 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Check-ins
          </p>
          <p className="text-2xl font-extrabold text-slate-900">{stats.totalCheckIns}</p>
          <p className="text-[11px] text-slate-400">Includes multiple visits</p>
        </div>
        <div className="h-11 w-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
          <Activity className="h-5 w-5" />
        </div>
      </Card>

      {/* Days Attended */}
      <Card className="p-4 border-slate-200/80 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Days Attended
          </p>
          <p className="text-2xl font-extrabold text-emerald-600">{stats.daysAttended}</p>
          <p className="text-[11px] text-slate-400">Unique calendar dates</p>
        </div>
        <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
          <CheckCircle2 className="h-5 w-5" />
        </div>
      </Card>

      {/* Attendance Rate */}
      <Card className="p-4 border-slate-200/80 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Attendance Rate
          </p>
          <p className="text-2xl font-extrabold text-blue-600">{stats.attendanceRate}%</p>
          <p className="text-[11px] text-slate-400">Excludes Sundays</p>
        </div>
        <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
          <Percent className="h-5 w-5" />
        </div>
      </Card>

      {/* Current Streak */}
      <Card className="p-4 border-slate-200/80 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Current Streak
          </p>
          <p className="text-2xl font-extrabold text-amber-600">
            {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-[11px] text-slate-400">Consecutive working days</p>
        </div>
        <div className="h-11 w-11 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
          <Flame className="h-5 w-5" />
        </div>
      </Card>
    </div>
  );
};
