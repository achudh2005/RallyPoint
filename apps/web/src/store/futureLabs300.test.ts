import { describe, it, expect } from 'vitest';
import {
  computeDynamicCourtPrice,
  computeSweatLossMl,
  computeTalentPotentialIndex,
  useFutureLabsStore,
} from './futureLabsStore.js';
import { FEATURE_CATALOG } from '../config/featureCatalog.js';

describe('Phases 26-40: 300 Useful & Futuristic Features (501-800)', () => {
  it('registers all 300 new features (501-800) in featureCatalog', () => {
    const newFeatures = FEATURE_CATALOG.filter((f) => f.id >= 501 && f.id <= 800);
    expect(newFeatures.length).toBe(300);
  });

  it('computes sweat loss, dynamic court pricing, and talent potential index', () => {
    expect(computeSweatLossMl(60, 30, 75)).toBeGreaterThan(800);
    expect(computeDynamicCourtPrice(400, 20)).toBe(300); // Idle-court discount
    expect(computeDynamicCourtPrice(400, 85)).toBe(500); // Peak surge
    expect(computeTalentPotentialIndex(80, 85, 19)).toBeGreaterThanOrEqual(80);
  });

  it('manages BWF card logs, maintenance tickets, and multi-sport presets', () => {
    useFutureLabsStore.getState().issueCard('Anu', 'YELLOW', 'Delay');
    expect(useFutureLabsStore.getState().cardLog[0]?.card).toBe('YELLOW');
    useFutureLabsStore.getState().addMaintenanceTicket('Court 2 Net');
    const ticket = useFutureLabsStore.getState().maintenanceTickets[0]!;
    useFutureLabsStore.getState().resolveMaintenanceTicket(ticket.id);
    expect(useFutureLabsStore.getState().maintenanceTickets[0]?.status).toBe('FIXED');
    useFutureLabsStore.getState().updateFuture({ sportPreset: 'PICKLEBALL' });
    expect(useFutureLabsStore.getState().sportPreset).toBe('PICKLEBALL');
  });
});
