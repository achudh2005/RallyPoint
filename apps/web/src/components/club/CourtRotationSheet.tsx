import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useCourtRotationStore } from '../../store/courtRotationStore.js';
import { useRankingStore } from '../../store/rankingStore.js';

export interface CourtRotationSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CourtRotationSheet: React.FC<CourtRotationSheetProps> = ({ isOpen, onClose }) => {
  const { courts, waitingQueue, addToQueue, assignNextFourToCourt, finishCourtMatch, removeFromQueue } = useCourtRotationStore();
  const { communityPlayers } = useRankingStore();
  const activeNames = communityPlayers.filter((p) => p.status !== 'ARCHIVED').map((p) => p.displayName);
  const [customName, setCustomName] = useState('');

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Court Rotation & Wait Queue">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="court-rotation-sheet">
        <div className="space-y-2">
          {courts.map((c) => (
            <div key={c.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm">{c.label}</span>
                <Badge variant={c.playersOnCourt.length > 0 ? 'warning' : 'success'} size="sm">
                  {c.playersOnCourt.length > 0 ? 'In Use' : 'Open'}
                </Badge>
              </div>
              {c.playersOnCourt.length > 0 ? (
                <>
                  <p className="text-neutral-500">{c.playersOnCourt.join(' • ')}</p>
                  <Button size="sm" variant="secondary" fullWidth onClick={() => finishCourtMatch(c.id, true)}>
                    Finish &amp; Rotate Players to Queue
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="primary" fullWidth disabled={waitingQueue.length === 0} onClick={() => assignNextFourToCourt(c.id)}>
                  Call Next {Math.min(4, waitingQueue.length)} from Queue
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase text-[10px] text-neutral-400">Waiting Queue ({waitingQueue.length})</span>
            <span className="text-[10px] text-neutral-400">Est. wait: ~{Math.ceil(waitingQueue.length / 4) * 12}m</span>
          </div>
          <div className="flex gap-2">
            <input type="text" value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Add player to queue..." className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]" />
            <Button size="sm" variant="primary" onClick={() => { if (!customName.trim()) return; addToQueue(customName.trim()); setCustomName(''); }}>
              Add
            </Button>
          </div>
          {activeNames.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {activeNames.map((n) => (
                <button key={n} type="button" onClick={() => addToQueue(n)} className="px-2 py-0.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[10px] font-semibold">
                  + {n}
                </button>
              ))}
            </div>
          )}
          <div className="space-y-1">
            {waitingQueue.map((name, idx) => (
              <div key={name} className="flex justify-between items-center py-0.5">
                <span>#{idx + 1} {name}</span>
                <button type="button" onClick={() => removeFromQueue(name)} className="text-rose-500 text-[10px]">Remove</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};
