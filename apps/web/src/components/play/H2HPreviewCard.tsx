import React from 'react';
import { useRankingStore } from '../../store/rankingStore.js';
import { Swords } from 'lucide-react';

export interface H2HPreviewCardProps {
  sideAPlayerIds: string[];
  sideBPlayerIds: string[];
  sideAName: string;
  sideBName: string;
}

export const H2HPreviewCard: React.FC<H2HPreviewCardProps> = ({
  sideAPlayerIds,
  sideBPlayerIds,
  sideAName,
  sideBName,
}) => {
  const { matches } = useRankingStore();

  let winsA = 0;
  let winsB = 0;

  for (const m of matches) {
    const aSet = new Set(m.participants.filter((p) => p.side === 'A').map((p) => p.playerId));
    const bSet = new Set(m.participants.filter((p) => p.side === 'B').map((p) => p.playerId));
    const aInA = sideAPlayerIds.every((id) => aSet.has(id)) && sideBPlayerIds.every((id) => bSet.has(id));
    const aInB = sideAPlayerIds.every((id) => bSet.has(id)) && sideBPlayerIds.every((id) => aSet.has(id));
    if (aInA) {
      if (m.winnerSide === 'A') winsA++;
      else if (m.winnerSide === 'B') winsB++;
    } else if (aInB) {
      if (m.winnerSide === 'B') winsA++;
      else if (m.winnerSide === 'A') winsB++;
    }
  }

  return (
    <div
      data-testid="h2h-preview-card"
      className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-between text-xs"
    >
      <div className="flex items-center gap-2">
        <Swords className="w-4 h-4 text-emerald-500 shrink-0" />
        <div>
          <p className="font-bold">Head-to-Head</p>
          <p className="text-[11px] text-neutral-400">
            {winsA + winsB === 0
              ? 'First time meeting!'
              : `${winsA > winsB ? sideAName : winsB > winsA ? sideBName : 'Tied'} (${winsA}–${winsB})`}
          </p>
        </div>
      </div>
      <span className="font-mono font-black text-sm text-emerald-500">
        {winsA}–{winsB}
      </span>
    </div>
  );
};
