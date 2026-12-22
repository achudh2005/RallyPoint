import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useRankingStore } from '../../store/rankingStore.js';
import { useClubPlayerStore } from '../../store/clubPlayerStore.js';
import {
  useClubMatchmakingStore,
  computeSkillCompatibility,
  computeStyleCompatibility,
} from '../../store/clubMatchmakingStore.js';
import { Users, Send, ShieldAlert } from 'lucide-react';

export interface ClubMatchmakingSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClubMatchmakingSheet: React.FC<ClubMatchmakingSheetProps> = ({ isOpen, onClose }) => {
  const { communityPlayers } = useRankingStore();
  const activePlayers = communityPlayers.filter((p) => p.status !== 'ARCHIVED');
  const clubPlayers = useClubPlayerStore();
  const mm = useClubMatchmakingStore();

  const [tab, setTab] = useState<'discover' | 'invites' | 'queue' | 'rooms'>('discover');
  const [skillFilter, setSkillFilter] = useState<'ALL' | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'PRO'>('ALL');
  const [matchType, setMatchType] = useState<'SINGLES' | 'DOUBLES' | 'MIXED' | 'PRACTICE'>('DOUBLES');
  const [roomName, setRoomName] = useState('');

  const selfId = activePlayers[0]?.id || 'self';
  const selfProfile = clubPlayers.getProfile(selfId);

  const candidates = activePlayers
    .filter((p) => p.id !== selfId && !mm.blockedIds.includes(p.id))
    .filter((p) => skillFilter === 'ALL' || clubPlayers.getProfile(p.id).skillLevel === skillFilter);

  const totalInvites = mm.invitations.length;
  const acceptedInvites = mm.invitations.filter((i) => i.status === 'ACCEPTED').length;
  const successRate = totalInvites > 0 ? Math.round((acceptedInvites / totalInvites) * 100) : 0;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Club Matchmaking & Invites (51–99)">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="club-matchmaking-sheet">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'discover', label: 'Find Players' },
            { id: 'invites', label: `Invites (${mm.invitations.length})` },
            { id: 'queue', label: `Queue (${mm.queueIds.length})` },
            { id: 'rooms', label: `Rooms (${mm.rooms.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`px-3 py-1.5 rounded-full font-bold shrink-0 ${
                tab === t.id ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10 text-neutral-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Discovery, Compatibility & Invitations */}
        {tab === 'discover' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value as any)} className="px-2.5 py-2 rounded-xl bg-black/5 dark:bg-white/10">
                <option value="ALL">All Skill Levels</option>
                <option value="BEGINNER">Beginner-Friendly</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="PRO">Pro</option>
              </select>
              <select value={matchType} onChange={(e) => setMatchType(e.target.value as any)} className="px-2.5 py-2 rounded-xl bg-black/5 dark:bg-white/10">
                <option value="DOUBLES">Doubles Finder</option>
                <option value="SINGLES">Singles Finder</option>
                <option value="MIXED">Mixed Doubles</option>
                <option value="PRACTICE">Practice Partner</option>
              </select>
            </div>

            {candidates.length === 0 ? (
              <p className="text-neutral-400">Add more club members in the Players tab to discover partners &amp; opponents.</p>
            ) : (
              candidates.map((p) => {
                const prof = clubPlayers.getProfile(p.id);
                const skillMatch = computeSkillCompatibility(selfProfile.skillLevel, prof.skillLevel);
                const styleMatch = computeStyleCompatibility(selfProfile.playingStyle, prof.playingStyle);
                return (
                  <div key={p.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-sm">{p.displayName}</p>
                        <p className="text-[10px] text-neutral-400">
                          {prof.skillLevel} • {prof.playingStyle} • Skill {skillMatch}% • Style {styleMatch}%
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="primary"
                        leadingIcon={<Send className="w-3 h-3" />}
                        onClick={() =>
                          mm.sendInvitation({
                            fromPlayerId: selfId,
                            toPlayerId: p.id,
                            matchType,
                            proposedTime: 'Today 6:30 PM',
                            courtName: 'Our Club - Court 1',
                            isChallenge: false,
                          })
                        }
                      >
                        Invite
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => mm.toggleFollow(p.id)} className="text-[10px] text-emerald-500 font-semibold">
                        {mm.followingIds.includes(p.id) ? 'Following' : '+ Follow'}
                      </button>
                      <button type="button" onClick={() => mm.blockPlayer(p.id)} className="text-[10px] text-rose-500 font-semibold flex items-center gap-0.5">
                        <ShieldAlert className="w-3 h-3" /> Block
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Invitations & Challenges (61-80, 99) */}
        {tab === 'invites' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 flex justify-between">
              <span>Matchmaking Acceptance Rate</span>
              <span className="font-mono font-bold text-emerald-500">{successRate}% ({acceptedInvites}/{totalInvites})</span>
            </div>
            {mm.invitations.map((inv) => {
              const targetName = activePlayers.find((p) => p.id === inv.toPlayerId)?.displayName || inv.toPlayerId;
              return (
                <div key={inv.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold">{inv.matchType} vs {targetName}</span>
                    <Badge variant={inv.status === 'ACCEPTED' ? 'success' : inv.status === 'REJECTED' ? 'warning' : 'neutral'} size="sm">
                      {inv.status}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-neutral-400">{inv.courtName} • {inv.proposedTime}</p>
                  {inv.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="primary" onClick={() => mm.respondInvitation(inv.id, 'ACCEPTED')}>Accept</Button>
                      <Button size="sm" variant="secondary" onClick={() => mm.respondInvitation(inv.id, 'REJECTED', 'Busy')}>Decline</Button>
                      <Button size="sm" variant="secondary" onClick={() => mm.respondInvitation(inv.id, 'CANCELLED')}>Cancel</Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Waitlist & Queue System (81, 82) */}
        {tab === 'queue' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <Button size="sm" variant="primary" fullWidth onClick={() => mm.joinQueue(selfId)}>Join Court Queue</Button>
              <Button size="sm" variant="secondary" fullWidth onClick={() => mm.joinWaitlist(selfId)}>Join Waitlist</Button>
            </div>
            <p className="text-neutral-400">In Queue: {mm.queueIds.length} • Waitlist: {mm.waitlistIds.length}</p>
          </div>
        )}

        {/* Private & Public Matchmaking Rooms (83, 84) */}
        {tab === 'rooms' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input type="text" value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="Room name..." className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10" />
              <Button size="sm" variant="primary" onClick={() => { if (!roomName.trim()) return; mm.createRoom(roomName.trim(), true, selfId); setRoomName(''); }}>
                <Users className="w-3.5 h-3.5" />
              </Button>
            </div>
            {mm.rooms.map((r) => (
              <div key={r.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                <div>
                  <p className="font-bold">{r.name}</p>
                  <p className="text-[10px] text-neutral-400">Code: {r.inviteCode}</p>
                </div>
                <Badge variant="neutral" size="sm">{r.isPrivate ? 'Private' : 'Public'}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
