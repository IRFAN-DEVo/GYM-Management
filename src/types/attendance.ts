export interface AttendanceRecord {
  id: string;
  memberId: string;
  checkInDate: string; // YYYY-MM-DD
  checkInTime: string; // hh:mm A
  createdAt: string;
}
