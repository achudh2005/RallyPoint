import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useCommunityHubStore } from '../../store/communityHubStore.js';
import { useRankingStore } from '../../store/rankingStore.js';
import { Trophy, Users, MapPin } from 'lucide-react';

export interface CommunityHubSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommunityHubSheet: React.FC<CommunityHubSheetProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<'tournaments' | 'clubs' | 'courts'>('tournaments');
  const hub = useCommunityHubStore();
  const { communityPlayers } = useRankingStore();
  const activeNames = communityPlayers.filter((p) => p.status !== 'ARCHIVED').map((p) => p.displayName);

  const [tourName, setTourName] = useState('');
  const [tourFormat, setTourFormat] = useState<'KNOCKOUT' | 'DOUBLE_ELIM' | 'ROUND_ROBIN' | 'SWISS'>('SWISS');
  const [clubName, setClubName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [chatInput, setChatInput] = useState('');

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Tournaments, Clubs & Courts">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="community-hub-sheet">
        <div className="flex gap-1.5">
          {[
            { id: 'tournaments', label: 'Tournaments', icon: <Trophy className="w-3.5 h-3.5" /> },
            { id: 'clubs', label: 'Clubs', icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'courts', label: 'Courts & UPI', icon: <MapPin className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`flex-1 py-2 px-2 rounded-xl font-bold flex items-center justify-center gap-1 ${
                tab === t.id ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10 text-neutral-500'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Phase 11: Tournaments & Brackets (201-220) */}
        {tab === 'tournaments' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={tourName}
                onChange={(e) => setTourName(e.target.value)}
                placeholder="Tournament name..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
              />
              <select
                value={tourFormat}
                onChange={(e) => setTourFormat(e.target.value as any)}
                className="px-2 py-2 rounded-xl bg-black/5 dark:bg-white/10"
              >
                <option value="SWISS">Swiss</option>
                <option value="KNOCKOUT">Knockout</option>
                <option value="DOUBLE_ELIM">Double Elim</option>
                <option value="ROUND_ROBIN">Round Robin</option>
              </select>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const name = tourName.trim() || `Club Open ${hub.tournaments.length + 1}`;
                  hub.createTournament(name, tourFormat, activeNames.length ? activeNames : ['Player 1', 'Player 2', 'Player 3', 'Player 4']);
                  setTourName('');
                }}
              >
                Create
              </Button>
            </div>

            {hub.tournaments.map((t) => (
              <div key={t.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm">{t.name}</span>
                  <Badge variant="accent" size="sm">{t.format}</Badge>
                </div>
                <div className="space-y-1">
                  {t.players.map((p) => (
                    <div key={p.name} className="flex items-center justify-between py-1 border-b border-black/5 dark:border-white/5 last:border-0">
                      <span>#{p.seed} {p.name} • {p.court} ({p.referee})</span>
                      <button
                        type="button"
                        onClick={() => hub.toggleEntryFeePaid(t.id, p.name)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.paid ? 'bg-emerald-500/20 text-emerald-600' : 'bg-amber-500/20 text-amber-600'
                        }`}
                      >
                        {p.paid ? 'Fee Paid' : 'Mark Paid'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Phase 12: Clubs, Teams & Community (221-240) */}
        {tab === 'clubs' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="New club name..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  if (!clubName.trim()) return;
                  hub.createClub(clubName.trim(), activeNames[0] || 'Captain');
                  setClubName('');
                }}
              >
                Create Club
              </Button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Invite code..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 uppercase"
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  hub.joinClubByCode(joinCode, activeNames[1] || 'Member');
                  setJoinCode('');
                }}
              >
                Join
              </Button>
            </div>

            {hub.clubs.map((c) => (
              <div key={c.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm">{c.name}</span>
                  <Badge variant="neutral" size="sm">Code: {c.inviteCode}</Badge>
                </div>
                <div className="flex justify-between text-[11px] text-neutral-400">
                  <span>Shuttles: {c.shuttlesInStock}</span>
                  <span>Treasury: ₹{c.treasuryBalance}</span>
                  <button type="button" onClick={() => hub.adjustShuttleStock(c.id, -1)} className="text-emerald-500 font-bold">
                    -1 Shuttle
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Club chat..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (!chatInput.trim()) return;
                      hub.addClubChat(c.id, activeNames[0] || 'You', chatInput.trim());
                      setChatInput('');
                    }}
                  >
                    Send
                  </Button>
                </div>
                {c.chatMessages.slice(0, 2).map((m) => (
                  <p key={m.id} className="text-[11px] text-neutral-500"><strong>{m.sender}:</strong> {m.text}</p>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Phase 13: Court & Venue Booking (241-260) */}
        {tab === 'courts' && (
          <div className="space-y-3">
            {hub.courts.map((c) => (
              <div key={c.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold">{c.venueName} • {c.courtName}</p>
                    <p className="text-[11px] text-neutral-400">{c.timeSlot} • ₹{c.priceInr} (₹{Math.round(c.priceInr / c.splitCount)}/player)</p>
                  </div>
                  {c.bookedBy ? (
                    <Badge variant="success" size="sm">Booked</Badge>
                  ) : (
                    <Button size="sm" variant="primary" onClick={() => hub.bookCourtSlot(c.id, activeNames[0] || 'Player', 4)}>
                      Book UPI
                    </Button>
                  )}
                </div>
                <div className="flex justify-between items-center text-[10px] text-neutral-400">
                  <span>{c.facilities.join(' • ')}</span>
                  <button type="button" onClick={() => hub.joinWaitlist(c.id)} className="text-blue-500 font-semibold">
                    Waitlist ({c.waitlistCount})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
