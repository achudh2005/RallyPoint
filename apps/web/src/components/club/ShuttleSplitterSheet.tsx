import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useShuttleCostStore, computeShuttleSplit } from '../../store/shuttleCostStore.js';
import { useRankingStore } from '../../store/rankingStore.js';

export interface ShuttleSplitterSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShuttleSplitterSheet: React.FC<ShuttleSplitterSheetProps> = ({ isOpen, onClose }) => {
  const { communityPlayers } = useRankingStore();
  const activeNames = communityPlayers.filter((p) => p.status !== 'ARCHIVED').map((p) => p.displayName);
  const { sessions, createSplitSession, togglePlayerPaid } = useShuttleCostStore();

  const [tubesUsed, setTubesUsed] = useState(1);
  const [pricePerTube, setPricePerTube] = useState(1800);
  const [selectedNames, setSelectedNames] = useState<string[]>(activeNames.slice(0, 4));

  const preview = computeShuttleSplit(tubesUsed, pricePerTube, selectedNames.length || 4);

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Shuttlecock Cost & Tube Splitter">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="shuttle-splitter-sheet">
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[10px] text-neutral-400">Tubes Used</span>
              <input type="number" min={1} value={tubesUsed} onChange={(e) => setTubesUsed(Math.max(1, Number(e.target.value) || 1))} className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono font-bold" />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-neutral-400">Price / Tube (₹)</span>
              <input type="number" min={0} value={pricePerTube} onChange={(e) => setPricePerTube(Math.max(0, Number(e.target.value) || 0))} className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono font-bold" />
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(activeNames.length ? activeNames : ['Player 1', 'Player 2', 'Player 3', 'Player 4']).map((name) => {
              const active = selectedNames.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedNames((prev) => (active ? prev.filter((n) => n !== name) : [...prev, name]))}
                  className={`px-2.5 py-1 rounded-full font-semibold ${active ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-[#1C1C1E]'}`}
                >
                  {name}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between items-center pt-1">
            <span>Total ₹{preview.totalCost} • <strong>₹{preview.perPlayerCost}/player</strong></span>
            <Button
              size="sm"
              variant="primary"
              onClick={() => createSplitSession(tubesUsed, pricePerTube, selectedNames.length ? selectedNames : ['Player 1', 'Player 2', 'Player 3', 'Player 4'])}
            >
              Create Split
            </Button>
          </div>
        </div>

        {sessions.map((sess) => (
          <div key={sess.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold">{sess.date} • {sess.tubesUsed} tube(s)</span>
              <Badge variant="accent" size="sm">₹{sess.perPlayerCost}/each</Badge>
            </div>
            <div className="space-y-1">
              {sess.participants.map((p) => (
                <div key={p.name} className="flex justify-between items-center">
                  <span>{p.name}</span>
                  <button
                    type="button"
                    onClick={() => togglePlayerPaid(sess.id, p.name)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.paid ? 'bg-emerald-500/20 text-emerald-600' : 'bg-amber-500/20 text-amber-600'}`}
                  >
                    {p.paid ? 'Paid' : 'Pending'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </BottomSheet>
  );
};
