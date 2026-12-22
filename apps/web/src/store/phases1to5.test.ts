import { describe, it, expect, beforeEach } from 'vitest';
import { parseVoiceCommand } from '../mobile/voiceScoring.js';
import { useMatchTemplatesStore } from './matchTemplatesStore.js';
import { useSpecialModesStore } from './specialModesStore.js';
import { useFeatureFlagsStore } from './featureFlagsStore.js';
import { FEATURE_CATALOG } from '../config/featureCatalog.js';

describe('Phases 1-5: Feature Catalog, Voice, Templates, Special Modes & Flags', () => {
  beforeEach(() => {
    useFeatureFlagsStore.getState().resetAllFlags();
  });

  it('contains all 500 features in catalog and supports toggling flags', () => {
    expect(FEATURE_CATALOG.length).toBe(500);
    expect(useFeatureFlagsStore.getState().isFeatureEnabled(5)).toBe(true);
    useFeatureFlagsStore.getState().setFeatureEnabled(5, false);
    expect(useFeatureFlagsStore.getState().isFeatureEnabled(5)).toBe(false);
  });

  it('parses voice scoring commands accurately', () => {
    const players = [
      { id: 'p1', name: 'Anu Kumar', side: 'A' as const },
      { id: 'p2', name: 'Rahul Nair', side: 'B' as const },
    ];
    expect(parseVoiceCommand('point Anu', players)).toEqual({
      type: 'POINT',
      playerId: 'p1',
      playerName: 'Anu Kumar',
    });
    expect(parseVoiceCommand('drop Rahul', players)).toEqual({
      type: 'DROP',
      playerId: 'p2',
      playerName: 'Rahul Nair',
    });
    expect(parseVoiceCommand('undo', players)).toEqual({ type: 'UNDO' });
  });

  it('saves and deletes quick match templates', () => {
    const tpl = useMatchTemplatesStore.getState().saveTemplate({
      name: 'Friday Doubles',
      mode: 'doubles',
      scoringFormat: 'RALLY_21',
      bestOf: 3,
      playerIds: ['p1', 'p2', 'p3', 'p4'],
      playerNames: ['A1', 'A2', 'B1', 'B2'],
    });
    expect(useMatchTemplatesStore.getState().templates.some((t) => t.id === tpl.id)).toBe(true);
    useMatchTemplatesStore.getState().deleteTemplate(tpl.id);
    expect(useMatchTemplatesStore.getState().templates.some((t) => t.id === tpl.id)).toBe(false);
  });

  it('updates challenge ladder positions when lower-ranked player wins', () => {
    useSpecialModesStore.getState().initLadder([
      { id: 'p1', name: 'Seed 1' },
      { id: 'p2', name: 'Seed 2' },
    ]);
    useSpecialModesStore.getState().recordLadderResult('p2', 'p1');
    const ladder = useSpecialModesStore.getState().ladder;
    expect(ladder[0]?.playerId).toBe('p2');
    expect(ladder[0]?.rank).toBe(1);
  });
});
