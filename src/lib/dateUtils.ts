import {
  format,
  parseISO,
  isBefore,
  isAfter,
  isSameDay,
  addMonths,
  subDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  differenceInCalendarDays,
} from 'date-fns';
import { AttendanceRecord } from '../types/attendance';

/**
 * Format date to standard Indian/local readable display
 */
export function formatDate(dateString: string): string {
  try {
    return format(parseISO(dateString), 'dd MMM yyyy');
  } catch {
    return dateString;
  }
}

/**
 * Format ISO time or check-in string
 */
export function formatTime(timeString: string): string {
  return timeString;
}

/**
 * Calculate expiry date given a start date and duration in months.
 * e.g., Start 2026-11-28 + 1 month => 2026-12-28
 */
export function calculateExpiryDate(startDateString: string, durationMonths: number): string {
  try {
    const startDate = parseISO(startDateString);
    const expiry = addMonths(startDate, durationMonths);
    return format(expiry, 'yyyy-MM-dd');
  } catch {
    const d = new Date(startDateString);
    d.setMonth(d.getMonth() + durationMonths);
    return d.toISOString().split('T')[0];
  }
}

/**
 * Check if a date falls on a gym holiday (default 0 = Sunday).
 */
export function isGymHoliday(date: Date, weeklyHolidays: number[] = [0]): boolean {
  const dayOfWeek = getDay(date);
  return weeklyHolidays.includes(dayOfWeek);
}

/**
 * Check if a date string is today
 */
export function isTodayDate(dateString: string): boolean {
  try {
    return isSameDay(parseISO(dateString), new Date());
  } catch {
    return false;
  }
}

export interface DayAttendanceStatus {
  date: Date;
  dateString: string;
  isHoliday: boolean; // e.g. Sunday
  isFuture: boolean;
  hasAttended: boolean;
  checkInTimes: string[];
}

/**
 * Computes calendar days grid for a given year and month (1-indexed month 1-12).
 */
export function getMonthCalendarData(
  year: number,
  month: number, // 1 - 12
  attendanceRecords: AttendanceRecord[],
  weeklyHolidays: number[] = [0]
): {
  days: DayAttendanceStatus[];
  startDayOffset: number; // 0 for Sunday, 1 for Mon...
} {
  const monthDate = new Date(year, month - 1, 1);
  const start = startOfMonth(monthDate);
  const end = endOfMonth(monthDate);
  const daysInMonth = eachDayOfInterval({ start, end });
  const today = new Date();

  // Map of dateString -> check-in times
  const checkInMap: Record<string, string[]> = {};
  attendanceRecords.forEach(rec => {
    if (!checkInMap[rec.checkInDate]) {
      checkInMap[rec.checkInDate] = [];
    }
    checkInMap[rec.checkInDate].push(rec.checkInTime);
  });

  const days: DayAttendanceStatus[] = daysInMonth.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const isHoliday = isGymHoliday(day, weeklyHolidays);
    const isFuture = isAfter(day, today) && !isSameDay(day, today);
    const times = checkInMap[dateStr] || [];
    const hasAttended = times.length > 0;

    return {
      date: day,
      dateString: dateStr,
      isHoliday,
      isFuture,
      hasAttended,
      checkInTimes: times,
    };
  });

  return {
    days,
    startDayOffset: getDay(start),
  };
}

export interface AttendanceStatsResult {
  totalCheckIns: number;
  daysAttended: number;
  eligibleWorkingDays: number;
  attendanceRate: number;
  currentStreak: number;
}

/**
 * Calculate attendance statistics strictly following specifications:
 * - Total Check-ins: Total number of attendance records, including multiple visits on the same day.
 * - Days Attended: Number of unique dates with at least one check-in.
 * - Attendance Rate: (Days Attended / Eligible Working Days) * 100
 *   Exclude Sundays (gym holidays) from eligible working days.
 *   Only count working days that have already occurred (up to today), starting from joiningDate.
 * - Current Streak: Consecutive working days with attendance, ignoring Sundays/gym holidays.
 */
