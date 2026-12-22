import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface ClubInfo {
  id: string;
  name: string;
  inviteCode: string;
  members: Array<{ id: string; name: string; role: 'CAPTAIN' | 'VICE_CAPTAIN' | 'MEMBER'; approved: boolean }>;
  announcements: string[];
  shuttlesInStock: number;
  treasuryBalance: number;
  chatMessages: Array<{ id: string; sender: string; text: string; at: string }>;
  polls: Array<{ id: string; question: string; options: Array<{ label: string; votes: number }> }>;
  rsvps: string[];
}

export interface CourtSlot {
  id: string;
  venueName: string;
  courtName: string;
  timeSlot: string;
  priceInr: number;
  bookedBy?: string;
  splitCount: number;
  waitlistCount: number;
  facilities: string[];
}

export interface TournamentEntry {
  id: string;
  name: string;
  format: 'KNOCKOUT' | 'DOUBLE_ELIM' | 'ROUND_ROBIN' | 'SWISS';
  players: Array<{ name: string; paid: boolean; seed: number; court?: string; referee?: string }>;
  archived: boolean;
  predictions: Record<string, string>;
}

interface CommunityHubState {
  clubs: ClubInfo[];
  courts: CourtSlot[];
  tournaments: TournamentEntry[];
  openGamePosts: Array<{ id: string; text: string; spotsNeeded: number }>;
  courtConditionReports: Array<{ id: string; venue: string; issue: string }>;

  createClub: (name: string, captainName: string) => void;
  joinClubByCode: (code: string, memberName: string) => boolean;
  approveMember: (clubId: string, memberId: string) => void;
  addClubChat: (clubId: string, sender: string, text: string) => void;
  votePoll: (clubId: string, pollId: string, optionIdx: number) => void;
  adjustShuttleStock: (clubId: string, delta: number) => void;
  bookCourtSlot: (slotId: string, playerName: string, splitCount: number) => void;
  joinWaitlist: (slotId: string) => void;
  reportCourtIssue: (venue: string, issue: string) => void;
  createTournament: (name: string, format: TournamentEntry['format'], playerNames: string[]) => void;
  toggleEntryFeePaid: (tournamentId: string, playerName: string) => void;
  addOpenGamePost: (text: string, spotsNeeded: number) => void;
}

const DEFAULT_COURTS: CourtSlot[] = [
  { id: 'c1', venueName: 'Our Club Facility', courtName: 'Court 1 (Wooden)', timeSlot: '18:00 - 19:00', priceInr: 0, splitCount: 4, waitlistCount: 0, facilities: ['Club Member Access', 'LED Lighting'] },
  { id: 'c2', venueName: 'Our Club Facility', courtName: 'Court 2 (Synthetic)', timeSlot: '19:00 - 20:00', priceInr: 0, splitCount: 4, waitlistCount: 0, facilities: ['Club Member Access', 'Drinking Water'] },
];

export const useCommunityHubStore = create<CommunityHubState>()(
  persist(
    (set, get) => ({
      clubs: [],
      courts: DEFAULT_COURTS,
      tournaments: [],
      openGamePosts: [],
      courtConditionReports: [],

      createClub: (name, captainName) =>
        set((s) => ({
          clubs: [
            {
              id: `club-${Date.now()}`,
              name,
              inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
              members: [{ id: `m-${Date.now()}`, name: captainName, role: 'CAPTAIN', approved: true }],
              announcements: ['Welcome to the club!'],
              shuttlesInStock: 24,
              treasuryBalance: 2500,
              chatMessages: [],
              polls: [{ id: 'poll-1', question: 'Weekend session time?', options: [{ label: '6:30 AM', votes: 0 }, { label: '6:00 PM', votes: 0 }] }],
              rsvps: [captainName],
            },
            ...s.clubs,
          ],
        })),

      joinClubByCode: (code, memberName) => {
        const match = get().clubs.find((c) => c.inviteCode.toUpperCase() === code.trim().toUpperCase());
        if (!match) return false;
        set((s) => ({
          clubs: s.clubs.map((c) =>
            c.id === match.id
              ? {
                  ...c,
                  members: [...c.members, { id: `m-${Date.now()}`, name: memberName, role: 'MEMBER', approved: false }],
                }
              : c
          ),
        }));
        return true;
      },

      approveMember: (clubId, memberId) =>
        set((s) => ({
          clubs: s.clubs.map((c) =>
            c.id === clubId
              ? { ...c, members: c.members.map((m) => (m.id === memberId ? { ...m, approved: true } : m)) }
              : c
          ),
        })),

      addClubChat: (clubId, sender, text) =>
        set((s) => ({
          clubs: s.clubs.map((c) =>
            c.id === clubId
              ? { ...c, chatMessages: [{ id: `msg-${Date.now()}`, sender, text, at: new Date().toLocaleTimeString() }, ...c.chatMessages] }
              : c
          ),
        })),

      votePoll: (clubId, pollId, optionIdx) =>
        set((s) => ({
          clubs: s.clubs.map((c) =>
            c.id === clubId
              ? {
                  ...c,
                  polls: c.polls.map((p) =>
                    p.id === pollId
                      ? { ...p, options: p.options.map((o, idx) => (idx === optionIdx ? { ...o, votes: o.votes + 1 } : o)) }
                      : p
                  ),
                }
              : c
          ),
        })),

      adjustShuttleStock: (clubId, delta) =>
        set((s) => ({
          clubs: s.clubs.map((c) =>
            c.id === clubId ? { ...c, shuttlesInStock: Math.max(0, c.shuttlesInStock + delta) } : c
          ),
        })),

      bookCourtSlot: (slotId, playerName, splitCount) =>
        set((s) => ({
          courts: s.courts.map((c) => (c.id === slotId ? { ...c, bookedBy: playerName, splitCount } : c)),
        })),

      joinWaitlist: (slotId) =>
        set((s) => ({
          courts: s.courts.map((c) => (c.id === slotId ? { ...c, waitlistCount: c.waitlistCount + 1 } : c)),
        })),

      reportCourtIssue: (venue, issue) =>
        set((s) => ({
          courtConditionReports: [{ id: `rep-${Date.now()}`, venue, issue }, ...s.courtConditionReports],
        })),

      createTournament: (name, format, playerNames) =>
        set((s) => ({
          tournaments: [
            {
              id: `tour-${Date.now()}`,
              name,
              format,
              players: playerNames.map((n, i) => ({
                name: n,
                paid: false,
                seed: i + 1,
                court: `Court ${(i % 2) + 1}`,
                referee: 'Auto Umpire',
              })),
              archived: false,
              predictions: {},
            },
            ...s.tournaments,
          ],
        })),

      toggleEntryFeePaid: (tournamentId, playerName) =>
        set((s) => ({
          tournaments: s.tournaments.map((t) =>
            t.id === tournamentId
              ? {
                  ...t,
                  players: t.players.map((p) => (p.name === playerName ? { ...p, paid: !p.paid } : p)),
                }
              : t
          ),
        })),

      addOpenGamePost: (text, spotsNeeded) =>
        set((s) => ({
          openGamePosts: [{ id: `og-${Date.now()}`, text, spotsNeeded }, ...s.openGamePosts],
        })),
    }),
    { name: 'rallypoint_community_hub_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
