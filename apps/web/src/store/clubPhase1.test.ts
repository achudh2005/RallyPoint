import { describe, it, expect } from 'vitest';
import { useClubPlayerStore } from './clubPlayerStore.js';
import {
  useClubMatchmakingStore,
  computeSkillCompatibility,
  computeStyleCompatibility,
} from './clubMatchmakingStore.js';

describe('Club Phase 1 (Features 1-99): Player Profiles & Internal Matchmaking', () => {
  it('manages club player extended profile, rackets, goals, journal, and verification', () => {
    const store = useClubPlayerStore.getState();
    store.updateProfile('p1', { skillLevel: 'ADVANCED', playingStyle: 'ATTACKING', dominantHand: 'LEFT' });
    store.addRacket('p1', {
      brand: 'Yonex Astrox 99',
      model: '4U',
      weightU: '4U',
      tensionLbs: 27,
      purchaseDate: '2026-01-01',
      active: true,
    });
    store.addGoal('p1', { title: 'Win Club Singles', period: 'PERSONAL', target: 1, current: 0 });
    store.addJournalEntry('p1', { strengths: 'Backhand clear', mistakes: 'Net lift', plan: 'Drill net' });
    store.verifyPlayer('p1', true);

    const prof = useClubPlayerStore.getState().getProfile('p1');
    expect(prof.skillLevel).toBe('ADVANCED');
    expect(prof.dominantHand).toBe('LEFT');
    expect(prof.rackets.length).toBe(1);
    expect(prof.isVerified).toBe(true);
  });

  it('computes compatibility and handles invitations, queue, rooms, and blocking', () => {
    expect(computeSkillCompatibility('ADVANCED', 'ADVANCED')).toBe(100);
    expect(computeStyleCompatibility('ATTACKING', 'DEFENSIVE')).toBe(96);

    const mm = useClubMatchmakingStore.getState();
    mm.sendInvitation({
      fromPlayerId: 'p1',
      toPlayerId: 'p2',
      matchType: 'DOUBLES',
      proposedTime: '18:30',
      courtName: 'Our Club - Court 1',
      isChallenge: false,
    });
    const inv = useClubMatchmakingStore.getState().invitations[0]!;
    mm.respondInvitation(inv.id, 'ACCEPTED');
    expect(useClubMatchmakingStore.getState().invitations[0]?.status).toBe('ACCEPTED');

    mm.joinQueue('p1');
    mm.createRoom('Friday Club Doubles', true, 'p1');
    mm.blockPlayer('p9');
    expect(useClubMatchmakingStore.getState().queueIds).toContain('p1');
    expect(useClubMatchmakingStore.getState().rooms.length).toBe(1);
    expect(useClubMatchmakingStore.getState().blockedIds).toContain('p9');
  });
});
