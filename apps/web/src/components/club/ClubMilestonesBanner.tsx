import React from 'react';
import { useRankingStore } from '../../store/rankingStore.js';
import { Award } from 'lucide-react';

export const ClubMilestonesBanner: React.FC = () => {
  const { playerLeaderboards } = useRankingStore();
  const overall = playerLeaderboards.OVERALL || [];
  const milestonePlayer = overall.find((p) => [10, 25, 50, 100].includes(p.matchesPlayed));

  if (!milestonePlayer) return null;

  return (
    <div className="px-4 py-1" data-testid="club-milestones-banner">
      <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2.5 text-xs">
        <Award className="w-4 h-4 text-amber-500 shrink-0" />
        <p className="text-amber-800 dark:text-amber-200 font-semibold">
          🎉 Milestone: <strong>{milestonePlayer.name}</strong> reached {milestonePlayer.matchesPlayed} club matches!
        </p>
      </div>
    </div>
  );
};
