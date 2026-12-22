import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useRankingStore } from '../../store/rankingStore.js';
import { generateAiDebrief, answerCoachQuestion } from '../../services/aiCoachEngine.js';
import { Sparkles, Volume2, Send, AlertTriangle } from 'lucide-react';

export interface AiCoachSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiCoachSheet: React.FC<AiCoachSheetProps> = ({ isOpen, onClose }) => {
  const { playerLeaderboards, matches } = useRankingStore();
  const overall = playerLeaderboards.OVERALL || [];
  const [selectedId, setSelectedId] = useState<string>(overall[0]?.id || '');
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ q: string; a: string }>>([]);

  const target = overall.find((p) => p.id === selectedId) || overall[0];
  const debrief = generateAiDebrief(target, matches);

  const speakTip = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="AI Coach & Tactical Intelligence">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="ai-coach-sheet">
        {overall.length > 0 && (
          <select
            value={target?.id || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 font-semibold"
          >
            {overall.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.rank} {p.name}
              </option>
            ))}
          </select>
        )}

        {/* Tilt & Upset Alerts (117, 118) */}
        {debrief.tiltDetected && (
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center gap-2 text-amber-700 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span><strong>Mental Pressure Coach:</strong> High error rate detected — take a 5-second breath between rallies.</span>
          </div>
        )}
        {debrief.upsetAlert && (
          <div className="p-3 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300">
            ⚡ {debrief.upsetAlert}
          </div>
        )}

        {/* Debrief Summary */}
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Post-Match AI Debrief
            </span>
            <button
              type="button"
              onClick={() => speakTip(debrief.summary)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 font-semibold"
              title="Voice Coach Earpiece"
            >
              <Volume2 className="w-3 h-3" /> Listen
            </button>
          </div>
          <p className="text-neutral-700 dark:text-neutral-200">{debrief.summary}</p>
        </div>

        {/* Explainable AI Tactical Tips */}
        <div className="space-y-2">
          {debrief.tips.map((tip) => (
            <div key={tip.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-bold">{tip.title}</span>
                <Badge variant="accent" size="sm">{tip.confidence}% conf</Badge>
              </div>
              <p className="text-neutral-600 dark:text-neutral-300">{tip.advice}</p>
              <p className="text-[10px] text-neutral-400">Why: {tip.evidence}</p>
            </div>
          ))}
        </div>

        {/* Personalized Weekly Plan */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Personalized Weekly Plan</span>
          {debrief.weeklyPlan.map((step, i) => (
            <p key={i} className="text-neutral-700 dark:text-neutral-300">• {step}</p>
          ))}
        </div>

        {/* AI Chat Coach (112) */}
        <div className="space-y-2 border-t border-black/5 dark:border-white/10 pt-3">
          <span className="font-bold uppercase text-[10px] text-neutral-400">Ask AI Chat Coach</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about your drops, serve, or win rate..."
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            />
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!question.trim()) return;
                const answer = answerCoachQuestion(question, target);
                setChatHistory((h) => [{ q: question, a: answer }, ...h]);
                setQuestion('');
              }}
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </div>
          {chatHistory.map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 space-y-1">
              <p className="font-semibold text-neutral-500">Q: {item.q}</p>
              <p className="text-neutral-800 dark:text-neutral-200">A: {item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
};
