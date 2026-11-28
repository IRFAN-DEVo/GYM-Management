import React, { useState } from 'react';
import { AttendanceRecord } from '../../types/attendance';
import { getMonthCalendarData } from '../../lib/dateUtils';
import { useSettingsStore } from '../../store/settingsStore';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

interface AttendanceCalendarProps {
  attendanceRecords: AttendanceRecord[];
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  attendanceRecords,
}) => {
  const weeklyHolidays = useSettingsStore((state) => state.settings.weeklyHolidays) || [0];

  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth() + 1); // 1-12

  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const { days, startDayOffset } = getMonthCalendarData(
    currentYear,
    currentMonth,
    attendanceRecords,
    weeklyHolidays
  );

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleCurrentMonth = () => {
    const today = new Date();
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth() + 1);
  };

  const monthLabel = format(new Date(currentYear, currentMonth - 1, 1), 'MMMM yyyy');

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
      {/* Calendar Header with Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-emerald-600" />
            <span>Monthly Attendance Calendar</span>
          </h3>
          <p className="text-xs text-slate-500">GitHub contribution-style attendance tracker</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCurrentMonth}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Today
          </button>
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200/80 rounded-lg p-0.5">
            <button
              onClick={handlePrevMonth}
              className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white rounded transition-colors cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-800 px-2 min-w-28 text-center select-none">
              {monthLabel}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white rounded transition-colors cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid Container - Compact GitHub Contribution style */}
      <div className="max-w-md mx-auto w-full py-1">
        {/* Weekday Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 pb-2">
          {weekdayNames.map((name, index) => {
            const isHolidayCol = weeklyHolidays.includes(index);
            return (
              <div
                key={name}
                className={cn('py-1 tracking-wider text-[11px]', isHolidayCol ? 'text-rose-600 font-bold' : '')}
              >
                {name}
              </div>
            );
          })}
        </div>

        {/* Calendar Grid with compact squares */}
        <div className="grid grid-cols-7 gap-2">
          {/* Leading empty spacer cells */}
          {Array.from({ length: startDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square rounded-lg bg-slate-50/50" />
          ))}

          {/* Days of current month */}
          {days.map((dayStatus) => {
            const { date, isHoliday, isFuture, hasAttended, checkInTimes } = dayStatus;
            const dayNumber = date.getDate();

            /**
             * STRICT SPECIFICATION RULES:
             * GREEN: Member attended.
             * GREY: Working day without attendance.
             * RED: Sunday - gym closed.
             */
            let squareColor = 'bg-slate-100 text-slate-600 border border-slate-200/60'; // neutral grey

            if (isHoliday) {
              squareColor = 'bg-rose-50 text-rose-700 border border-rose-200'; // red for holiday / Sunday
            } else if (hasAttended) {
              squareColor = 'bg-emerald-500 text-white font-bold shadow-xs'; // green primary accent
            } else if (isFuture) {
              squareColor = 'bg-slate-50/70 text-slate-300 border border-dashed border-slate-200';
            }

            return (
              <div
                key={dayStatus.dateString}
                className="relative group aspect-square flex flex-col items-center justify-center"
              >
                <div
                  className={cn(
                    'w-full h-full rounded-lg flex flex-col items-center justify-center text-xs transition-all duration-150 cursor-default select-none relative',
                    squareColor
                  )}
                >
                  <span className="font-semibold text-xs">{dayNumber}</span>
                  {checkInTimes.length > 1 && (
                    <span className="absolute bottom-1 text-[9px] font-bold tracking-tighter opacity-90 leading-none">
                      2×
                    </span>
                  )}
                </div>

                {/* Custom CSS Hover Tooltip for Attended Days to strictly match specification */}
                {hasAttended && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col gap-0.5 bg-slate-900 text-white text-[11px] font-mono font-medium py-1.5 px-2.5 rounded-md shadow-lg z-30 whitespace-nowrap">
                    {checkInTimes.map((time, idx) => (
                      <div key={idx}>Check-in: {time}</div>
                    ))}
                    {/* Tooltip triangle */}
                    <div className="w-2 h-2 bg-slate-900 rotate-45 absolute top-full left-1/2 -translate-x-1/2 -translate-y-1" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-500 inline-block shadow-2xs" />
            <span>Attended</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block" />
            <span>Missed (Working Day)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-rose-100 border border-rose-300 inline-block" />
            <span>Sunday / Gym Closed</span>
          </div>
        </div>

        <p className="text-[11px] text-slate-400">
          Sundays are excluded from attendance rate & streak calculations
        </p>
      </div>
    </div>
  );
};
