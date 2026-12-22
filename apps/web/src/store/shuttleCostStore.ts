import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface ShuttleSessionSplit {
  id: string;
  date: string;
  tubesUsed: number;
  pricePerTube: number;
  totalCost: number;
  perPlayerCost: number;
  participants: Array<{ name: string; paid: boolean }>;
}

interface ShuttleCostState {
  sessions: ShuttleSessionSplit[];
  createSplitSession: (tubesUsed: number, pricePerTube: number, playerNames: string[]) => void;
  togglePlayerPaid: (sessionId: string, playerName: string) => void;
  deleteSession: (sessionId: string) => void;
}

export function computeShuttleSplit(tubesUsed: number, pricePerTube: number, playerCount: number) {
  const totalCost = Math.max(0, Math.round(tubesUsed * pricePerTube));
  const perPlayerCost = playerCount > 0 ? Number((totalCost / playerCount).toFixed(2)) : totalCost;
  return { totalCost, perPlayerCost };
}

export const useShuttleCostStore = create<ShuttleCostState>()(
  persist(
    (set) => ({
      sessions: [],
      createSplitSession: (tubesUsed, pricePerTube, playerNames) => {
        const cleanNames = playerNames.filter(Boolean);
        const { totalCost, perPlayerCost } = computeShuttleSplit(tubesUsed, pricePerTube, cleanNames.length);
        set((s) => ({
          sessions: [
            {
              id: `sh-${Date.now()}`,
              date: new Date().toLocaleDateString(),
              tubesUsed,
              pricePerTube,
              totalCost,
              perPlayerCost,
              participants: cleanNames.map((name) => ({ name, paid: false })),
            },
            ...s.sessions,
          ],
        }));
      },
      togglePlayerPaid: (sessionId, playerName) =>
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === sessionId
              ? {
                  ...sess,
                  participants: sess.participants.map((p) =>
                    p.name === playerName ? { ...p, paid: !p.paid } : p
                  ),
                }
              : sess
          ),
        })),
      deleteSession: (sessionId) =>
        set((s) => ({ sessions: s.sessions.filter((sess) => sess.id !== sessionId) })),
    }),
    { name: 'rallypoint_shuttle_cost_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
