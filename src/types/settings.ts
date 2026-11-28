export interface GymSettings {
  gymName: string;
  phoneNumber: string;
  address: string;
  weeklyHolidays: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  currency: string;
}
