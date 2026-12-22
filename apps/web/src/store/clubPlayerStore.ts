import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface ClubRacketItem {
  id: string;
  brand: string;
  model: string;
  weightU: string;
  tensionLbs: number;
  purchaseDate: string;
  active: boolean;
}

export interface ClubGoal {
  id: string;
  title: string;
  period: 'WEEKLY' | 'MONTHLY' | 'ANNUAL' | 'PERSONAL';
  target: number;
  current: number;
}

export interface JournalEntry {
  id: string;
  date: string;
  strengths: string;
  mistakes: string;
  plan: string;
}

export interface ClubPlayerExtendedProfile {
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'PRO';
  playingStyle: 'ATTACKING' | 'DEFENSIVE' | 'BALANCED';
  dominantHand: 'RIGHT' | 'LEFT';
  preferredPosition: 'SINGLES' | 'DOUBLES' | 'MIXED';
  bio: string;
  coverPhotoUrl?: string;
  avatarUrl?: string;
  yearsExperience: number;
  preferredTime: 'MORNING' | 'AFTERNOON' | 'EVENING';
  preferredDays: string[];
  sessionDurationMin: number;
  preferredShuttle: 'FEATHER' | 'SYNTHETIC';
  profileTheme: 'emerald' | 'midnight' | 'gold' | 'ocean';
  language: 'en' | 'ml' | 'hi' | 'ta';
  isPublic: boolean;
  isVerified: boolean;
  privacy: {
    showStats: boolean;
    showPhotos: boolean;
    showContact: boolean;
  };
  notifications: {
    matches: boolean;
    tournaments: boolean;
    memberships: boolean;
    messages: boolean;
  };
  reputationScore: number;
  sportsmanshipRating: number;
  reliabilityScore: number;
  rackets: ClubRacketItem[];
  equipmentInventory: string[];
  goals: ClubGoal[];
  journal: JournalEntry[];
  favouritePlayerIds: string[];
  favouritePartnerIds: string[];
  favouriteTournamentIds: string[];
  availableDates: string[];
  trainingSchedule: Array<{ id: string; title: string; date: string; durationMin: number; difficulty: string }>;
}

const DEFAULT_CLUB_PROFILE: ClubPlayerExtendedProfile = {
  skillLevel: 'INTERMEDIATE',
  playingStyle: 'BALANCED',
  dominantHand: 'RIGHT',
  preferredPosition: 'DOUBLES',
  bio: '',
  yearsExperience: 2,
  preferredTime: 'EVENING',
  preferredDays: ['Mon', 'Wed', 'Fri', 'Sat'],
  sessionDurationMin: 60,
  preferredShuttle: 'FEATHER',
  profileTheme: 'emerald',
  language: 'en',
  isPublic: true,
  isVerified: false,
  privacy: { showStats: true, showPhotos: true, showContact: false },
  notifications: { matches: true, tournaments: true, memberships: true, messages: true },
  reputationScore: 95,
  sportsmanshipRating: 4.8,
  reliabilityScore: 96,
  rackets: [],
  equipmentInventory: ['Court Shoes', 'Kit Bag', 'Overgrip'],
  goals: [
    { id: 'g-w1', title: 'Weekly Sessions', period: 'WEEKLY', target: 3, current: 0 },
    { id: 'g-m1', title: 'Monthly Matches', period: 'MONTHLY', target: 12, current: 0 },
  ],
  journal: [],
  favouritePlayerIds: [],
  favouritePartnerIds: [],
  favouriteTournamentIds: [],
  availableDates: [],
  trainingSchedule: [],
};

interface ClubPlayerStoreState {
  profiles: Record<string, ClubPlayerExtendedProfile>;
  getProfile: (playerId: string) => ClubPlayerExtendedProfile;
  updateProfile: (playerId: string, patch: Partial<ClubPlayerExtendedProfile>) => void;
  addRacket: (playerId: string, racket: Omit<ClubRacketItem, 'id'>) => void;
  addGoal: (playerId: string, goal: Omit<ClubGoal, 'id'>) => void;
  addJournalEntry: (playerId: string, entry: Omit<JournalEntry, 'id' | 'date'>) => void;
  toggleFavouritePlayer: (playerId: string, targetId: string) => void;
  toggleFavouritePartner: (playerId: string, targetId: string) => void;
  verifyPlayer: (playerId: string, verified: boolean) => void;
}

export const useClubPlayerStore = create<ClubPlayerStoreState>()(
  persist(
    (set, get) => ({
      profiles: {},

      getProfile: (playerId) => ({
        ...DEFAULT_CLUB_PROFILE,
        ...(get().profiles[playerId] || {}),
      }),

      updateProfile: (playerId, patch) =>
        set((s) => ({
          profiles: {
            ...s.profiles,
            [playerId]: {
              ...DEFAULT_CLUB_PROFILE,
              ...(s.profiles[playerId] || {}),
              ...patch,
            },
          },
        })),

      addRacket: (playerId, racket) => {
        const cur = get().getProfile(playerId);
        get().updateProfile(playerId, {
          rackets: [{ ...racket, id: `rk-${Date.now()}` }, ...cur.rackets],
        });
      },

      addGoal: (playerId, goal) => {
        const cur = get().getProfile(playerId);
        get().updateProfile(playerId, {
          goals: [{ ...goal, id: `gl-${Date.now()}` }, ...cur.goals],
        });
      },

      addJournalEntry: (playerId, entry) => {
        const cur = get().getProfile(playerId);
        get().updateProfile(playerId, {
          journal: [{ ...entry, id: `jn-${Date.now()}`, date: new Date().toISOString().slice(0, 10) }, ...cur.journal],
        });
      },

      toggleFavouritePlayer: (playerId, targetId) => {
        const cur = get().getProfile(playerId);
        const exists = cur.favouritePlayerIds.includes(targetId);
        get().updateProfile(playerId, {
          favouritePlayerIds: exists
            ? cur.favouritePlayerIds.filter((id) => id !== targetId)
            : [...cur.favouritePlayerIds, targetId],
        });
      },

      toggleFavouritePartner: (playerId, targetId) => {
        const cur = get().getProfile(playerId);
        const exists = cur.favouritePartnerIds.includes(targetId);
        get().updateProfile(playerId, {
          favouritePartnerIds: exists
            ? cur.favouritePartnerIds.filter((id) => id !== targetId)
            : [...cur.favouritePartnerIds, targetId],
        });
      },

      verifyPlayer: (playerId, verified) => {
        get().updateProfile(playerId, { isVerified: verified });
      },
    }),
    { name: 'rallypoint_club_player_profiles_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
