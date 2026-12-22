import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type { ClubPlayerExtendedProfile } from './clubPlayerStore.js';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface MatchInvitation {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  matchType: 'SINGLES' | 'DOUBLES' | 'MIXED' | 'PRACTICE';
  proposedTime: string;
  courtName: string;
  isChallenge: boolean;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
  reason?: string;
}

export interface MatchmakingRoom {
  id: string;
  name: string;
  isPrivate: boolean;
  inviteCode: string;
  memberIds: string[];
}

export interface PlayerReport {
  id: string;
  targetPlayerId: string;
  reason: string;
  createdAt: string;
}

export function computeSkillCompatibility(
  a: ClubPlayerExtendedProfile['skillLevel'],
  b: ClubPlayerExtendedProfile['skillLevel']
): number {
  const rank = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3, PRO: 4 }[a];
  const rankB = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3, PRO: 4 }[b];
  const diff = Math.abs(rank - rankB);
  return Math.max(40, 100 - diff * 20);
}

export function computeStyleCompatibility(
  a: ClubPlayerExtendedProfile['playingStyle'],
  b: ClubPlayerExtendedProfile['playingStyle']
): number {
  if ((a === 'ATTACKING' && b === 'DEFENSIVE') || (a === 'DEFENSIVE' && b === 'ATTACKING')) return 96;
  if (a === 'BALANCED' || b === 'BALANCED') return 88;
  return 78;
}

interface ClubMatchmakingState {
  invitations: MatchInvitation[];
  waitlistIds: string[];
  queueIds: string[];
  rooms: MatchmakingRoom[];
  connections: Array<{ fromId: string; toId: string; status: 'PENDING' | 'ACCEPTED' }>;
  followingIds: string[];
  blockedIds: string[];
  reports: PlayerReport[];

  sendInvitation: (inv: Omit<MatchInvitation, 'id' | 'status'>) => void;
  respondInvitation: (id: string, status: 'ACCEPTED' | 'REJECTED' | 'CANCELLED', reason?: string) => void;
  joinWaitlist: (playerId: string) => void;
  joinQueue: (playerId: string) => void;
  createRoom: (name: string, isPrivate: boolean, creatorId: string) => void;
  sendConnectionRequest: (fromId: string, toId: string) => void;
  acceptConnection: (fromId: string, toId: string) => void;
  toggleFollow: (targetId: string) => void;
  blockPlayer: (targetId: string) => void;
  unblockPlayer: (targetId: string) => void;
  reportPlayer: (targetPlayerId: string, reason: string) => void;
}

export const useClubMatchmakingStore = create<ClubMatchmakingState>()(
  persist(
    (set) => ({
      invitations: [],
      waitlistIds: [],
      queueIds: [],
      rooms: [],
      connections: [],
      followingIds: [],
      blockedIds: [],
      reports: [],

      sendInvitation: (inv) =>
        set((s) => ({
          invitations: [{ ...inv, id: `inv-${Date.now()}`, status: 'PENDING' }, ...s.invitations],
        })),

      respondInvitation: (id, status, reason) =>
        set((s) => ({
          invitations: s.invitations.map((i) => (i.id === id ? { ...i, status, reason } : i)),
        })),

      joinWaitlist: (playerId) =>
        set((s) => ({
          waitlistIds: s.waitlistIds.includes(playerId) ? s.waitlistIds : [...s.waitlistIds, playerId],
        })),

      joinQueue: (playerId) =>
        set((s) => ({
          queueIds: s.queueIds.includes(playerId) ? s.queueIds : [...s.queueIds, playerId],
        })),

      createRoom: (name, isPrivate, creatorId) =>
        set((s) => ({
          rooms: [
            {
              id: `rm-${Date.now()}`,
              name,
              isPrivate,
              inviteCode: Math.random().toString(36).slice(2, 7).toUpperCase(),
              memberIds: [creatorId],
            },
            ...s.rooms,
          ],
        })),

      sendConnectionRequest: (fromId, toId) =>
        set((s) => ({
          connections: [...s.connections, { fromId, toId, status: 'PENDING' }],
        })),

      acceptConnection: (fromId, toId) =>
        set((s) => ({
          connections: s.connections.map((c) =>
            c.fromId === fromId && c.toId === toId ? { ...c, status: 'ACCEPTED' } : c
          ),
        })),

      toggleFollow: (targetId) =>
        set((s) => ({
          followingIds: s.followingIds.includes(targetId)
            ? s.followingIds.filter((id) => id !== targetId)
            : [...s.followingIds, targetId],
        })),

      blockPlayer: (targetId) =>
        set((s) => ({
          blockedIds: s.blockedIds.includes(targetId) ? s.blockedIds : [...s.blockedIds, targetId],
        })),

      unblockPlayer: (targetId) =>
        set((s) => ({
          blockedIds: s.blockedIds.filter((id) => id !== targetId),
        })),

      reportPlayer: (targetPlayerId, reason) =>
        set((s) => ({
          reports: [{ id: `rep-${Date.now()}`, targetPlayerId, reason, createdAt: new Date().toISOString() }, ...s.reports],
        })),
    }),
    { name: 'rallypoint_club_matchmaking_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
