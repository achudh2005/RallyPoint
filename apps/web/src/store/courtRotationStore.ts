import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface ClubCourtStatus {
  id: string;
  label: string;
  playersOnCourt: string[];
  startedAt: number | null;
}

interface CourtRotationState {
  courts: ClubCourtStatus[];
  waitingQueue: string[];
  addToQueue: (playerName: string) => void;
  assignNextFourToCourt: (courtId: string) => void;
  finishCourtMatch: (courtId: string, rotateBackToQueue: boolean) => void;
  removeFromQueue: (playerName: string) => void;
}

export const useCourtRotationStore = create<CourtRotationState>()(
  persist(
    (set, get) => ({
      courts: [
        { id: 'c1', label: 'Court 1', playersOnCourt: [], startedAt: null },
        { id: 'c2', label: 'Court 2', playersOnCourt: [], startedAt: null },
        { id: 'c3', label: 'Court 3', playersOnCourt: [], startedAt: null },
      ],
      waitingQueue: [],

      addToQueue: (playerName) =>
        set((s) => ({
          waitingQueue: s.waitingQueue.includes(playerName) ? s.waitingQueue : [...s.waitingQueue, playerName],
        })),

      assignNextFourToCourt: (courtId) => {
        const { waitingQueue, courts } = get();
        const nextPlayers = waitingQueue.slice(0, 4);
        if (nextPlayers.length === 0) return;
        set({
          waitingQueue: waitingQueue.slice(nextPlayers.length),
          courts: courts.map((c) =>
            c.id === courtId ? { ...c, playersOnCourt: nextPlayers, startedAt: Date.now() } : c
          ),
        });
      },

      finishCourtMatch: (courtId, rotateBackToQueue) => {
        const { courts, waitingQueue } = get();
        const target = courts.find((c) => c.id === courtId);
        if (!target) return;
        set({
          courts: courts.map((c) =>
            c.id === courtId ? { ...c, playersOnCourt: [], startedAt: null } : c
          ),
          waitingQueue: rotateBackToQueue
            ? [...waitingQueue, ...target.playersOnCourt]
            : waitingQueue,
        });
      },

      removeFromQueue: (playerName) =>
        set((s) => ({ waitingQueue: s.waitingQueue.filter((n) => n !== playerName) })),
    }),
    { name: 'rallypoint_court_rotation_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
