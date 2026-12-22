import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useFutureLabsStore, computeSweatLossMl } from '../../store/futureLabsStore.js';
import { Activity, Cpu, Compass, Sparkles, HeartPulse } from 'lucide-react';

export interface FuturePerformanceLabSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FuturePerformanceLabSheet: React.FC<FuturePerformanceLabSheetProps> = ({ isOpen, onClose }) => {
  const fl = useFutureLabsStore();
  const [tab, setTab] = useState<'bio' | 'spatial' | 'director' | 'wearables' | 'recovery'>('bio');

  const sweatLossMl = computeSweatLossMl(fl.matchMinutesPlayed, fl.ambientTempC, fl.humidityPct);
  const hrvReadiness = Math.min(100, Math.max(20, Math.round(fl.hrvMs * 1.15)));
  const shuttleSpeedIndex = fl.humidityPct > 70 ? 'Fast Shuttle (High Humidity)' : 'Standard Speed';

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Future Performance Labs (501–600)">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="future-perf-lab-sheet">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'bio', label: 'Biomechanics', icon: <Activity className="w-3 h-3" /> },
            { id: 'spatial', label: 'Smart Court', icon: <Compass className="w-3 h-3" /> },
            { id: 'director', label: 'AI Director', icon: <Sparkles className="w-3 h-3" /> },
            { id: 'wearables', label: 'Next-Gen IoT', icon: <Cpu className="w-3 h-3" /> },
            { id: 'recovery', label: 'Longevity', icon: <HeartPulse className="w-3 h-3" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`px-3 py-1.5 rounded-full font-bold flex items-center gap-1 shrink-0 ${
                tab === t.id ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10 text-neutral-500'
              }`}
            >
              {t.icon}<span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Phase 26: Neural Biomechanics & Form Lab (501-520) */}
        {tab === 'bio' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <span className="font-semibold text-amber-700 dark:text-amber-300">Neural Biomechanics Telemetry</span>
              <Badge variant="warning" size="sm">Experimental</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5">
                <span className="text-[10px] text-neutral-400">Wrist Pronation</span>
                <p className="text-lg font-black font-mono text-emerald-500">{fl.wristPronationDegSec}°/s</p>
              </div>
              <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5">
                <span className="text-[10px] text-neutral-400">Jump-Smash Apex</span>
                <p className="text-lg font-black font-mono text-blue-500">{fl.jumpApexCm} cm</p>
              </div>
              <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5">
                <span className="text-[10px] text-neutral-400">Split-Step Latency</span>
                <p className="text-lg font-black font-mono">142 ms</p>
              </div>
              <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5">
                <span className="text-[10px] text-neutral-400">Stroke Repeatability</span>
                <p className="text-lg font-black font-mono text-amber-500">91 / 100</p>
              </div>
            </div>
          </div>
        )}

        {/* Phase 27: Smart Court & Spatial Intelligence (521-540) */}
        {tab === 'spatial' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
              <div className="flex justify-between">
                <span>Ambient Temp / Humidity</span>
                <span className="font-mono font-bold">{fl.ambientTempC}°C / {fl.humidityPct}%</span>
              </div>
              <div className="flex justify-between">
                <span>Shuttle Drift Index</span>
                <Badge variant="accent" size="sm">{shuttleSpeedIndex}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Doubles Rotation Gap Radar</span>
                <span className="text-emerald-500 font-bold">Optimal Coverage</span>
              </div>
            </div>
          </div>
        )}

        {/* Phase 28: Autonomous AI Match Director (541-560) */}
        {tab === 'director' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
              <span className="font-bold text-emerald-700 dark:text-emerald-300">60s Interval Tactical Script</span>
              <p className="text-neutral-600 dark:text-neutral-300">
                1. Attack opponent backhand rear corner. 2. Slow serve tempo when leading by 3+. 3. Switch to front-back on weak lifts.
              </p>
            </div>
            <label className="flex justify-between items-center p-3 rounded-2xl bg-black/5 dark:bg-white/5">
              <span className="font-semibold">Streak-Protection Mode</span>
              <input type="checkbox" checked={fl.streakProtectionMode} onChange={(e) => fl.updateFuture({ streakProtectionMode: e.target.checked })} className="accent-emerald-500" />
            </label>
          </div>
        )}

        {/* Phase 29: Next-Gen Wearables & IoT (561-580) */}
        {tab === 'wearables' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
              <div className="flex justify-between"><span>Smart Shuttle Speed Chip</span><span className="font-mono font-bold">{fl.shuttleSpeedEstimateKmh} km/h</span></div>
              <div className="flex justify-between"><span>Acoustic String Tension Tuner</span><span className="font-mono font-bold">25.4 lbs</span></div>
              <div className="flex justify-between"><span>E-Ink Courtside Scoreboard</span><Badge variant="success" size="sm">BLE Ready</Badge></div>
              <div className="flex justify-between"><span>NFC Racket Tap-to-Load</span><Badge variant="neutral" size="sm">Standby</Badge></div>
            </div>
          </div>
        )}

        {/* Phase 30: Hyper-Personalized Recovery & Longevity (581-600) */}
        {tab === 'recovery' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] text-neutral-400">HRV Readiness</span>
                <p className="text-xl font-black font-mono text-emerald-500">{hrvReadiness}%</p>
              </div>
              <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                <span className="text-[10px] text-neutral-400">Est. Sweat Loss</span>
                <p className="text-xl font-black font-mono text-blue-500">{sweatLossMl} ml</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
              <label className="flex justify-between items-center">
                <span>Match Minutes Played</span>
                <input type="number" value={fl.matchMinutesPlayed} onChange={(e) => fl.updateFuture({ matchMinutesPlayed: Number(e.target.value) || 30 })} className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] text-right font-mono" />
              </label>
              <Button size="sm" variant="secondary" fullWidth onClick={() => fl.updateFuture({ hrvMs: 74 })}>
                Sync Morning HRV
              </Button>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
