import React, { useState, useEffect } from 'react';
import { Timer, X } from 'lucide-react';
import { nativeHaptics } from '../../mobile/haptics.js';

export interface InjuryTimeoutPillProps {
  onDismiss: () => void;
}

export const InjuryTimeoutPill: React.FC<InjuryTimeoutPillProps> = ({ onDismiss }) => {
  const [secondsLeft, setSecondsLeft] = useState(120);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          nativeHaptics.sideChange();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      data-testid="injury-timeout-pill"
      className="mx-3 mt-1 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-between text-[11px]"
    >
      <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300">
        <Timer className="w-3.5 h-3.5" />
        <span>Medical / Injury Timeout:</span>
        <span className="font-mono">{secondsLeft === 0 ? 'Complete' : `${mins}:${secs}`}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => setSecondsLeft(60)} className="px-1.5 py-0.5 rounded bg-white/20 text-[10px]">60s</button>
        <button type="button" onClick={() => setSecondsLeft(180)} className="px-1.5 py-0.5 rounded bg-white/20 text-[10px]">3m</button>
        <button type="button" onClick={onDismiss} aria-label="Close timeout timer" className="p-0.5">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
