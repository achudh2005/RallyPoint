import React from 'react';
import { BottomSheet, Badge } from '@rallypoint/ui';
import { useRankingStore } from '../../store/rankingStore.js';
import { useClubPlayerStore } from '../../store/clubPlayerStore.js';

export interface PairSynergySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PairSynergySheet: React.FC<PairSynergySheetProps> = ({ isOpen, onClose }) => {
  const { teamLeaderboards, communityPlayers } = useRankingStore();
  const { getProfile } = useClubPlayerStore();
  const teams = teamLeaderboards.OVERALL_TEAM || [];
  const activePlayers = communityPlayers.filter((p) => p.status !== 'ARCHIVED');
  const leftHanders = activePlayers.filter((p) => getProfile(p.id).dominantHand === 'LEFT');
  const rightHanders = activePlayers.filter((p) => getProfile(p.id).dominantHand === 'RIGHT');

  const balancedSplit =
    activePlayers.length >= 4
      ? `${activePlayers[0]!.displayName} & ${activePlayers[3]!.displayName} vs ${activePlayers[1]!.displayName} & ${activePlayers[2]!.displayName}`
      : 'Need at least 4 active club players to suggest balanced 2v2 pairs.';

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Doubles Pair Synergy Recommender">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="pair-synergy-sheet">
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
          <span className="font-bold text-emerald-700 dark:text-emerald-300 uppercase text-[10px]">
            Suggested Fair 2v2 Split
          </span>
          <p className="font-bold text-sm">{balancedSplit}</p>
        </div>

        {/* Left + Right Handedness Pairing Advisor (7/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Left + Right Forehand Center Pairing</span>
          <p className="text-neutral-600 dark:text-neutral-300">
            {leftHanders.length > 0 && rightHanders.length > 0
              ? `Optimal L+R Pair: ${leftHanders[0]!.displayName} (Left) + ${rightHanders[0]!.displayName} (Right)`
              : `Active roster: ${rightHanders.length} Right-handed, ${leftHanders.length} Left-handed`}
          </p>
        </div>

        <div className="space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Historical Pair Synergy</span>
          {teams.length === 0 ? (
            <p className="text-neutral-400">Play doubles matches to unlock pair win-rate synergy rankings.</p>
          ) : (
            teams.slice(0, 8).map((t) => (
              <div key={t.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-[10px] text-neutral-400">{t.stats.wins}W-{t.stats.losses}L • {t.matchesPlayed} matches</p>
                </div>
                <Badge variant="accent" size="sm">{t.stats.winRate.toFixed(0)}% Win</Badge>
              </div>
            ))
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
