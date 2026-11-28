import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AttendanceRecord } from '../types/attendance';
import { generateDemoAttendance } from '../data/demoData';
import { generateId } from '../lib/utils';
import { format } from 'date-fns';

interface AttendanceState {
  attendanceRecords: AttendanceRecord[];
  addAttendance: (memberId: string, customDate?: string, customTime?: string) => AttendanceRecord;
  getMemberAttendance: (memberId: string) => AttendanceRecord[];
  resetToDemo: () => void;
}

export const useAttendanceStore = create<AttendanceState>()(
  persist(
    (set, get) => ({
      attendanceRecords: generateDemoAttendance(),
      addAttendance: (memberId: string, customDate?: string, customTime?: string) => {
        const now = new Date();
        const dateStr = customDate || format(now, 'yyyy-MM-dd');
        const timeStr = customTime || format(now, 'hh:mm a');

        const newRecord: AttendanceRecord = {
          id: generateId('att'),
          memberId,
          checkInDate: dateStr,
          checkInTime: timeStr,
          createdAt: now.toISOString(),
        };

        set((state) => ({
          attendanceRecords: [newRecord, ...state.attendanceRecords],
        }));

        return newRecord;
      },
      getMemberAttendance: (memberId: string) => {
        return get().attendanceRecords.filter((rec) => rec.memberId === memberId);
      },
      resetToDemo: () => set({ attendanceRecords: generateDemoAttendance() }),
    }),
    {
      name: 'iron_fitness_attendance',
    }
  )
);
