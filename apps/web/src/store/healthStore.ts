import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => {
    try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; }
  },
  setItem: (name, value) => {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {}
  },
  removeItem: (name) => {
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {}
  },
};

export interface HealthState {
  age: number;
  heightCm: number;
  weightKg: number;
  sleepHours: number;
  sorenessLevel: number; // 1-5
  dailySteps: number;
  stepGoal: number;
  smashesToday: number;
  jumpHeightCm: number | null;
  agilitySec: number | null;
  hydrationCups: number;
  updateHealth: (patch: Partial<HealthState>) => void;
  resetHealthData: () => void;
}

const DEFAULT_HEALTH = {
  age: 24,
  heightCm: 175,
  weightKg: 70,
  sleepHours: 7.5,
  sorenessLevel: 2,
  dailySteps: 6400,
  stepGoal: 8000,
  smashesToday: 45,
  jumpHeightCm: null,
  agilitySec: null,
  hydrationCups: 4,
};

export const useHealthStore = create<HealthState>()(
  persist(
    (set) => ({
      ...DEFAULT_HEALTH,
      updateHealth: (patch) => set((s) => ({ ...s, ...patch })),
      resetHealthData: () => set(DEFAULT_HEALTH),
    }),
    { name: 'rallypoint_health_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
