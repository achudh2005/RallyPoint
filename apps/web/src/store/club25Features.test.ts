import { describe, it, expect, beforeEach } from 'vitest';
import { useClubOpsStore } from './clubOpsStore.js';

describe('ClubOpsStore — 25 Club Features Regression Suite', () => {
  beforeEach(() => {
    useClubOpsStore.setState({
      checklist: {
        'Court LED Lights ON': false,
        'Net Height Checked (1.55m)': false,
      },
      guestPasses: [],
      restringJobs: [],
      lockers: [
        { id: 'l-1', lockerNumber: 'L-12', memberName: '', occupied: false },
      ],
      memberships: [],
      loans: [],
      lostItems: [],
      ledger: [],
    });
  });

  it('toggles and resets court lighting & AC session checklist', () => {
    useClubOpsStore.getState().toggleChecklistItem('Court LED Lights ON');
    expect(useClubOpsStore.getState().checklist['Court LED Lights ON']).toBe(true);
    useClubOpsStore.getState().resetChecklist();
    expect(useClubOpsStore.getState().checklist['Court LED Lights ON']).toBe(false);
  });

  it('logs guest passes and drop-in fees', () => {
    useClubOpsStore.getState().addGuestPass('Vikram', 'Rahul', 200);
    const passes = useClubOpsStore.getState().guestPasses;
    expect(passes).toHaveLength(1);
    expect(passes[0]?.guestName).toBe('Vikram');
    expect(passes[0]?.feeInr).toBe(200);
  });

  it('tracks racket restringing queue and advances status', () => {
    useClubOpsStore.getState().addRestringJob('Anu', 'Astrox 88D', 'BG65 Ti', 27);
    const job = useClubOpsStore.getState().restringJobs[0];
    expect(job?.status).toBe('QUEUED');
    if (job) {
      useClubOpsStore.getState().advanceRestringStatus(job.id);
      expect(useClubOpsStore.getState().restringJobs[0]?.status).toBe('STRINGING');
      useClubOpsStore.getState().advanceRestringStatus(job.id);
      expect(useClubOpsStore.getState().restringJobs[0]?.status).toBe('READY');
    }
  });

  it('assigns and releases club lockers', () => {
    useClubOpsStore.getState().assignLocker('L-12', 'Karthik');
    const locker = useClubOpsStore.getState().lockers[0];
    expect(locker?.occupied).toBe(true);
    expect(locker?.memberName).toBe('Karthik');
    if (locker) {
      useClubOpsStore.getState().releaseLocker(locker.id);
      expect(useClubOpsStore.getState().lockers[0]?.occupied).toBe(false);
    }
  });

  it('tracks club memberships, equipment loans, lost & found, and ledger entries', () => {
    useClubOpsStore.getState().addMembership('Deepa', 'ANNUAL', '2027-12-31');
    expect(useClubOpsStore.getState().memberships[0]?.plan).toBe('ANNUAL');

    useClubOpsStore.getState().addLoan('Arjun', 'Yonex Shoes');
    const loanId = useClubOpsStore.getState().loans[0]?.id;
    expect(useClubOpsStore.getState().loans[0]?.returned).toBe(false);
    if (loanId) {
      useClubOpsStore.getState().markLoanReturned(loanId);
      expect(useClubOpsStore.getState().loans[0]?.returned).toBe(true);
    }

    useClubOpsStore.getState().addLostItem('Blue Towel', 'Court 2');
    const lostId = useClubOpsStore.getState().lostItems[0]?.id;
    expect(useClubOpsStore.getState().lostItems[0]?.claimed).toBe(false);
    if (lostId) {
      useClubOpsStore.getState().claimLostItem(lostId);
      expect(useClubOpsStore.getState().lostItems[0]?.claimed).toBe(true);
    }

    useClubOpsStore.getState().addLedgerEntry('INCOME', 'Guest Pass', 500);
    useClubOpsStore.getState().addLedgerEntry('EXPENSE', 'Shuttle Tube', 320);
    expect(useClubOpsStore.getState().ledger).toHaveLength(2);
  });
});
