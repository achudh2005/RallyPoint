import { describe, it, expect } from 'vitest';
import { generateAiDebrief, answerCoachQuestion } from '../services/aiCoachEngine.js';
import { useTrainingStore } from './trainingStore.js';
import { useHealthStore } from './healthStore.js';

describe('Phases 6-10: AI Coach, Training & Health Stores', () => {
  it('generates explainable AI debrief and answers chat questions', () => {
    const mockPlayer: any = {
      id: 'p1',
      name: 'Anu',
      rank: 1,
      stats: {
        wins: 4,
        losses: 1,
        matchesPlayed: 5,
        winRate: 80,
        pointsWon: 45,
        drops: 12,
        serveRegainedTotal: 9,
        clutchPointsTotal: 6,
      },
    };
    const debrief = generateAiDebrief(mockPlayer, []);
    expect(debrief.tips.length).toBeGreaterThanOrEqual(3);
    expect(debrief.tips[0]?.evidence).toContain('45 points won');
    expect(answerCoachQuestion('How are my drops?', mockPlayer)).toContain('12 drops');
  });

  it('tracks custom drills, drill attempts, and reflex reaction ms', () => {
    useTrainingStore.getState().addCustomDrill('Backhand Drive', 'Defense', 'Intermediate');
    const drills = useTrainingStore.getState().drills;
    expect(drills[0]?.name).toBe('Backhand Drive');
    useTrainingStore.getState().recordDrillAttempt(drills[0]!.id, true);
    expect(useTrainingStore.getState().drills[0]?.successes).toBe(1);
    useTrainingStore.getState().recordReactionMs(215);
    expect(useTrainingStore.getState().bestReactionMs).toBe(215);
  });

  it('updates and resets health & recovery metrics', () => {
    useHealthStore.getState().updateHealth({ hydrationCups: 8, sleepHours: 8.5 });
    expect(useHealthStore.getState().hydrationCups).toBe(8);
    useHealthStore.getState().resetHealthData();
    expect(useHealthStore.getState().hydrationCups).toBe(4);
  });
});
