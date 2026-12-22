import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface GearItem {
  id: string;
  name: string;
  category: 'Racket' | 'Shoes' | 'String' | 'Bag';
  hoursUsed: number;
  tensionLbs?: number;
}

export interface InboxMessage {
  id: string;
  title: string;
  body: string;
  read: boolean;
  at: string;
}

interface GearAcademyState {
  gear: GearItem[];
  wishlist: string[];
  bagChecklist: Record<string, boolean>;
  completedCourses: string[];
  quizScore: number | null;
  inbox: InboxMessage[];
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
  voiceAnnouncements: boolean;
  delaySafeSeconds: number;

  addGear: (name: string, category: GearItem['category'], tensionLbs?: number) => void;
  toggleBagItem: (item: string) => void;
  completeCourse: (courseId: string) => void;
  setQuizScore: (score: number) => void;
  addInboxMessage: (title: string, body: string) => void;
  markAllRead: () => void;
  updateNotificationPrefs: (patch: Partial<Pick<GearAcademyState, 'quietHoursEnabled' | 'quietStart' | 'quietEnd' | 'voiceAnnouncements' | 'delaySafeSeconds'>>) => void;
}

export const useGearAcademyStore = create<GearAcademyState>()(
  persist(
    (set) => ({
      gear: [{ id: 'g1', name: 'Yonex Astrox 88D Pro', category: 'Racket', hoursUsed: 18, tensionLbs: 26 }],
      wishlist: ['Yonex Aerus Z'],
      bagChecklist: { Racket: true, Shuttles: true, Shoes: true, Towel: false, Water: true, Grip: false },
      completedCourses: [],
      quizScore: null,
      inbox: [
        { id: 'in-1', title: 'Welcome to RallyPoint Pro', body: 'All 500 features are modular and offline-first.', read: false, at: 'Today' },
      ],
      quietHoursEnabled: false,
      quietStart: '22:00',
      quietEnd: '07:00',
      voiceAnnouncements: true,
      delaySafeSeconds: 0,

      addGear: (name, category, tensionLbs) =>
        set((s) => ({
          gear: [{ id: `g-${Date.now()}`, name, category, hoursUsed: 0, tensionLbs }, ...s.gear],
        })),

      toggleBagItem: (item) =>
        set((s) => ({
          bagChecklist: { ...s.bagChecklist, [item]: !s.bagChecklist[item] },
        })),

      completeCourse: (courseId) =>
        set((s) => ({
          completedCourses: s.completedCourses.includes(courseId) ? s.completedCourses : [...s.completedCourses, courseId],
        })),

      setQuizScore: (score) => set({ quizScore: score }),

      addInboxMessage: (title, body) =>
        set((s) => ({
          inbox: [{ id: `in-${Date.now()}`, title, body, read: false, at: new Date().toLocaleTimeString() }, ...s.inbox],
        })),

      markAllRead: () =>
        set((s) => ({ inbox: s.inbox.map((m) => ({ ...m, read: true })) })),

      updateNotificationPrefs: (patch) => set((s) => ({ ...s, ...patch })),
    }),
    { name: 'rallypoint_gear_academy_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
