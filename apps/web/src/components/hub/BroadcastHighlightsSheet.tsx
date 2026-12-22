import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useMatchStore } from '../../store/matchStore.js';
import { useGearAcademyStore } from '../../store/gearAcademyStore.js';
import { Tv, Share2, Sparkles, Copy } from 'lucide-react';

export interface BroadcastHighlightsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BroadcastHighlightsSheet: React.FC<BroadcastHighlightsSheetProps> = ({ isOpen, onClose }) => {
  const { match } = useMatchStore();
  const { delaySafeSeconds, updateNotificationPrefs } = useGearAcademyStore();
  const [spectatorMsg, setSpectatorMsg] = useState('');
  const [chat, setChat] = useState<string[]>(['Great rally! 🔥']);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  const scoreText = match ? `${match.config.sideA.name} ${match.currentScoreA} – ${match.currentScoreB} ${match.config.sideB.name}` : 'No live match — Demo 21 – 18';
  const liveLink = `https://rallypoint.app/live/${match?.config.id || 'demo'}`;
  const embedSnippet = `<iframe src="${liveLink}?embed=1" width="400" height="120"></iframe>`;

  const aiMatchArticle = match
    ? `${match.config.sideA.name} and ${match.config.sideB.name} battled in Game ${match.currentGameNumber} (${match.currentScoreA}-${match.currentScoreB}). High-tempo net play defined the momentum.`
    : 'Complete a match to auto-generate an AI Match Report article and highlight reel.';

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Live Broadcast & Highlights">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="broadcast-highlights-sheet">
        {/* Stream Overlay Preview (303, 304) */}
        <div className="p-3 rounded-2xl bg-zinc-950 text-white border border-emerald-500/40 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-emerald-400 font-bold uppercase">
            <span className="flex items-center gap-1"><Tv className="w-3 h-3" /> Broadcast Lower-Third Overlay</span>
            <Badge variant="success" size="sm">LIVE</Badge>
          </div>
          <p className="text-sm font-black tracking-tight">{scoreText}</p>
          <p className="text-[10px] text-neutral-400">Delay-Safe Mode: {delaySafeSeconds}s • Embed &amp; RTMP ready</p>
        </div>

        {/* Live Match Link & Embed (301, 316, 317) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold">Delay-Safe Broadcast (sec)</span>
            <select
              value={delaySafeSeconds}
              onChange={(e) => updateNotificationPrefs({ delaySafeSeconds: Number(e.target.value) })}
              className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]"
            >
              <option value={0}>0s (Real-time)</option>
              <option value={15}>15s Delay</option>
              <option value={30}>30s Anti-Spoiler</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              fullWidth
              leadingIcon={<Copy className="w-3.5 h-3.5" />}
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(embedSnippet);
                }
                setCopiedEmbed(true);
                setTimeout(() => setCopiedEmbed(false), 1500);
              }}
            >
              {copiedEmbed ? 'Copied Embed!' : 'Copy Embed Widget'}
            </Button>
            <Button
              size="sm"
              variant="primary"
              fullWidth
              leadingIcon={<Share2 className="w-3.5 h-3.5" />}
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(liveLink);
                }
              }}
            >
              Copy Live Link
            </Button>
          </div>
        </div>

        {/* AI Match Report Writer & Highlight Reel (321, 337) */}
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
          <span className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> AI Match Report Writer
          </span>
          <p className="text-neutral-600 dark:text-neutral-300">{aiMatchArticle}</p>
        </div>

        {/* Spectator Chat & Fan Reactions (309, 320) */}
        <div className="space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Spectator Chat</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={spectatorMsg}
              onChange={(e) => setSpectatorMsg(e.target.value)}
              placeholder="Send cheer or prediction..."
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            />
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!spectatorMsg.trim()) return;
                setChat((c) => [spectatorMsg.trim(), ...c]);
                setSpectatorMsg('');
              }}
            >
              Send
            </Button>
          </div>
          {chat.slice(0, 3).map((m, i) => (
            <p key={i} className="text-[11px] text-neutral-500">💬 {m}</p>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
};
