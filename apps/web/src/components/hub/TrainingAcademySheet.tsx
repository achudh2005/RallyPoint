import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useTrainingStore } from '../../store/trainingStore.js';
import { Flame, Volume2, Timer, Zap } from 'lucide-react';

export interface TrainingAcademySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const CALL_SHOTS = ['Front Left Net', 'Front Right Net', 'Deep Backhand Clear', 'Deep Forehand Smash', 'Mid-Court Drive'];

export const TrainingAcademySheet: React.FC<TrainingAcademySheetProps> = ({ isOpen, onClose }) => {
  const { drills, sessions, trainingStreakDays, bestReactionMs, addCustomDrill, recordDrillAttempt, logSession, recordReactionMs } = useTrainingStore();
  const [newDrillName, setNewDrillName] = useState('');
  const [calledShot, setCalledShot] = useState('Ready');
  const [reactionStart, setReactionStart] = useState<number | null>(null);
  const [reactionTarget, setReactionTarget] = useState<'LEFT' | 'RIGHT' | null>(null);
  const [warmupType, setWarmupType] = useState<'match' | 'power'>('match');

  const callRandomShot = () => {
    const shot = CALL_SHOTS[Math.floor(Math.random() * CALL_SHOTS.length)]!;
    setCalledShot(shot);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(shot));
    }
  };

  const startReactionRound = () => {
    setReactionTarget(Math.random() > 0.5 ? 'LEFT' : 'RIGHT');
    setReactionStart(performance.now());
  };

  const hitReaction = () => {
    if (reactionStart !== null) {
      const ms = Math.round(performance.now() - reactionStart);
      recordReactionMs(ms);
      setReactionStart(null);
      setReactionTarget(null);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Training & Drills Lab">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="training-sheet">
        <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
            <Flame className="w-4 h-4" />
            <span>Training Streak: {trainingStreakDays} sessions</span>
          </div>
          <Badge variant="accent" size="sm">
            Load: {sessions.length > 5 ? 'High' : 'Balanced'}
          </Badge>
        </div>

        {/* Shadow Badminton & Random Shot Caller (164, 165) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold">Shadow &amp; Random Shot Caller</span>
            <Button size="sm" variant="primary" onClick={callRandomShot} leadingIcon={<Volume2 className="w-3.5 h-3.5" />}>
              Call Shot
            </Button>
          </div>
          <p className="text-base font-black text-emerald-500 text-center py-1">{calledShot}</p>
        </div>

        {/* Reaction Time Game (175) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-500" /> Reflex Reaction Game</span>
            <span className="font-mono text-neutral-400">Best: {bestReactionMs !== null ? `${bestReactionMs} ms` : '—'}</span>
          </div>
          {reactionTarget ? (
            <Button size="md" variant="primary" fullWidth onClick={hitReaction}>
              TAP NOW: {reactionTarget}!
            </Button>
          ) : (
            <Button size="sm" variant="secondary" fullWidth onClick={startReactionRound}>
              Start Reflex Test
            </Button>
          )}
        </div>

        {/* Warm-up / Cool-down Generator (173, 174) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="font-bold flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> Warm-Up &amp; Stretch</span>
            <button
              type="button"
              onClick={() => setWarmupType((w) => (w === 'match' ? 'power' : 'match'))}
              className="text-emerald-500 font-semibold"
            >
              {warmupType === 'match' ? 'Match Prep' : 'Cool-Down'}
            </button>
          </div>
          <p className="text-neutral-500">
            {warmupType === 'match'
              ? '3 min skip • 10 shoulder circles • 10 lunges • 2 min drive rally'
              : '30s forearm stretch • 30s calf stretch • 30s hip flexor • deep breathing'}
          </p>
        </div>

        {/* Drill Library & Custom Drill Builder (161, 162, 168) */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={newDrillName}
              onChange={(e) => setNewDrillName(e.target.value)}
              placeholder="New custom drill name..."
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            />
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!newDrillName.trim()) return;
                addCustomDrill(newDrillName.trim(), 'Footwork', 'Intermediate');
                setNewDrillName('');
              }}
            >
              Add
            </Button>
          </div>
          {drills.map((d) => (
            <div key={d.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
              <div>
                <p className="font-bold">{d.name}</p>
                <p className="text-[10px] text-neutral-400">
                  {d.category} • {d.difficulty} • {d.successes}/{d.attempts} hits
                </p>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="primary" onClick={() => recordDrillAttempt(d.id, true)}>
                  ✓ Hit
                </Button>
                <Button size="sm" variant="secondary" onClick={() => logSession({ drillName: d.name, durationMin: 15, rpe: 7, notes: 'Completed' })}>
                  Log
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
};
