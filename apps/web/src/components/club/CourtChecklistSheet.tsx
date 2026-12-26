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
      </div>
    </BottomSheet>
  );
};
