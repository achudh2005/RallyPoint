import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useFutureLabsStore, computeTalentPotentialIndex } from '../../store/futureLabsStore.js';
import { useRankingStore } from '../../store/rankingStore.js';

export interface FutureArenaAcademySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FutureArenaAcademySheet: React.FC<FutureArenaAcademySheetProps> = ({ isOpen, onClose }) => {
  const fl = useFutureLabsStore();
  const { playerLeaderboards } = useRankingStore();
  const topPlayer = playerLeaderboards.OVERALL?.[0];
  const [tab, setTab] = useState<'arvr' | 'pro' | 'scout' | 'access'>('arvr');

  const tpi = computeTalentPotentialIndex(topPlayer?.stats.winRate ?? 65, 82, 20);

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="AR/VR, Pro Tourney & Access (601–700)">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="future-arena-sheet">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'arvr', label: 'AR/VR & Metaverse' },
            { id: 'pro', label: 'Pro Tourney' },
            { id: 'scout', label: 'Talent Scout' },
            { id: 'access', label: 'Accessibility' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`px-3 py-1.5 rounded-full font-bold shrink-0 ${
                tab === t.id ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10 text-neutral-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Phases 31 & 32: AR/VR Spatial Training & Social Metaverse (601-640) */}
        {tab === 'arvr' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-zinc-950 text-white border border-purple-500/40 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-purple-300">AR Target Hoops &amp; Serve Height Line</span>
                <Badge variant="warning" size="sm">Experimental</Badge>
              </div>
              <p className="text-[11px] text-neutral-400">
                Virtual 1.15m serve height line, split-step floor pulse, and 360° VR match replay viewer ready for WebXR devices.
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
              <span className="font-bold">Fantasy Badminton &amp; Watch-Party Room</span>
              <p className="text-neutral-500">Draft club players, split shuttle costs, and join live watch-party rooms.</p>
            </div>
          </div>
        )}

        {/* Phase 33: Pro Tournament & League Automation (641-660) */}
        {tab === 'pro' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold">Official BWF Yellow/Red/Black Card Log</span>
                <Button size="sm" variant="secondary" onClick={() => fl.issueCard(topPlayer?.name || 'Player A', 'YELLOW', 'Delay of game')}>
                  Issue Yellow
                </Button>
              </div>
              {fl.cardLog.length === 0 ? (
                <p className="text-neutral-400">No disciplinary cards issued.</p>
              ) : (
                fl.cardLog.slice(0, 3).map((c) => (
                  <p key={c.id} className="text-[11px]">🟨 {c.player} — {c.card} ({c.reason})</p>
                ))
              )}
            </div>
          </div>
        )}

        {/* Phase 34: Coach Academy & Talent Scouting (661-680) */}
        {tab === 'scout' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex justify-between items-center">
              <div>
                <p className="font-bold">Talent Potential Index</p>
                <p className="text-[11px] text-neutral-500">{topPlayer?.name || 'Top Prospect'}</p>
              </div>
              <span className="text-2xl font-black font-mono text-emerald-500">{tpi}/100</span>
            </div>
          </div>
        )}

        {/* Phase 35: Adaptive Accessibility & Inclusive Play (681-700) */}
        {tab === 'access' && (
          <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
            <label className="flex justify-between items-center">
              <span>High-Contrast Sunlit Court Theme</span>
              <input type="checkbox" checked={fl.sunlitHighContrast} onChange={(e) => fl.updateFuture({ sunlitHighContrast: e.target.checked })} className="accent-emerald-500" />
            </label>
            <label className="flex justify-between items-center">
              <span>Left-Handed UI Mirroring</span>
              <input type="checkbox" checked={fl.leftHandedMirror} onChange={(e) => fl.updateFuture({ leftHandedMirror: e.target.checked })} className="accent-emerald-500" />
            </label>
            <label className="flex justify-between items-center">
              <span>Dyslexia-Friendly Font</span>
              <input type="checkbox" checked={fl.dyslexiaFont} onChange={(e) => fl.updateFuture({ dyslexiaFont: e.target.checked })} className="accent-emerald-500" />
            </label>
            <label className="flex justify-between items-center">
              <span>Simple 2-Button Minimalist Mode</span>
              <input type="checkbox" checked={fl.minimal2ButtonMode} onChange={(e) => fl.updateFuture({ minimal2ButtonMode: e.target.checked })} className="accent-emerald-500" />
            </label>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
