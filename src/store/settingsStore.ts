import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GymSettings } from '../types/settings';
import { DEFAULT_GYM_SETTINGS } from '../data/demoData';

interface SettingsState {
  settings: GymSettings;
  updateSettings: (updates: Partial<GymSettings>) => void;
  toggleHoliday: (dayOfWeek: number) => void;
  resetToDemo: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_GYM_SETTINGS,
      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
      toggleHoliday: (dayOfWeek) =>
        set((state) => {
          const current = state.settings.weeklyHolidays || [];
          const exists = current.includes(dayOfWeek);
          const updated = exists
            ? current.filter((d) => d !== dayOfWeek)
            : [...current, dayOfWeek];
          return {
            settings: {
              ...state.settings,
              weeklyHolidays: updated,
            },
          };
        }),
      resetToDemo: () => set({ settings: DEFAULT_GYM_SETTINGS }),
    }),
    {
      name: 'iron_fitness_settings',
    }
  )
);
