import { describe, it, expect } from 'vitest';
import { useGearAcademyStore } from './gearAcademyStore.js';

describe('Phases 16-20: Broadcast, Gear, Academy & Notifications', () => {
  it('manages gear inventory, bag checklist, courses, and quiz score', () => {
    useGearAcademyStore.getState().addGear('Victor Thruster', 'Racket', 27);
    expect(useGearAcademyStore.getState().gear[0]?.name).toBe('Victor Thruster');
    useGearAcademyStore.getState().toggleBagItem('Towel');
    expect(useGearAcademyStore.getState().bagChecklist.Towel).toBe(true);
    useGearAcademyStore.getState().completeCourse('c1');
    expect(useGearAcademyStore.getState().completedCourses).toContain('c1');
    useGearAcademyStore.getState().setQuizScore(100);
    expect(useGearAcademyStore.getState().quizScore).toBe(100);
  });

  it('handles inbox messages, quiet hours, and delay-safe broadcast settings', () => {
    useGearAcademyStore.getState().addInboxMessage('Match Call', 'Court 1 in 5 minutes');
    expect(useGearAcademyStore.getState().inbox[0]?.title).toBe('Match Call');
    useGearAcademyStore.getState().markAllRead();
    expect(useGearAcademyStore.getState().inbox.every((m) => m.read)).toBe(true);
    useGearAcademyStore.getState().updateNotificationPrefs({ quietHoursEnabled: true, delaySafeSeconds: 15 });
    expect(useGearAcademyStore.getState().quietHoursEnabled).toBe(true);
    expect(useGearAcademyStore.getState().delaySafeSeconds).toBe(15);
  });
});
