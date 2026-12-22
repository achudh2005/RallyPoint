import { describe, it, expect } from 'vitest';
import {
  DEFAULT_GLICKO2,
  updateGlicko2,
  computeStrengthOfScheduleMultiplier,
  computeConsistencyScore,
  applyInactivityDecay,
} from './glicko2.js';

describe('Phase 4: Glicko-2, SoS, Consistency & Inactivity Decay', () => {
  it('increases rating and lowers RD after a win', () => {
    const next = updateGlicko2(DEFAULT_GLICKO2, DEFAULT_GLICKO2, 1);
    expect(next.rating).toBeGreaterThan(1500);
    expect(next.rd).toBeLessThan(350);
  });

  it('computes Strength of Schedule multiplier within bounded range', () => {
    expect(computeStrengthOfScheduleMultiplier(1700, 1500)).toBeGreaterThan(1);
    expect(computeStrengthOfScheduleMultiplier(1300, 1500)).toBeLessThan(1);
  });

  it('computes consistency score 0-100', () => {
    const high = computeConsistencyScore(50, 5, 10);
    const low = computeConsistencyScore(10, 40, 10);
    expect(high).toBeGreaterThan(low);
    expect(high).toBeLessThanOrEqual(100);
  });

  it('applies inactivity decay only after 30 days', () => {
    expect(applyInactivityDecay(1600, 20)).toBe(1600);
    expect(applyInactivityDecay(1600, 44)).toBeLessThan(1600);
    expect(applyInactivityDecay(1210, 200, 1200)).toBe(1200);
  });
});
