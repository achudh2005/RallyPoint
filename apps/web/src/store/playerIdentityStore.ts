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

export type AvatarFrameStyle = 'classic' | 'gold' | 'emerald' | 'neon' | 'champion';

export interface PlayerIdentityExtras {
  handedness: 'RIGHT' | 'LEFT';
  gripSize: string;
  racketModel: string;
  stringTensionLbs: number;
  playingStyle?: 'ATTACKER' | 'DEFENDER' | 'ALL_ROUNDER';
  avatarFrame: AvatarFrameStyle;
  isPublic: boolean;
  opponentNotes: string;
  pronunciation: string;
  availabilityDays: string[];
  goalTargetMatches: number;
  goalTargetWinRate: number;
}

const DEFAULT_EXTRAS: PlayerIdentityExtras = {
  handedness: 'RIGHT',
  gripSize: 'G5',
  racketModel: 'Yonex Astrox',
  stringTensionLbs: 24,
  avatarFrame: 'classic',
  isPublic: true,
  opponentNotes: '',
  pronunciation: '',
  availabilityDays: ['Sat', 'Sun'],
  goalTargetMatches: 20,
  goalTargetWinRate: 60,
};

interface PlayerIdentityState {
  extrasByPlayer: Record<string, PlayerIdentityExtras>;
  getExtras: (playerId: string) => PlayerIdentityExtras;
  updateExtras: (playerId: string, patch: Partial<PlayerIdentityExtras>) => void;
}

export const usePlayerIdentityStore = create<PlayerIdentityState>()(
  persist(
    (set, get) => ({
      extrasByPlayer: {},
      getExtras: (playerId) => ({
        ...DEFAULT_EXTRAS,
        ...(get().extrasByPlayer[playerId] || {}),
      }),
      updateExtras: (playerId, patch) =>
        set((s) => ({
          extrasByPlayer: {
            ...s.extrasByPlayer,
            [playerId]: {
              ...DEFAULT_EXTRAS,
              ...(s.extrasByPlayer[playerId] || {}),
              ...patch,
            },
          },
        })),
    }),
    {
      name: 'rallypoint_player_identity_v1',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
