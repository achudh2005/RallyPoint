import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface GuestPassEntry {
  id: string;
  guestName: string;
  sponsorName: string;
  feeInr: number;
  date: string;
}

export interface RestringJob {
  id: string;
  playerName: string;
  racket: string;
  stringModel: string;
  tensionLbs: number;
  status: 'QUEUED' | 'STRINGING' | 'READY';
}

export interface LockerItem {
  id: string;
  lockerNumber: string;
  memberName: string;
  occupied: boolean;
}

export interface MembershipRecord {
  id: string;
  memberName: string;
  plan: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  expiresOn: string;
}

export interface EquipmentLoan {
  id: string;
  borrower: string;
  item: string;
  returned: boolean;
  date: string;
}

export interface LostItem {
  id: string;
  description: string;
  foundAt: string;
  claimed: boolean;
}

export interface LedgerEntry {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  label: string;
  amountInr: number;
  date: string;
}

interface ClubOpsState {
  checklist: Record<string, boolean>;
  guestPasses: GuestPassEntry[];
  restringJobs: RestringJob[];
  lockers: LockerItem[];
  memberships: MembershipRecord[];
  loans: EquipmentLoan[];
  lostItems: LostItem[];
  ledger: LedgerEntry[];

  toggleChecklistItem: (key: string) => void;
  resetChecklist: () => void;
  addGuestPass: (guestName: string, sponsorName: string, feeInr: number) => void;
  addRestringJob: (playerName: string, racket: string, stringModel: string, tensionLbs: number) => void;
  advanceRestringStatus: (id: string) => void;
  assignLocker: (lockerNumber: string, memberName: string) => void;
  releaseLocker: (id: string) => void;
  addMembership: (memberName: string, plan: MembershipRecord['plan'], expiresOn: string) => void;
  addLoan: (borrower: string, item: string) => void;
  markLoanReturned: (id: string) => void;
  addLostItem: (description: string, foundAt: string) => void;
  claimLostItem: (id: string) => void;
  addLedgerEntry: (type: 'INCOME' | 'EXPENSE', label: string, amountInr: number) => void;
}

const DEFAULT_CHECKLIST: Record<string, boolean> = {
  'Court LED Lights ON': false,
  'Net Height Checked (1.55m)': false,
  'Hall AC / Ventilation ON': false,
  'Drinking Water Refilled': false,
  'First-Aid Kit Ready': false,
};

export const useClubOpsStore = create<ClubOpsState>()(
  persist(
    (set) => ({
      checklist: DEFAULT_CHECKLIST,
      guestPasses: [],
      restringJobs: [],
      lockers: [
        { id: 'lk-1', lockerNumber: 'L-01', memberName: '', occupied: false },
        { id: 'lk-2', lockerNumber: 'L-02', memberName: '', occupied: false },
        { id: 'lk-3', lockerNumber: 'L-03', memberName: '', occupied: false },
      ],
      memberships: [],
      loans: [],
      lostItems: [],
      ledger: [],

      toggleChecklistItem: (key) =>
        set((s) => ({ checklist: { ...s.checklist, [key]: !s.checklist[key] } })),
      resetChecklist: () => set({ checklist: DEFAULT_CHECKLIST }),

      addGuestPass: (guestName, sponsorName, feeInr) =>
        set((s) => ({
          guestPasses: [
            { id: `gp-${Date.now()}`, guestName, sponsorName, feeInr, date: new Date().toLocaleDateString() },
            ...s.guestPasses,
          ],
        })),

      addRestringJob: (playerName, racket, stringModel, tensionLbs) =>
        set((s) => ({
          restringJobs: [
            { id: `rs-${Date.now()}`, playerName, racket, stringModel, tensionLbs, status: 'QUEUED' },
            ...s.restringJobs,
          ],
        })),

      advanceRestringStatus: (id) =>
        set((s) => ({
          restringJobs: s.restringJobs.map((j) =>
            j.id === id
              ? { ...j, status: j.status === 'QUEUED' ? 'STRINGING' : 'READY' }
              : j
          ),
        })),

      assignLocker: (lockerNumber, memberName) =>
        set((s) => ({
          lockers: s.lockers.map((l) =>
            l.lockerNumber === lockerNumber ? { ...l, memberName, occupied: true } : l
          ),
        })),

      releaseLocker: (id) =>
        set((s) => ({
          lockers: s.lockers.map((l) => (l.id === id ? { ...l, memberName: '', occupied: false } : l)),
        })),

      addMembership: (memberName, plan, expiresOn) =>
        set((s) => ({
          memberships: [{ id: `mem-${Date.now()}`, memberName, plan, expiresOn }, ...s.memberships],
        })),

      addLoan: (borrower, item) =>
        set((s) => ({
          loans: [{ id: `ln-${Date.now()}`, borrower, item, returned: false, date: new Date().toLocaleDateString() }, ...s.loans],
        })),

      markLoanReturned: (id) =>
        set((s) => ({
          loans: s.loans.map((l) => (l.id === id ? { ...l, returned: true } : l)),
        })),

      addLostItem: (description, foundAt) =>
        set((s) => ({
          lostItems: [{ id: `lf-${Date.now()}`, description, foundAt, claimed: false }, ...s.lostItems],
        })),

      claimLostItem: (id) =>
        set((s) => ({
          lostItems: s.lostItems.map((i) => (i.id === id ? { ...i, claimed: true } : i)),
        })),

      addLedgerEntry: (type, label, amountInr) =>
        set((s) => ({
          ledger: [{ id: `lg-${Date.now()}`, type, label, amountInr, date: new Date().toLocaleDateString() }, ...s.ledger],
        })),
    }),
    { name: 'rallypoint_club_ops_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
