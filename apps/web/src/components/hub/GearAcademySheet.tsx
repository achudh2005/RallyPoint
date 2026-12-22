import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useGearAcademyStore } from '../../store/gearAcademyStore.js';
import { BookOpen, ShoppingBag, CheckCircle2 } from 'lucide-react';

export interface GearAcademySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const DAILY_TIPS = [
  'Hold a relaxed grip until impact — tighten fingers at contact for sharper wrist snap.',
  'Split-step right as your opponent contacts the shuttle for faster 4-corner recovery.',
  'In doubles defense, lift straight to buy time rather than cross-court into the net player.',
];

export const GearAcademySheet: React.FC<GearAcademySheetProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<'gear' | 'academy'>('gear');
  const ga = useGearAcademyStore();
  const [gearName, setGearName] = useState('');
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [lang, setLang] = useState<'en' | 'ml' | 'hi' | 'ta'>('en');

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Gear Bag & Learning Academy">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="gear-academy-sheet">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('gear')}
            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 ${
              tab === 'gear' ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10 text-neutral-500'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Gear &amp; Checklist
          </button>
          <button
            type="button"
            onClick={() => setTab('academy')}
            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 ${
              tab === 'academy' ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10 text-neutral-500'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Academy &amp; Quiz
          </button>
        </div>

        {/* Phase 18: Gear, Equipment & Shop (341-360) */}
        {tab === 'gear' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={gearName}
                onChange={(e) => setGearName(e.target.value)}
                placeholder="Add racket, shoes, or string..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  if (!gearName.trim()) return;
                  ga.addGear(gearName.trim(), 'Racket', 25);
                  setGearName('');
                }}
              >
                Add
              </Button>
            </div>
            {ga.gear.map((g) => (
              <div key={g.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                <div>
                  <p className="font-bold">{g.name}</p>
                  <p className="text-[10px] text-neutral-400">
                    {g.category} • {g.hoursUsed}h played {g.tensionLbs ? `• ${g.tensionLbs} lbs` : ''}
                  </p>
                </div>
                <Badge variant={g.hoursUsed > 25 ? 'warning' : 'success'} size="sm">
                  {g.hoursUsed > 25 ? 'Restring Soon' : 'Good'}
                </Badge>
              </div>
            ))}
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
              <span className="font-bold uppercase text-[10px] text-neutral-400">Gear Bag Checklist (356)</span>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.entries(ga.bagChecklist).map(([item, checked]) => (
                  <label key={item} className="flex items-center gap-2 p-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]">
                    <input type="checkbox" checked={checked} onChange={() => ga.toggleBagItem(item)} className="accent-emerald-500" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Phase 19: Learning Academy (361-380) */}
        {tab === 'academy' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">Lesson Language</span>
              <select value={lang} onChange={(e) => setLang(e.target.value as any)} className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]">
                <option value="en">English</option>
                <option value="ml">Malayalam</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
              </select>
            </div>

            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
              <span className="font-bold text-amber-500 uppercase text-[10px]">Daily Tip (371)</span>
              <p className="text-neutral-600 dark:text-neutral-300">{DAILY_TIPS[0]}</p>
            </div>

            {[
              { id: 'c1', title: 'BWF Rules & Umpiring Course', level: 'Certificate' },
              { id: 'c2', title: 'Doubles Attack & Rotation Strategy', level: 'Intermediate' },
              { id: 'c3', title: 'Beginner Grip & Footwork Path', level: 'Beginner' },
            ].map((c) => {
              const done = ga.completedCourses.includes(c.id);
              return (
                <div key={c.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                  <div>
                    <p className="font-bold">{c.title}</p>
                    <p className="text-[10px] text-neutral-400">{c.level} • Offline Ready</p>
                  </div>
                  <Button size="sm" variant={done ? 'secondary' : 'primary'} onClick={() => ga.completeCourse(c.id)}>
                    {done ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : 'Complete'}
                  </Button>
                </div>
              );
            })}

            {/* Umpire Exam Prep Quiz (365, 380) */}
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
              <p className="font-bold">Umpire Quiz: At 29-29 in Rally 21, who wins?</p>
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" variant="secondary" onClick={() => { setQuizAnswer('correct'); ga.setQuizScore(100); }}>
                  First to 30
                </Button>
                <Button size="sm" variant="secondary" onClick={() => { setQuizAnswer('wrong'); ga.setQuizScore(0); }}>
                  Must win by 2
                </Button>
              </div>
              {quizAnswer && (
                <p className={`font-bold ${quizAnswer === 'correct' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {quizAnswer === 'correct' ? '✅ Correct! 30 is the BWF hard cap.' : '❌ In BWF rules, 29-all is sudden death to 30.'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
