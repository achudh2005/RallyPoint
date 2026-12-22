import { describe, it, expect } from 'vitest';
import { useCommunityHubStore } from './communityHubStore.js';
import { useSocialGamificationStore } from './socialGamificationStore.js';

describe('Phases 11-15: Tournaments, Clubs, Courts, Social & Gamification', () => {
  it('creates clubs, joins via invite code, and manages shuttle stock', () => {
    useCommunityHubStore.getState().createClub('Kochi Shuttlers', 'Anu');
    const club = useCommunityHubStore.getState().clubs[0]!;
    expect(club.name).toBe('Kochi Shuttlers');
    expect(useCommunityHubStore.getState().joinClubByCode(club.inviteCode, 'Rahul')).toBe(true);
    useCommunityHubStore.getState().adjustShuttleStock(club.id, -2);
    expect(useCommunityHubStore.getState().clubs[0]?.shuttlesInStock).toBe(22);
  });

  it('books court slots and creates Swiss tournaments with fee tracking', () => {
    useCommunityHubStore.getState().bookCourtSlot('c1', 'Anu', 4);
    expect(useCommunityHubStore.getState().courts[0]?.bookedBy).toBe('Anu');
    useCommunityHubStore.getState().createTournament('Monsoon Swiss', 'SWISS', ['Anu', 'Rahul', 'Deepa', 'Vikram']);
    const tour = useCommunityHubStore.getState().tournaments[0]!;
    expect(tour.format).toBe('SWISS');
    useCommunityHubStore.getState().toggleEntryFeePaid(tour.id, 'Anu');
    expect(useCommunityHubStore.getState().tournaments[0]?.players[0]?.paid).toBe(true);
  });

  it('tracks XP quests, friends, and community feed reactions', () => {
    const startXp = useSocialGamificationStore.getState().xp;
    useSocialGamificationStore.getState().claimQuest('q1');
    expect(useSocialGamificationStore.getState().xp).toBeGreaterThan(startXp);
    useSocialGamificationStore.getState().addFriend('Vikram');
    expect(useSocialGamificationStore.getState().friends).toContain('Vikram');
    useSocialGamificationStore.getState().addFeedPost('Anu', 'Won 21-19!');
    const post = useSocialGamificationStore.getState().feed[0]!;
    useSocialGamificationStore.getState().reactToPost(post.id);
    expect(useSocialGamificationStore.getState().feed[0]?.reactions).toBe(1);
  });
});
