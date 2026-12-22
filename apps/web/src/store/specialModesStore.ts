import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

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

export interface CustomRulePreset {
  id: string;
  name: string;
  scoringType: 'RALLY' | 'SERVICE';
  targetPoints: number;
  winBy: number;
  cap: number;
  bestOf: 1 | 3 | 5;
  shutoutEnabled: boolean;
  suddenDeath: boolean;
  kidsMode: boolean;
  paraPreset?: 'NONE' | 'WH1_WH2' | 'SL3' | 'SL4_SU5';
}

export interface LadderEntry {
  playerId: string;
  name: string;
  rank: number;
  wins: number;
  losses: number;
}

export interface TeamTieSubMatch {
  id: string;
  label: 'MS1' | 'WS1' | 'MD1' | 'WD1' | 'XD1';
  winnerSide?: 'A' | 'B';
  score?: string;
}

interface SpecialModesState {
  customPresets: CustomRulePreset[];
  practiceBestStreak: number;
  ladder: LadderEntry[];
  teamTieNameA: string;
  teamTieNameB: string;
  teamTieMatches: TeamTieSubMatch[];

  saveCustomPreset: (preset: Omit<CustomRulePreset, 'id'>) => void;
  deleteCustomPreset: (id: string) => void;
  updatePracticeBestStreak: (streak: number) => void;
  initLadder: (players: Array<{ id: string; name: string }>) => void;
  recordLadderResult: (winnerId: string, loserId: string) => void;
  setTeamTieResult: (subMatchId: string, winnerSide: 'A' | 'B', score: string) => void;
  resetTeamTie: () => void;
}

const DEFAULT_TEAM_TIE: TeamTieSubMatch[] = [
  { id: 'tie-1', label: 'MS1' },
  { id: 'tie-2', label: 'WS1' },
  { id: 'tie-3', label: 'MD1' },
  { id: 'tie-4', label: 'WD1' },
  { id: 'tie-5', label: 'XD1' },
];

export const useSpecialModesStore = create<SpecialModesState>()(
  persist(
    (set, get) => ({
      customPresets: [],
      practiceBestStreak: 0,
      ladder: [],
      teamTieNameA: 'Club A',
      teamTieNameB: 'Club B',
      teamTieMatches: DEFAULT_TEAM_TIE,

      saveCustomPreset: (preset) =>
        set((s) => ({
          customPresets: [{ ...preset, id: `rule-${Date.now()}` }, ...s.customPresets],
        })),

      deleteCustomPreset: (id) =>
        set((s) => ({
          customPresets: s.customPresets.filter((p) => p.id !== id),
        })),

      updatePracticeBestStreak: (streak) =>
        set((s) => ({
          practiceBestStreak: Math.max(s.practiceBestStreak, streak),
        })),

      initLadder: (players) =>
        set({
          ladder: players.map((p, idx) => ({
            playerId: p.id,
            name: p.name,
            rank: idx + 1,
            wins: 0,
            losses: 0,
          })),
        }),

      recordLadderResult: (winnerId, loserId) => {
        const list = [...get().ladder].sort((a, b) => a.rank - b.rank);
        const wIdx = list.findIndex((e) => e.playerId === winnerId);
        const lIdx = list.findIndex((e) => e.playerId === loserId);
        if (wIdx === -1 || lIdx === -1) return;
        list[wIdx] = { ...list[wIdx]!, wins: list[wIdx]!.wins + 1 };
        list[lIdx] = { ...list[lIdx]!, losses: list[lIdx]!.losses + 1 };
        // If lower-ranked player beat higher-ranked player, swap/climb
        if (wIdx > lIdx) {
          const winner = list.splice(wIdx, 1)[0]!;
          list.splice(lIdx, 0, winner);
        }
        set({
          ladder: list.map((item, idx) => ({ ...item, rank: idx + 1 })),
        });
      },

      setTeamTieResult: (subMatchId, winnerSide, score) =>
        set((s) => ({
          teamTieMatches: s.teamTieMatches.map((m) =>
            m.id === subMatchId ? { ...m, winnerSide, score } : m
          ),
        })),

      resetTeamTie: () => set({ teamTieMatches: DEFAULT_TEAM_TIE }),
    }),
    {
      name: 'rallypoint_special_modes_v1',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
