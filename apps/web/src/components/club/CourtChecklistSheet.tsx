import React from 'react';
import { BottomSheet, Button } from '@rallypoint/ui';
import { useClubOpsStore } from '../../store/clubOpsStore.js';

export interface CourtChecklistSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CourtChecklistSheet: React.FC<CourtChecklistSheetProps> = ({ isOpen, onClose }) => {
  const { checklist, toggleChecklistItem, resetChecklist } = useClubOpsStore();
  const entries = Object.entries(checklist);
  const doneCount = entries.filter(([, v]) => v).length;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Court Session Checklist">
      <div className="space-y-3 pt-1 pb-6 text-xs" data-testid="court-checklist-sheet">
        <div className="flex justify-between items-center p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="font-bold text-emerald-700 dark:text-emerald-300">
            Ready Status: {doneCount} / {entries.length}
          </span>
          <Button size="sm" variant="secondary" onClick={resetChecklist}>Reset</Button>
        </div>
        <div className="space-y-2">
          {entries.map(([key, val]) => (
            <label key={key} className="flex items-center justify-between p-3 rounded-2xl bg-black/5 dark:bg-white/5 cursor-pointer">
              <span className="font-semibold">{key}</span>
              <input type="checkbox" checked={val} onChange={() => toggleChecklistItem(key)} className="w-4 h-4 accent-emerald-500" />
            </label>
          ))}
        </div>

        {/* Net Height & Court Calibration Quick-Guide (12/25) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1 text-[11px] text-neutral-500">
          <p className="font-bold text-neutral-700 dark:text-neutral-200">BWF Court &amp; Net Specs</p>
          <p>• Net at posts: <strong>1.55m (5 ft 1 in)</strong> • Net at center: <strong>1.524m (5 ft)</strong></p>
          <p>• Court size: <strong>13.4m × 6.1m</strong> (Doubles) • <strong>5.18m</strong> width (Singles)</p>
        </div>

        {/* Club Rules & Etiquette Poster (24/25) */}
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-1 text-[11px]" data-testid="club-etiquette-poster">
          <p className="font-bold text-amber-700 dark:text-amber-300 uppercase text-[10px]">Club Rules &amp; Court Etiquette</p>
          <p>• Wear non-marking indoor badminton shoes only on wooden/synthetic mats.</p>
          <p>• Wait behind the baseline until an adjacent rally finishes before crossing.</p>
          <p>• Call lines honestly; replay a let if both sides are unsure.</p>
          <p>• Rotate courts fairly after each completed game during peak hours.</p>
        </div>
      </div>
    </BottomSheet>
  );
};
