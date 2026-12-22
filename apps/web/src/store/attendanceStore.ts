import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

interface AttendanceState {
  checkInsByDate: Record<string, string[]>; // YYYY-MM-DD -> playerIds
  checkInPlayer: (playerId: string, dateStr?: string) => void;
  getPlayerCheckInCount: (playerId: string) => number;
}

export const useAttendanceStore = create<AttendanceState>()(
  persist(
    (set, get) => ({
      checkInsByDate: {},
      checkInPlayer: (playerId, dateStr = new Date().toISOString().slice(0, 10)) =>
        set((s) => {
          const cur = s.checkInsByDate[dateStr] || [];
          if (cur.includes(playerId)) return s;
          return {
            checkInsByDate: {
              ...s.checkInsByDate,
              [dateStr]: [...cur, playerId],
            },
          };
        }),
      getPlayerCheckInCount: (playerId) => {
        const map = get().checkInsByDate;
        return Object.values(map).filter((list) => list.includes(playerId)).length;
      },
    }),
    { name: 'rallypoint_attendance_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
