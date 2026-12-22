import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useRankingStore } from '../../store/rankingStore.js';
import { useSpecialModesStore } from '../../store/specialModesStore.js';

export interface SpecialModesSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModeTab = 'king' | 'roundrobin' | 'ladder' | 'practice' | 'cutthroat' | 'teamtie';

export const SpecialModesSheet: React.FC<SpecialModesSheetProps> = ({ isOpen, onClose }) => {
  const { communityPlayers } = useRankingStore();
  const activePlayers = communityPlayers.filter((p) => p.status !== 'ARCHIVED' && p.status !== 'HIDDEN');
  const {
    practiceBestStreak,
    updatePracticeBestStreak,
    ladder,
    initLadder,
    recordLadderResult,
    teamTieMatches,
    setTeamTieResult,
    resetTeamTie,
  } = useSpecialModesStore();

  const [tab, setTab] = useState<ModeTab>('king');

  // King of the Court (Feature 28)
  const [kingQueue, setKingQueue] = useState<string[]>(() => activePlayers.map((p) => p.id));
  React.useEffect(() => {
    if (kingQueue.length === 0 && activePlayers.length >= 2) {
      setKingQueue(activePlayers.map((p) => p.id));
    }
  }, [activePlayers.length]);

  const getPlayerName = (id: string) =>
    activePlayers.find((p) => p.id === id)?.displayName || id;

  // Practice Rally Mode (Feature 31)
  const [rallyCount, setRallyCount] = useState(0);

  // Three-Player Cutthroat (Feature 32)
  const [cutthroatScores, setCutthroatScores] = useState<[number, number, number]>([0, 0, 0]);
  const cutthroatPlayers = activePlayers.slice(0, 3);

  // Round-Robin Fun Mode (Feature 29)
  const [rrScores, setRrScores] = useState<Record<string, number>>({});

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Special Game Modes">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'king', label: 'King of Court' },
            { id: 'roundrobin', label: 'Round-Robin' },
            { id: 'ladder', label: 'Ladder' },
            { id: 'practice', label: 'Practice' },
            { id: 'cutthroat', label: 'Cutthroat' },
            { id: 'teamtie', label: 'Team Tie' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as ModeTab)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${
                tab === item.id
                  ? 'bg-emerald-500 text-white'
                  : 'bg-black/5 dark:bg-white/10 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* 28. King of the Court */}
        {tab === 'king' && (
          <div className="space-y-3" data-testid="mode-king-of-court">
            <p className="text-xs text-neutral-500">
              Winner stays on court; loser rotates to the back of the queue.
            </p>
            {kingQueue.length < 2 ? (
              <p className="text-xs text-amber-500">Add at least 2 players in the Players tab to play King of the Court.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-2">
                    <Badge variant="warning" size="sm">👑 King</Badge>
                    <p className="font-bold text-sm truncate">{getPlayerName(kingQueue[0]!)}</p>
                    <Button
                      size="sm"
                      variant="primary"
                      fullWidth
                      onClick={() => {
                        const [king, challenger, ...rest] = kingQueue;
                        if (king && challenger) setKingQueue([king, ...rest, challenger]);
                      }}
                    >
                      King Won
                    </Button>
                  </div>
                  <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-center space-y-2">
                    <Badge variant="neutral" size="sm">Challenger</Badge>
                    <p className="font-bold text-sm truncate">{getPlayerName(kingQueue[1]!)}</p>
                    <Button
                      size="sm"
                      variant="primary"
                      fullWidth
                      onClick={() => {
                        const [king, challenger, ...rest] = kingQueue;
                        if (king && challenger) setKingQueue([challenger, ...rest, king]);
                      }}
                    >
                      Challenger Won
                    </Button>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 text-xs space-y-1">
                  <span className="font-bold text-neutral-400 uppercase text-[10px]">Queue ({kingQueue.slice(2).length})</span>
                  {kingQueue.slice(2).length === 0 ? (
                    <p className="text-neutral-400">No waiting players</p>
                  ) : (
                    kingQueue.slice(2).map((id, i) => (
                      <div key={id} className="flex justify-between py-0.5">
                        <span>#{i + 1} {getPlayerName(id)}</span>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* 29. Round-Robin Fun Mode */}
        {tab === 'roundrobin' && (
          <div className="space-y-3" data-testid="mode-round-robin">
            <p className="text-xs text-neutral-500">
              Rotating social play: everyone partners with everyone and individual points are tallied.
            </p>
            {activePlayers.length < 4 ? (
              <p className="text-xs text-amber-500">Add at least 4 players to generate rotating doubles pairs.</p>
            ) : (
              <div className="space-y-2">
                {activePlayers.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs">
                    <span className="font-semibold">{p.displayName}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-500">{rrScores[p.id] || 0} pts</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setRrScores((s) => ({ ...s, [p.id]: (s[p.id] || 0) + 1 }))}
                      >
                        +1
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 30. Challenge Ladder */}
        {tab === 'ladder' && (
          <div className="space-y-3" data-testid="mode-ladder">
            <div className="flex items-center justify-between">
              <p className="text-xs text-neutral-500">Beat a higher-ranked player to climb the ladder.</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => initLadder(activePlayers.map((p) => ({ id: p.id, name: p.displayName })))}
              >
                Sync Players
              </Button>
            </div>
            {ladder.length === 0 ? (
              <p className="text-xs text-neutral-400">Tap Sync Players to initialize the ladder.</p>
            ) : (
              <div className="space-y-1.5">
                {ladder.map((entry, idx) => (
                  <div key={entry.playerId} className="flex items-center justify-between p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-500 w-5">#{entry.rank}</span>
                      <span className="font-semibold">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-neutral-400">{entry.wins}W-{entry.losses}L</span>
                      {idx > 0 && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => recordLadderResult(entry.playerId, ladder[idx - 1]!.playerId)}
                        >
                          Beat #{idx}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 31. Practice Rally Mode */}
        {tab === 'practice' && (
          <div className="space-y-4 text-center" data-testid="mode-practice-rally">
            <p className="text-xs text-neutral-500">
              Count consecutive shots without scoring. Personal best: <strong>{practiceBestStreak} shots</strong>
            </p>
            <div className="text-5xl font-black font-mono text-emerald-500 py-2">
              {rallyCount}
            </div>
            <div className="flex gap-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => {
                  const next = rallyCount + 1;
                  setRallyCount(next);
                  updatePracticeBestStreak(next);
                }}
              >
                +1 Shot
              </Button>
              <Button variant="secondary" size="lg" onClick={() => setRallyCount(0)}>
                Reset
              </Button>
            </div>
          </div>
        )}

        {/* 32. Three-Player Cutthroat */}
        {tab === 'cutthroat' && (
          <div className="space-y-3" data-testid="mode-cutthroat">
            <p className="text-xs text-neutral-500">
              3-player cutthroat: server plays against the other two; each player keeps an individual score.
            </p>
            {cutthroatPlayers.length < 3 ? (
              <p className="text-xs text-amber-500">Add at least 3 players in the Players tab.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {cutthroatPlayers.map((p, i) => (
                  <div key={p.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 text-center space-y-2">
                    <p className="text-xs font-bold truncate">{p.displayName}</p>
                    <p className="text-2xl font-black font-mono">{cutthroatScores[i]}</p>
                    <Button
                      size="sm"
                      variant="primary"
                      fullWidth
                      onClick={() =>
                        setCutthroatScores((prev) => {
                          const next: [number, number, number] = [...prev] as [number, number, number];
                          next[i] = (next[i] || 0) + 1;
                          return next;
                        })
                      }
                    >
                      +1
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 39. Team Tie Format (Thomas / Uber style) */}
        {tab === 'teamtie' && (
          <div className="space-y-3" data-testid="mode-team-tie">
            <div className="flex items-center justify-between">
              <p className="text-xs text-neutral-500">Best-of-5 Team Tie (MS1, WS1, MD1, WD1, XD1)</p>
              <Button size="sm" variant="secondary" onClick={resetTeamTie}>Reset</Button>
            </div>
            <div className="text-center font-bold text-sm py-1">
              Club A ({teamTieMatches.filter((m) => m.winnerSide === 'A').length}) — ({teamTieMatches.filter((m) => m.winnerSide === 'B').length}) Club B
            </div>
            <div className="space-y-2">
              {teamTieMatches.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs">
                  <span className="font-bold w-10">{m.label}</span>
                  <span className="text-neutral-400">{m.winnerSide ? `Side ${m.winnerSide} Won` : 'Pending'}</span>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant={m.winnerSide === 'A' ? 'primary' : 'secondary'} onClick={() => setTeamTieResult(m.id, 'A', '2-0')}>
                      A Won
                    </Button>
                    <Button size="sm" variant={m.winnerSide === 'B' ? 'primary' : 'secondary'} onClick={() => setTeamTieResult(m.id, 'B', '0-2')}>
                      B Won
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