export function calculateAttendanceStats(
  attendanceRecords: AttendanceRecord[],
  joiningDateString: string,
  weeklyHolidays: number[] = [0]
): AttendanceStatsResult {
  const today = new Date();
  const joiningDate = parseISO(joiningDateString);

  // Filter attendance records to unique dates
  const uniqueAttendedDates = new Set<string>();
  attendanceRecords.forEach(rec => {
    uniqueAttendedDates.add(rec.checkInDate);
  });

  const totalCheckIns = attendanceRecords.length;
  const daysAttended = uniqueAttendedDates.size;

  // Calculate eligible working days from joiningDate up to today
  let eligibleWorkingDays = 0;
  if (!isAfter(joiningDate, today)) {
    const daysInterval = eachDayOfInterval({ start: joiningDate, end: today });
    daysInterval.forEach(day => {
      if (!isGymHoliday(day, weeklyHolidays)) {
        eligibleWorkingDays += 1;
      }
    });
  }

  // Ensure eligibleWorkingDays is at least 1 if joining date is valid
  const effectiveWorkingDays = Math.max(eligibleWorkingDays, daysAttended > 0 ? 1 : 0);
  const attendanceRate = effectiveWorkingDays > 0
    ? Math.min(100, Math.round((daysAttended / effectiveWorkingDays) * 100))
    : 0;

  // Calculate current streak of consecutive working days attended (ignoring holidays)
  let currentStreak = 0;
  let checkDay = today;

  // If today is a holiday, start looking from yesterday
  if (isGymHoliday(checkDay, weeklyHolidays)) {
    checkDay = subDays(checkDay, 1);
  } else {
    // Today is a working day. Did member check in today?
    const todayStr = format(checkDay, 'yyyy-MM-dd');
    if (!uniqueAttendedDates.has(todayStr)) {
      // If haven't checked in yet today, check if yesterday was attended to maintain streak,
      // or if streak is based on previous days
      checkDay = subDays(checkDay, 1);
    }
  }

  // Walk backwards up to 365 days
  for (let i = 0; i < 365; i++) {
    // If before joining date, stop
    if (isBefore(checkDay, joiningDate)) {
      break;
    }

    // If it's a gym holiday (Sunday), skip without breaking streak
    if (isGymHoliday(checkDay, weeklyHolidays)) {
      checkDay = subDays(checkDay, 1);
      continue;
    }

    const dayStr = format(checkDay, 'yyyy-MM-dd');
    if (uniqueAttendedDates.has(dayStr)) {
      currentStreak += 1;
      checkDay = subDays(checkDay, 1);
    } else {
      // Missed a working day => streak ends
      break;
    }
  }

  return {
    totalCheckIns,
    daysAttended,
    eligibleWorkingDays: effectiveWorkingDays,
    attendanceRate,
    currentStreak,
  };
}

/**
 * Group check-ins per month for Recharts comparison chart
 */
export function getMonthlyCheckInChartData(
  attendanceRecords: AttendanceRecord[],
  monthsCount: number = 6
): { monthName: string; checkIns: number }[] {
  const today = new Date();
  const months: { key: string; monthName: string; checkIns: number }[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = addMonths(today, -i);
    const key = format(d, 'yyyy-MM');
    const monthName = format(d, 'MMM yyyy');
    months.push({ key, monthName, checkIns: 0 });
  }

  attendanceRecords.forEach(rec => {
    const recMonth = rec.checkInDate.substring(0, 7);
    const item = months.find(m => m.key === recMonth);
    if (item) {
      item.checkIns += 1;
    }
  });

  return months.map(m => ({
    monthName: m.monthName,
    checkIns: m.checkIns,
  }));
}

/**
 * Returns remaining days until expiry.
 * If negative, membership is expired by that many days.
 */
export function getDaysRemaining(expiryDateString: string): number {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = parseISO(expiryDateString);
    expiry.setHours(0, 0, 0, 0);
    return differenceInCalendarDays(expiry, today);
  } catch {
    return 0;
  }
}
