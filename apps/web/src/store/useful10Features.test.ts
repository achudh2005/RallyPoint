import { describe, it, expect } from 'vitest';
import { computeShuttleSplit, useShuttleCostStore } from './shuttleCostStore.js';
import { useCourtRotationStore } from './courtRotationStore.js';
import { useAttendanceStore } from './attendanceStore.js';

describe('10 Useful Club Features Regression', () => {
  it('computes shuttle tube split and toggles payment status', () => {
    expect(computeShuttleSplit(2, 1800, 4)).toEqual({ totalCost: 3600, perPlayerCost: 900 });
    useShuttleCostStore.getState().createSplitSession(1, 1600, ['Anu', 'Rahul', 'Deepa', 'Vikram']);
    const sess = useShuttleCostStore.getState().sessions[0]!;
    useShuttleCostStore.getState().togglePlayerPaid(sess.id, 'Anu');
    expect(useShuttleCostStore.getState().sessions[0]?.participants[0]?.paid).toBe(true);
  });

  it('rotates players through courts and wait queue', () => {
    const cr = useCourtRotationStore.getState();
    ['P1', 'P2', 'P3', 'P4', 'P5'].forEach((n) => cr.addToQueue(n));
    cr.assignNextFourToCourt('c1');
    expect(useCourtRotationStore.getState().courts[0]?.playersOnCourt.length).toBe(4);
    expect(useCourtRotationStore.getState().waitingQueue).toEqual(['P5']);
    cr.finishCourtMatch('c1', true);
    expect(useCourtRotationStore.getState().waitingQueue.length).toBe(5);
  });

  it('tracks daily club attendance check-ins', () => {
    useAttendanceStore.getState().checkInPlayer('p1', '2026-12-23');
    expect(useAttendanceStore.getState().getPlayerCheckInCount('p1')).toBeGreaterThanOrEqual(1);
  });
});
