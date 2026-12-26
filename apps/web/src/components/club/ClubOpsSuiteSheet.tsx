import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useClubOpsStore } from '../../store/clubOpsStore.js';
import { useRankingStore } from '../../store/rankingStore.js';

export interface ClubOpsSuiteSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClubOpsSuiteSheet: React.FC<ClubOpsSuiteSheetProps> = ({ isOpen, onClose }) => {
  const ops = useClubOpsStore();
  const { playerLeaderboards } = useRankingStore();
  const streakLeaders = [...(playerLeaderboards.OVERALL || [])]
    .sort((a, b) => (b.stats.longestWinStreak || 0) - (a.stats.longestWinStreak || 0))
    .slice(0, 5);
  const [guestName, setGuestName] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [guestFee, setGuestFee] = useState(150);
  const [restringPlayer, setRestringPlayer] = useState('');
  const [restringRacket, setRestringRacket] = useState('');
  const [restringTension, setRestringTension] = useState(26);
  const [lockerMember, setLockerMember] = useState('');
  const [memName, setMemName] = useState('');
  const [memPlan, setMemPlan] = useState<'MONTHLY' | 'QUARTERLY' | 'ANNUAL'>('MONTHLY');
  const [memExpiry, setMemExpiry] = useState('2027-01-31');
  const [loanBorrower, setLoanBorrower] = useState('');
  const [loanItem, setLoanItem] = useState('Loaner Racket');
  const [lostDesc, setLostDesc] = useState('');
  const [lostWhere, setLostWhere] = useState('Court 1');
  const [ledgerType, setLedgerType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [ledgerLabel, setLedgerLabel] = useState('');
  const [ledgerAmount, setLedgerAmount] = useState(500);

  const totalIncome = ops.ledger.filter((e) => e.type === 'INCOME').reduce((s, e) => s + e.amountInr, 0);
  const totalExpense = ops.ledger.filter((e) => e.type === 'EXPENSE').reduce((s, e) => s + e.amountInr, 0);
  const netBalance = totalIncome - totalExpense;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Club Operations & Desk">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="club-ops-suite-sheet">
        {/* Guest Pass & Drop-In Fee Log */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Guest Pass &amp; Drop-In Log</span>
          <div className="grid grid-cols-3 gap-1.5">
            <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Guest name" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="text" value={sponsorName} onChange={(e) => setSponsorName(e.target.value)} placeholder="Sponsor" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="number" value={guestFee} onChange={(e) => setGuestFee(Number(e.target.value) || 0)} className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono" />
          </div>
          <Button
            size="sm"
            variant="primary"
            fullWidth
            onClick={() => {
              if (!guestName.trim()) return;
              ops.addGuestPass(guestName.trim(), sponsorName.trim() || 'Club', guestFee);
              setGuestName('');
              setSponsorName('');
            }}
          >
            Issue Guest Pass (₹{guestFee})
          </Button>
          {ops.guestPasses.slice(0, 4).map((g) => (
            <div key={g.id} className="flex justify-between items-center py-1 border-b border-black/5 dark:border-white/5 last:border-0">
              <span>{g.guestName} (via {g.sponsorName}) • {g.date}</span>
              <Badge variant="success" size="sm">₹{g.feeInr}</Badge>
            </div>
          ))}
        </div>

        {/* Racket Restringing Queue & Tension Tracker (3/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Racket Restringing Queue</span>
          <div className="grid grid-cols-3 gap-1.5">
            <input type="text" value={restringPlayer} onChange={(e) => setRestringPlayer(e.target.value)} placeholder="Member" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="text" value={restringRacket} onChange={(e) => setRestringRacket(e.target.value)} placeholder="Racket" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="number" value={restringTension} onChange={(e) => setRestringTension(Number(e.target.value) || 24)} className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono" />
          </div>
          <Button
            size="sm"
            variant="secondary"
            fullWidth
            onClick={() => {
              if (!restringPlayer.trim()) return;
              ops.addRestringJob(restringPlayer.trim(), restringRacket.trim() || 'Racket', 'BG-80', restringTension);
              setRestringPlayer('');
              setRestringRacket('');
            }}
          >
            Add Restring Job ({restringTension} lbs)
          </Button>
          {ops.restringJobs.slice(0, 4).map((j) => (
            <div key={j.id} className="flex justify-between items-center py-1 border-b border-black/5 dark:border-white/5 last:border-0">
              <span>{j.playerName} • {j.racket} ({j.tensionLbs} lbs)</span>
              <button type="button" onClick={() => ops.advanceRestringStatus(j.id)} className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600">
                {j.status}
              </button>
            </div>
          ))}
        </div>

        {/* Monthly Win-Streak Leaderboard (6/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Club Win-Streak Leaders</span>
          {streakLeaders.length === 0 ? (
            <p className="text-neutral-400">Play matches to populate club win-streak leaders.</p>
          ) : (
            streakLeaders.map((p, idx) => (
              <div key={p.id} className="flex justify-between items-center py-1">
                <span>#{idx + 1} {p.name}</span>
                <Badge variant="warning" size="sm">🔥 {p.stats.longestWinStreak || 0} Streak</Badge>
              </div>
            ))
          )}
        </div>

        {/* Club Locker & Kit Storage Assignment (8/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Club Lockers</span>
          <input type="text" value={lockerMember} onChange={(e) => setLockerMember(e.target.value)} placeholder="Member name for locker..." className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
          {ops.lockers.map((lk) => (
            <div key={lk.id} className="flex justify-between items-center py-1">
              <span>{lk.lockerNumber} • {lk.occupied ? lk.memberName : 'Available'}</span>
              {lk.occupied ? (
                <Button size="sm" variant="secondary" onClick={() => ops.releaseLocker(lk.id)}>Release</Button>
              ) : (
                <Button size="sm" variant="primary" onClick={() => { if (!lockerMember.trim()) return; ops.assignLocker(lk.lockerNumber, lockerMember.trim()); setLockerMember(''); }}>
                  Assign
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Club Membership Expiry & Renewal Alerts (11/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Memberships &amp; Renewals</span>
          <div className="grid grid-cols-3 gap-1.5">
            <input type="text" value={memName} onChange={(e) => setMemName(e.target.value)} placeholder="Member" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <select value={memPlan} onChange={(e) => setMemPlan(e.target.value as any)} className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]">
              <option value="MONTHLY">Monthly</option>
              <option value="QUARTERLY">Quarterly</option>
              <option value="ANNUAL">Annual</option>
            </select>
            <input type="date" value={memExpiry} onChange={(e) => setMemExpiry(e.target.value)} className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
          </div>
          <Button size="sm" variant="primary" fullWidth onClick={() => { if (!memName.trim()) return; ops.addMembership(memName.trim(), memPlan, memExpiry); setMemName(''); }}>
            Add Membership
          </Button>
          {ops.memberships.slice(0, 4).map((m) => (
            <div key={m.id} className="flex justify-between items-center py-1">
              <span>{m.memberName} ({m.plan})</span>
              <Badge variant="neutral" size="sm">Exp: {m.expiresOn}</Badge>
            </div>
          ))}
        </div>

        {/* Club Equipment Loan & Return Log (15/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Equipment Loans</span>
          <div className="grid grid-cols-2 gap-1.5">
            <input type="text" value={loanBorrower} onChange={(e) => setLoanBorrower(e.target.value)} placeholder="Borrower" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="text" value={loanItem} onChange={(e) => setLoanItem(e.target.value)} placeholder="Item" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
          </div>
          <Button size="sm" variant="secondary" fullWidth onClick={() => { if (!loanBorrower.trim()) return; ops.addLoan(loanBorrower.trim(), loanItem.trim() || 'Racket'); setLoanBorrower(''); }}>
            Log Equipment Loan
          </Button>
          {ops.loans.slice(0, 4).map((ln) => (
            <div key={ln.id} className="flex justify-between items-center py-1">
              <span>{ln.borrower} • {ln.item}</span>
              {ln.returned ? (
                <Badge variant="success" size="sm">Returned</Badge>
              ) : (
                <Button size="sm" variant="primary" onClick={() => ops.markLoanReturned(ln.id)}>Return</Button>
              )}
            </div>
          ))}
        </div>

        {/* Club Lost & Found Item Board */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2" data-testid="lost-found-section">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Lost &amp; Found Board</span>
          <div className="grid grid-cols-2 gap-1.5">
            <input type="text" value={lostDesc} onChange={(e) => setLostDesc(e.target.value)} placeholder="Item description" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="text" value={lostWhere} onChange={(e) => setLostWhere(e.target.value)} placeholder="Found at (e.g. Court 1)" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
          </div>
          <Button
            size="sm"
            variant="secondary"
            fullWidth
            onClick={() => {
              if (!lostDesc.trim()) return;
              ops.addLostItem(lostDesc.trim(), lostWhere.trim() || 'Club');
              setLostDesc('');
            }}
          >
            Log Found Item
          </Button>
          {ops.lostItems.slice(0, 5).map((item) => (
            <div key={item.id} className="flex justify-between items-center py-1">
              <span>{item.description} • {item.foundAt}</span>
              {item.claimed ? (
                <Badge variant="success" size="sm">Claimed</Badge>
              ) : (
                <Button size="sm" variant="primary" onClick={() => ops.claimLostItem(item.id)}>Claim</Button>
              )}
            </div>
          ))}
        </div>

        {/* Club Expense & Shuttle Budget Ledger */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2" data-testid="club-ledger-section">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase text-[10px] text-neutral-400">Club Shuttle &amp; Expense Ledger</span>
            <Badge variant={netBalance >= 0 ? 'success' : 'warning'} size="sm">
              Net: ₹{netBalance}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold">
              Income: ₹{totalIncome}
            </div>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-300 font-semibold">
              Expenses: ₹{totalExpense}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <select
              value={ledgerType}
              onChange={(e) => setLedgerType(e.target.value as 'INCOME' | 'EXPENSE')}
              className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
            <input type="text" value={ledgerLabel} onChange={(e) => setLedgerLabel(e.target.value)} placeholder="Shuttle tube / Fee" className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <input type="number" value={ledgerAmount} onChange={(e) => setLedgerAmount(Number(e.target.value) || 0)} className="px-2 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono" />
          </div>
          <Button
            size="sm"
            variant="primary"
            fullWidth
            onClick={() => {
              if (!ledgerLabel.trim() || ledgerAmount <= 0) return;
              ops.addLedgerEntry(ledgerType, ledgerLabel.trim(), ledgerAmount);
              setLedgerLabel('');
            }}
          >
            Record Ledger Entry
          </Button>
          {ops.ledger.slice(0, 5).map((entry) => (
            <div key={entry.id} className="flex justify-between items-center py-1">
              <span>{entry.label} ({entry.date})</span>
              <span className={entry.type === 'INCOME' ? 'text-emerald-600 font-mono font-bold' : 'text-rose-500 font-mono font-bold'}>
                {entry.type === 'INCOME' ? '+' : '-'}₹{entry.amountInr}
              </span>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
};
