import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface StudentRecord {
  id: string;
  name: string;
  batch: string;
  attendanceCount: number;
  feePaid: boolean;
}

export function cleanProfanity(text: string): string {
  const badWords = ['damn', 'hell', 'idiot', 'stupid'];
  let out = text;
  for (const w of badWords) {
    out = out.replace(new RegExp(`\\b${w}\\b`, 'gi'), '***');
  }
  return out;
}

interface UxAdminState {
  amoledTheme: boolean;
  oneHandMode: boolean;
  wetHandsMode: boolean;
  colorblindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  uiLanguage: 'en' | 'ml' | 'hi' | 'ta';
  lowDataMode: boolean;
  batterySaverMode: boolean;
  biometricLock: boolean;
  twoFactorEnabled: boolean;
  fairPlayPledged: boolean;
  recoveryCodes: string[];
  disputes: Array<{ id: string; matchTitle: string; reason: string; status: 'OPEN' | 'RESOLVED' }>;
  students: StudentRecord[];
  installedPlugins: string[];
  crossSportMode: 'BADMINTON' | 'SQUASH' | 'TENNIS' | 'PICKLEBALL';

  updatePrefs: (patch: Partial<UxAdminState>) => void;
  generateRecoveryCodes: () => void;
  addDispute: (matchTitle: string, reason: string) => void;
  resolveDispute: (id: string) => void;
  addStudent: (name: string, batch: string) => void;
  markAttendance: (id: string) => void;
  toggleStudentFee: (id: string) => void;
  togglePlugin: (pluginId: string) => void;
}

export const useUxAdminStore = create<UxAdminState>()(
  persist(
    (set) => ({
      amoledTheme: false,
      oneHandMode: false,
      wetHandsMode: false,
      colorblindMode: 'none',
      uiLanguage: 'en',
      lowDataMode: false,
      batterySaverMode: false,
      biometricLock: false,
      twoFactorEnabled: false,
      fairPlayPledged: true,
      recoveryCodes: ['RP-8421-A9', 'RP-1934-B2', 'RP-5510-C7'],
      disputes: [],
      students: [],
      installedPlugins: ['bwf-timer-pack'],
      crossSportMode: 'BADMINTON',

      updatePrefs: (patch) => set((s) => ({ ...s, ...patch })),

      generateRecoveryCodes: () =>
        set({
          recoveryCodes: Array.from({ length: 4 }, () =>
            `RP-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`
          ),
        }),

      addDispute: (matchTitle, reason) =>
        set((s) => ({
          disputes: [{ id: `disp-${Date.now()}`, matchTitle, reason, status: 'OPEN' }, ...s.disputes],
        })),

      resolveDispute: (id) =>
        set((s) => ({
          disputes: s.disputes.map((d) => (d.id === id ? { ...d, status: 'RESOLVED' } : d)),
        })),

      addStudent: (name, batch) =>
        set((s) => ({
          students: [{ id: `stu-${Date.now()}`, name, batch, attendanceCount: 0, feePaid: false }, ...s.students],
        })),

      markAttendance: (id) =>
        set((s) => ({
          students: s.students.map((st) =>
            st.id === id ? { ...st, attendanceCount: st.attendanceCount + 1 } : st
          ),
        })),

      toggleStudentFee: (id) =>
        set((s) => ({
          students: s.students.map((st) => (st.id === id ? { ...st, feePaid: !st.feePaid } : st)),
        })),

      togglePlugin: (pluginId) =>
        set((s) => ({
          installedPlugins: s.installedPlugins.includes(pluginId)
            ? s.installedPlugins.filter((p) => p !== pluginId)
            : [...s.installedPlugins, pluginId],
        })),
    }),
    { name: 'rallypoint_ux_admin_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
