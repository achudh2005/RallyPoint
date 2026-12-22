import { describe, it, expect } from 'vitest';
import { cleanProfanity, useUxAdminStore } from './uxAdminStore.js';

describe('Phases 21-25: UX, Security, Admin & Futuristic Labs', () => {
  it('filters profanity and generates 2FA recovery codes', () => {
    expect(cleanProfanity('What a damn shot')).toBe('What a *** shot');
    useUxAdminStore.getState().generateRecoveryCodes();
    expect(useUxAdminStore.getState().recoveryCodes.length).toBe(4);
  });

  it('manages students, attendance, fees, disputes, and marketplace plugins', () => {
    useUxAdminStore.getState().addStudent('Aarav', 'Morning Batch');
    const st = useUxAdminStore.getState().students[0]!;
    useUxAdminStore.getState().markAttendance(st.id);
    useUxAdminStore.getState().toggleStudentFee(st.id);
    expect(useUxAdminStore.getState().students[0]?.attendanceCount).toBe(1);
    expect(useUxAdminStore.getState().students[0]?.feePaid).toBe(true);

    useUxAdminStore.getState().togglePlugin('pickleball-rules');
    expect(useUxAdminStore.getState().installedPlugins).toContain('pickleball-rules');
  });
});
