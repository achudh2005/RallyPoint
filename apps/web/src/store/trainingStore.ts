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

export interface DrillItem {
  id: string;
  name: string;
  category: 'Footwork' | 'Attack' | 'Defense' | 'Net' | 'Multi-Shuttle';
  difficulty: 'Beginner' | 'Intermediate' | 'Pro';
  steps: string[];
  attempts: number;
  successes: number;
}

export interface TrainingSessionLog {
  id: string;
  drillName: string;
  durationMin: number;
  rpe: number; // 1-10 effort
  notes: string;
  date: string;
}

const DEFAULT_DRILLS: DrillItem[] = [
  { id: 'd1', name: '6-Corner Shadow Footwork', category: 'Footwork', difficulty: 'Beginner', steps: ['Split step center', 'Explode to corner', 'Recover center'], attempts: 0, successes: 0 },
  { id: 'd2', name: 'Net Kill & Lift Transition', category: 'Net', difficulty: 'Intermediate', steps: ['Tight spinning net', 'Fast rush kill', 'Reset to base'], attempts: 0, successes: 0 },
  { id: 'd3', name: 'Multi-Shuttle Jump Smash', category: 'Multi-Shuttle', difficulty: 'Pro', steps: ['20 rapid feeds', 'Steep cross smash', 'Follow to net'], attempts: 0, successes: 0 },
];

interface TrainingState {
  drills: DrillItem[];
  sessions: TrainingSessionLog[];
  trainingStreakDays: number;
  bestReactionMs: number | null;
  addCustomDrill: (name: string, category: DrillItem['category'], difficulty: DrillItem['difficulty']) => void;
  recordDrillAttempt: (drillId: string, success: boolean) => void;
  logSession: (log: Omit<TrainingSessionLog, 'id' | 'date'>) => void;
  recordReactionMs: (ms: number) => void;
}

export const useTrainingStore = create<TrainingState>()(
  persist(
    (set) => ({
      drills: DEFAULT_DRILLS,
      sessions: [],
      trainingStreakDays: 0,
      bestReactionMs: null,
      addCustomDrill: (name, category, difficulty) =>
        set((s) => ({
          drills: [
            { id: `d-${Date.now()}`, name, category, difficulty, steps: ['Warm-up', 'Execute reps', 'Cool down'], attempts: 0, successes: 0 },
            ...s.drills,
          ],
        })),
      recordDrillAttempt: (drillId, success) =>
        set((s) => ({
          drills: s.drills.map((d) =>
            d.id === drillId
              ? { ...d, attempts: d.attempts + 1, successes: d.successes + (success ? 1 : 0) }
              : d
          ),
        })),
      logSession: (log) =>
        set((s) => ({
          sessions: [{ ...log, id: `ts-${Date.now()}`, date: new Date().toISOString() }, ...s.sessions],
          trainingStreakDays: s.trainingStreakDays + 1,
        })),
      recordReactionMs: (ms) =>
        set((s) => ({
          bestReactionMs: s.bestReactionMs === null ? ms : Math.min(s.bestReactionMs, ms),
        })),
    }),
    { name: 'rallypoint_training_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
