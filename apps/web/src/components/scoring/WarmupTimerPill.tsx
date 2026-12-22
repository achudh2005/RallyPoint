import React, { useState, useEffect } from 'react';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { nativeHaptics } from '../../mobile/haptics.js';

export const WarmupTimerPill: React.FC = () => {
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          nativeHaptics.sideChange();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      data-testid="warmup-timer-pill"
      className="mx-3 mt-1 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-[11px]"
    >
      <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
        <Timer className="w-3.5 h-3.5" />
        <span>BWF Knock-Up Warm-Up:</span>
        <span className="font-mono font-bold">{secondsLeft === 0 ? 'Time! Play' : `${mins}:${secs}`}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="p-1 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300"
          aria-label={running ? 'Pause warm-up timer' : 'Start warm-up timer'}
        >
          {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(120);
          }}
          className="p-1 rounded-md bg-black/5 dark:bg-white/10 text-neutral-500"
          aria-label="Reset warm-up timer"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
