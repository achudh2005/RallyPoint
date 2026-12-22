import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import type { ScoringFormat, ShutoutConfig } from '@rallypoint/scoring-rules';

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

export interface MatchTemplate {
  id: string;
  name: string;
  mode: 'singles' | 'doubles';
  scoringFormat: ScoringFormat;
  bestOf: 1 | 3 | 5;
  playerIds: string[];
  playerNames: string[];
  shutout?: ShutoutConfig;
  createdAt: string;
}

interface MatchTemplatesState {
  templates: MatchTemplate[];
  saveTemplate: (tpl: Omit<MatchTemplate, 'id' | 'createdAt'>) => MatchTemplate;
  deleteTemplate: (id: string) => void;
}

export const useMatchTemplatesStore = create<MatchTemplatesState>()(
  persist(
    (set) => ({
      templates: [],
      saveTemplate: (tpl) => {
        const created: MatchTemplate = {
          ...tpl,
          id: `tpl-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ templates: [created, ...s.templates].slice(0, 12) }));
        return created;
      },
      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
    }),
    {
      name: 'rallypoint_match_templates_v1',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
