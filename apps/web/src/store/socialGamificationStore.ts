import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';

const safeStorage: StateStorage = {
  getItem: (name) => { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(name) : null; } catch { return null; } },
  setItem: (name, value) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(name, value); } catch {} },
  removeItem: (name) => { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(name); } catch {} },
};

export interface QuestItem {
  id: string;
  title: string;
  target: number;
  progress: number;
  xpReward: number;
  claimed: boolean;
}

export interface SocialPost {
  id: string;
  author: string;
  text: string;
  reactions: number;
  comments: string[];
}

interface SocialGamificationState {
  xp: number;
  coins: number;
  friends: string[];
  blockedPlayers: string[];
  unlockedBadges: string[];
  quests: QuestItem[];
  feed: SocialPost[];
  sportsmanshipVotes: Record<string, number>;

  addXp: (amount: number, coinsDelta?: number) => void;
  addFriend: (name: string) => void;
  blockPlayer: (name: string) => void;
  reactToPost: (postId: string) => void;
  commentOnPost: (postId: string, comment: string) => void;
  addFeedPost: (author: string, text: string) => void;
  voteSportsmanship: (playerName: string) => void;
  claimQuest: (questId: string) => void;
  unlockBadge: (badge: string) => void;
}

const DEFAULT_QUESTS: QuestItem[] = [
  { id: 'q1', title: 'Play 1 match today', target: 1, progress: 1, xpReward: 50, claimed: false },
  { id: 'q2', title: 'Score 10 clean winners', target: 10, progress: 4, xpReward: 80, claimed: false },
  { id: 'q3', title: 'Complete a training drill', target: 1, progress: 0, xpReward: 40, claimed: false },
];

export const useSocialGamificationStore = create<SocialGamificationState>()(
  persist(
    (set) => ({
      xp: 120,
      coins: 50,
      friends: [],
      blockedPlayers: [],
      unlockedBadges: ['First Serve'],
      quests: DEFAULT_QUESTS,
      feed: [],
      sportsmanshipVotes: {},

      addXp: (amount, coinsDelta = 10) =>
        set((s) => ({ xp: s.xp + amount, coins: s.coins + coinsDelta })),

      addFriend: (name) =>
        set((s) => ({
          friends: s.friends.includes(name) ? s.friends : [...s.friends, name],
        })),

      blockPlayer: (name) =>
        set((s) => ({
          blockedPlayers: s.blockedPlayers.includes(name) ? s.blockedPlayers : [...s.blockedPlayers, name],
        })),

      reactToPost: (postId) =>
        set((s) => ({
          feed: s.feed.map((p) => (p.id === postId ? { ...p, reactions: p.reactions + 1 } : p)),
        })),

      commentOnPost: (postId, comment) =>
        set((s) => ({
          feed: s.feed.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, comment] } : p)),
        })),

      addFeedPost: (author, text) =>
        set((s) => ({
          feed: [{ id: `post-${Date.now()}`, author, text, reactions: 0, comments: [] }, ...s.feed],
        })),

      voteSportsmanship: (playerName) =>
        set((s) => ({
          sportsmanshipVotes: {
            ...s.sportsmanshipVotes,
            [playerName]: (s.sportsmanshipVotes[playerName] || 0) + 1,
          },
        })),

      claimQuest: (questId) =>
        set((s) => {
          const target = s.quests.find((q) => q.id === questId);
          if (!target || target.claimed || target.progress < target.target) return s;
          return {
            xp: s.xp + target.xpReward,
            coins: s.coins + 20,
            quests: s.quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
          };
        }),

      unlockBadge: (badge) =>
        set((s) => ({
          unlockedBadges: s.unlockedBadges.includes(badge) ? s.unlockedBadges : [...s.unlockedBadges, badge],
        })),
    }),
    { name: 'rallypoint_social_gamification_v1', storage: createJSONStorage(() => safeStorage) }
  )
);
