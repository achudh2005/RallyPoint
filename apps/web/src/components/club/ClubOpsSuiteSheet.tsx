import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useClubOpsStore } from '../../store/clubOpsStore.js';

export interface ClubOpsSuiteSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClubOpsSuiteSheet: React.FC<ClubOpsSuiteSheetProps> = ({ isOpen, onClose }) => {
  const ops = useClubOpsStore();
  const [guestName, setGuestName] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [guestFee, setGuestFee] = useState(150);
  const [restringPlayer, setRestringPlayer] = useState('');
  const [restringRacket, setRestringRacket] = useState('');
  const [restringTension, setRestringTension] = useState(26);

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
      </div>
    </BottomSheet>
  );
};
