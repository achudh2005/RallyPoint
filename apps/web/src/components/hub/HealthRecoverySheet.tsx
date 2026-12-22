import React from 'react';
import { BottomSheet, Button } from '@rallypoint/ui';
import { useHealthStore } from '../../store/healthStore.js';
import { Heart, Droplets, Moon, Activity } from 'lucide-react';

export interface HealthRecoverySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HealthRecoverySheet: React.FC<HealthRecoverySheetProps> = ({ isOpen, onClose }) => {
  const health = useHealthStore();

  const recoveryScore = Math.max(
    25,
    Math.min(100, Math.round(health.sleepHours * 10 - health.sorenessLevel * 6 + 30))
  );
  const armLoadWarning = health.smashesToday > 120;

  const exportHealthJson = () => {
    const blob = new Blob([JSON.stringify(health, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rallypoint-health-data.json';
    a.click();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Fitness, Health & Recovery">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="health-sheet">
        <div className="grid grid-cols-2 gap-2">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Recovery Score</span>
            <p className="text-2xl font-black font-mono text-emerald-500">{recoveryScore}%</p>
            <p className="text-[10px] text-neutral-400">
              {recoveryScore < 60 ? 'Rest day recommended' : 'Ready for high intensity'}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
            <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
              <Droplets className="w-3 h-3" /> Hydration
            </span>
            <p className="text-2xl font-black font-mono text-blue-500">{health.hydrationCups} cups</p>
            <Button size="sm" variant="secondary" onClick={() => health.updateHealth({ hydrationCups: health.hydrationCups + 1 })}>
              +1 Cup
            </Button>
          </div>
        </div>

        {armLoadWarning && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-semibold">
            ⚠️ Racket-Arm Load High ({health.smashesToday} smashes today) — add shoulder mobility &amp; rotator cuff warm-down.
          </div>
        )}

        {/* Wellness Check-In & Sleep (185, 197, 199) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1 font-semibold"><Moon className="w-3.5 h-3.5" /> Sleep Hours</span>
            <input
              type="number"
              step="0.5"
              value={health.sleepHours}
              onChange={(e) => health.updateHealth({ sleepHours: Number(e.target.value) || 7 })}
              className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] text-right font-mono font-bold"
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1 font-semibold"><Heart className="w-3.5 h-3.5 text-rose-500" /> Soreness (1-5)</span>
            <input
              type="number"
              min={1}
              max={5}
              value={health.sorenessLevel}
              onChange={(e) => health.updateHealth({ sorenessLevel: Math.min(5, Math.max(1, Number(e.target.value) || 1)) })}
              className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] text-right font-mono font-bold"
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1 font-semibold"><Activity className="w-3.5 h-3.5 text-emerald-500" /> Daily Steps ({health.stepGoal} goal)</span>
            <input
              type="number"
              value={health.dailySteps}
              onChange={(e) => health.updateHealth({ dailySteps: Number(e.target.value) || 0 })}
              className="w-20 px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] text-right font-mono font-bold"
            />
          </div>
        </div>

        {/* Benchmarks: Jump Height & Agility (193, 194, 195) */}
        <div className="grid grid-cols-2 gap-2">
          <label className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 space-y-1">
            <span className="text-[10px] text-neutral-400">Vertical Jump (cm)</span>
            <input
              type="number"
              placeholder="e.g. 52"
              value={health.jumpHeightCm ?? ''}
              onChange={(e) => health.updateHealth({ jumpHeightCm: Number(e.target.value) || null })}
              className="w-full px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono"
            />
          </label>
          <label className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 space-y-1">
            <span className="text-[10px] text-neutral-400">Shuttle Agility (sec)</span>
            <input
              type="number"
              step="0.1"
              placeholder="e.g. 11.4"
              value={health.agilitySec ?? ''}
              onChange={(e) => health.updateHealth({ agilitySec: Number(e.target.value) || null })}
              className="w-full px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono"
            />
          </label>
        </div>

        {/* Nutrition & Injury Prevention Tips (183, 186) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1 text-[11px] text-neutral-500">
          <p><strong>Pre-Match Nutrition:</strong> Banana + electrolytes 30m before play; 20g protein within 45m after.</p>
          <p><strong>Injury Prevention:</strong> Eccentric calf raises + ankle stability before court sessions.</p>
        </div>

        {/* Health Data Controls (200) */}
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" fullWidth onClick={exportHealthJson}>
            Export Health Data
          </Button>
          <Button size="sm" variant="destructive" fullWidth onClick={() => health.resetHealthData()}>
            Delete Health Data
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
};
