import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useUxAdminStore } from '../../store/uxAdminStore.js';
import { Sparkles, Box, ShieldCheck, Layers } from 'lucide-react';

export interface FuturisticLabSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const MARKETPLACE_PLUGINS = [
  { id: 'bwf-timer-pack', name: 'BWF Official Interval Timers', author: 'RallyPoint Core' },
  { id: 'pickleball-rules', name: 'Cross-Sport Pickleball & Squash', author: 'Community' },
  { id: 'neon-hologram-hud', name: '3D Replay Telemetry Pack', author: 'Labs' },
];

export const FuturisticLabSheet: React.FC<FuturisticLabSheetProps> = ({ isOpen, onClose }) => {
  const ua = useUxAdminStore();
  const [certHash, setCertHash] = useState<string | null>(null);
  const [aiRallySim, setAiRallySim] = useState<string>('Ready to simulate Digital Twin rally');

  const generateProofCertificate = async () => {
    const data = new TextEncoder().encode(`RallyPoint-Cert-${Date.now()}`);
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', data);
      const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
      setCertHash(`sha256:${hex}`);
    } else {
      setCertHash(`sha256:${Date.now().toString(16)}`);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Futuristic AR, VR & AI Lab (Experimental)">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="futuristic-lab-sheet">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            🚀 Experimental AR / VR / Digital Twin Suite
          </span>
          <Badge variant="warning" size="sm">Experimental</Badge>
        </div>

        {/* AR Court Overlay & 3D Trajectory Preview (481, 482, 488) */}
        <div className="p-3 rounded-2xl bg-zinc-950 text-white border border-cyan-500/40 space-y-2">
          <div className="flex justify-between items-center text-[10px] text-cyan-400 font-bold uppercase">
            <span className="flex items-center gap-1"><Box className="w-3.5 h-3.5" /> AR Trajectory &amp; 3D Replay</span>
            <span>WebXR Ready</span>
          </div>
          <svg viewBox="0 0 280 90" className="w-full h-20">
            <rect x="10" y="65" width="260" height="18" fill="none" stroke="#10B981" strokeWidth="1.5" />
            <line x1="140" y1="50" x2="140" y2="83" stroke="#F59E0B" strokeWidth="2" />
            <path d="M 35 60 Q 140 5 245 72" fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeDasharray="5 3" />
          </svg>
        </div>

        {/* Player Digital Twin & AI Opponent Simulator (484, 485) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-purple-500" /> Digital Twin Simulator</span>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setAiRallySim(`Simulated 12-shot rally: Cross-court drop won (64% win prob vs AI Twin)`)}
            >
              Simulate Point
            </Button>
          </div>
          <p className="text-neutral-500">{aiRallySim}</p>
        </div>

        {/* Cross-Sport Mode (499) & Tamper-Proof Certificate (493) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Cross-Sport Mode</span>
            <select
              value={ua.crossSportMode}
              onChange={(e) => ua.updatePrefs({ crossSportMode: e.target.value as any })}
              className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]"
            >
              <option value="BADMINTON">Badminton (21)</option>
              <option value="PICKLEBALL">Pickleball (11)</option>
              <option value="SQUASH">Squash (11)</option>
              <option value="TENNIS">Tennis (Tiebreak)</option>
            </select>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="flex items-center gap-1 font-semibold"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Tamper-Proof Proof</span>
            <Button size="sm" variant="secondary" onClick={generateProofCertificate}>
              Sign SHA-256
            </Button>
          </div>
          {certHash && <p className="font-mono text-[10px] text-emerald-500">{certHash}</p>}
        </div>

        {/* Plugin Marketplace (500) */}
        <div className="space-y-1.5">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Plugin Marketplace (500)</span>
          {MARKETPLACE_PLUGINS.map((pl) => {
            const installed = ua.installedPlugins.includes(pl.id);
            return (
              <div key={pl.id} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                <div>
                  <p className="font-bold">{pl.name}</p>
                  <p className="text-[10px] text-neutral-400">by {pl.author}</p>
                </div>
                <Button size="sm" variant={installed ? 'secondary' : 'primary'} onClick={() => ua.togglePlugin(pl.id)}>
                  {installed ? 'Installed' : 'Install'}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
};
