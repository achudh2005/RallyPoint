import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface FutureLabsState {
  // Phase 26-30: Biomechanics, Spatial, AI Director, Wearables, Recovery
  hrvMs: number;
  ambientTempC: number;
  humidityPct: number;
  matchMinutesPlayed: number;
  rotatorCuffLoad: number;
  wristPronationDegSec: number;
  jumpApexCm: number;
  shuttleSpeedEstimateKmh: number;
  streakProtectionMode: boolean;

  // Phase 31-35: AR/VR, Metaverse, Pro Tourney, Scouting, Accessibility
  sunlitHighContrast: boolean;
  leftHandedMirror: boolean;
  dyslexiaFont: boolean;
  minimal2ButtonMode: boolean;
  cardLog: Array<{ id: string; player: string; card: 'YELLOW' | 'RED' | 'BLACK'; reason: string }>;
  fantasyPicks: Record<string, string>;

  // Phase 36-40: Edge Sync, Hash Chain, Smart Venue, Multi-Sport, Autonomous SDK
  sportPreset: 'BADMINTON' | 'PICKLEBALL' | 'PADEL' | 'SQUASH' | 'TABLE_TENNIS';
  webhookUrl: string;
  obsWsPort: number;
  canaryRingEnabled: boolean;
  telemetryOptIn: boolean;
  venueBasePriceInr: number;
  venueOccupancyPct: number;
  maintenanceTickets: Array<{ id: string; area: string; status: 'OPEN' | 'FIXED' }>;

  updateFuture: (patch: Partial<FutureLabsState>) => void;
  issueCard: (player: string, card: 'YELLOW' | 'RED' | 'BLACK', reason: string) => void;
  addMaintenanceTicket: (area: string) => void;
  resolveMaintenanceTicket: (id: string) => void;
}

export function computeDynamicCourtPrice(basePrice: number, occupancyPct: number): number {
  if (occupancyPct >= 80) return Math.round(basePrice * 1.25);
  if (occupancyPct <= 30) return Math.round(basePrice * 0.75); // Idle-court flash deal
  return basePrice;
}

export function computeSweatLossMl(minutes: number, tempC: number, humidityPct: number): number {
  const heatFactor = 1 + Math.max(0, tempC - 22) * 0.04 + Math.max(0, humidityPct - 50) * 0.005;
  return Math.round(minutes * 14 * heatFactor);
}

export function computeTalentPotentialIndex(winRate: number, consistency: number, age: number): number {
  const youthBonus = age <= 21 ? 12 : age <= 26 ? 6 : 0;
  return Math.min(100, Math.max(20, Math.round(winRate * 0.45 + consistency * 0.43 + youthBonus)));
}

export const useFutureLabsStore = create<FutureLabsState>()(
  persist(
    (set) => ({
      hrvMs: 68,
      ambientTempC: 27,
      humidityPct: 65,
      matchMinutesPlayed: 45,
      rotatorCuffLoad: 38,
      wristPronationDegSec: 1420,
      jumpApexCm: 54,
      shuttleSpeedEstimateKmh: 264,
      streakProtectionMode: true,

      sunlitHighContrast: false,
      leftHandedMirror: false,
      dyslexiaFont: false,
      minimal2ButtonMode: false,
      cardLog: [],
      fantasyPicks: {},

      sportPreset: 'BADMINTON',
      webhookUrl: '',
      obsWsPort: 4455,
      canaryRingEnabled: true,
      telemetryOptIn: false,
      venueBasePriceInr: 400,
      venueOccupancyPct: 25,
      maintenanceTickets: [],

      updateFuture: (patch) => set((s) => ({ ...s, ...patch })),

      issueCard: (player, card, reason) =>
        set((s) => ({
          cardLog: [{ id: `card-${Date.now()}`, player, card, reason }, ...s.cardLog],
        })),

      addMaintenanceTicket: (area) =>
        set((s) => ({
          maintenanceTickets: [{ id: `mt-${Date.now()}`, area, status: 'OPEN' }, ...s.maintenanceTickets],
        })),

      resolveMaintenanceTicket: (id) =>
        set((s) => ({
          maintenanceTickets: s.maintenanceTickets.map((t) => (t.id === id ? { ...t, status: 'FIXED' } : t)),
        })),
    }),
    { name: 'rallypoint_future_labs_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
