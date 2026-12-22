import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { FEATURE_CATALOG } from '../config/featureCatalog.js';

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(name, value);
    } catch {
      // ignore
    }
  },
  removeItem: (name) => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

export interface FeatureFlagsState {
  flags: Record<number, boolean>;
  beginnerMode: boolean;
  isFeatureEnabled: (id: number) => boolean;
  setFeatureEnabled: (id: number, enabled: boolean) => void;
  toggleFeature: (id: number) => void;
  setPhaseEnabled: (phase: number, enabled: boolean) => void;
  setBeginnerMode: (beginner: boolean) => void;
  resetAllFlags: () => void;
}

const DEFAULT_FLAGS: Record<number, boolean> = Object.fromEntries(
  FEATURE_CATALOG.map((f) => [f.id, f.defaultEnabled !== false])
);

export const useFeatureFlagsStore = create<FeatureFlagsState>()(
  persist(
    (set, get) => ({
      flags: DEFAULT_FLAGS,
      beginnerMode: false,

      isFeatureEnabled: (id) => {
        const state = get();
        if (state.beginnerMode && id > 60 && id !== 95 && id !== 96) {
          return false;
        }
        return state.flags[id] ?? true;
      },

      setFeatureEnabled: (id, enabled) =>
        set((s) => ({
          flags: { ...s.flags, [id]: enabled },
        })),

      toggleFeature: (id) =>
        set((s) => ({
          flags: { ...s.flags, [id]: !(s.flags[id] ?? true) },
        })),

      setPhaseEnabled: (phase, enabled) =>
        set((s) => {
          const next = { ...s.flags };
          for (const f of FEATURE_CATALOG) {
            if (f.phase === phase) {
              next[f.id] = enabled;
            }
          }
          return { flags: next };
        }),

      setBeginnerMode: (beginner) => set({ beginnerMode: beginner }),

      resetAllFlags: () => set({ flags: DEFAULT_FLAGS, beginnerMode: false }),
    }),
    {
      name: 'rallypoint_feature_flags_v1',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
