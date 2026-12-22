import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useRankingStore } from '../../store/rankingStore.js';
import { useClubPlayerStore } from '../../store/clubPlayerStore.js';
import { QrCode, ShieldCheck, BookOpen, Target, Wrench } from 'lucide-react';

export interface ClubProfileDashboardSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClubProfileDashboardSheet: React.FC<ClubProfileDashboardSheetProps> = ({ isOpen, onClose }) => {
  const { communityPlayers } = useRankingStore();
  const activePlayers = communityPlayers.filter((p) => p.status !== 'ARCHIVED');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(activePlayers[0]?.id || '');
  const [tab, setTab] = useState<'overview' | 'prefs' | 'gear' | 'goals' | 'privacy'>('overview');

  const clubStore = useClubPlayerStore();
  const effectiveId = selectedPlayerId || activePlayers[0]?.id || 'default';
  const profile = clubStore.getProfile(effectiveId);
  const playerObj = activePlayers.find((p) => p.id === effectiveId);

  const [racketBrand, setRacketBrand] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [journalText, setJournalText] = useState('');

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Club Player Dashboard (1–50)">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="club-profile-dashboard">
        {activePlayers.length > 0 && (
          <select
            value={effectiveId}
            onChange={(e) => setSelectedPlayerId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 font-semibold"
          >
            {activePlayers.map((p) => (
              <option key={p.id} value={p.id}>{p.displayName}</option>
            ))}
          </select>
        )}

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Dashboard' },
            { id: 'prefs', label: 'Style & Time' },
            { id: 'gear', label: 'Rackets & Kit' },
            { id: 'goals', label: 'Goals & Journal' },
            { id: 'privacy', label: 'Privacy & QR' },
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

        {/* Overview: Reputation, Sportsmanship, Reliability, Verification */}
        {tab === 'overview' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex justify-between items-center">
              <div>
                <p className="font-bold text-sm flex items-center gap-1">
                  {playerObj?.displayName || 'Club Member'}
                  {profile.isVerified && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                </p>
                <p className="text-[11px] text-neutral-500">
                  {profile.skillLevel} • {profile.playingStyle} • {profile.dominantHand} Hand • {profile.yearsExperience}y exp
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => clubStore.verifyPlayer(effectiveId, !profile.isVerified)}>
                {profile.isVerified ? 'Verified' : 'Verify'}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
                <p className="text-lg font-black text-emerald-500">{profile.reputationScore}</p>
                <p className="text-[10px] text-neutral-400">Reputation</p>
              </div>
              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
                <p className="text-lg font-black text-amber-500">{profile.sportsmanshipRating}</p>
                <p className="text-[10px] text-neutral-400">Sportsmanship</p>
              </div>
              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
                <p className="text-lg font-black text-blue-500">{profile.reliabilityScore}%</p>
                <p className="text-[10px] text-neutral-400">Reliability</p>
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px] text-neutral-400 font-bold uppercase">Player Biography</span>
              <textarea
                rows={2}
                value={profile.bio}
                onChange={(e) => clubStore.updateProfile(effectiveId, { bio: e.target.value })}
                placeholder="Introduce your badminton background and club goals..."
                className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
              />
            </label>
          </div>
        )}

        {/* Style, Handedness, Position, Preferred Time & Shuttle */}
        {tab === 'prefs' && (
          <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2.5">
            <div className="flex justify-between items-center">
              <span>Skill Level</span>
              <select value={profile.skillLevel} onChange={(e) => clubStore.updateProfile(effectiveId, { skillLevel: e.target.value as any })} className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]">
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="PRO">Professional</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span>Playing Style</span>
              <select value={profile.playingStyle} onChange={(e) => clubStore.updateProfile(effectiveId, { playingStyle: e.target.value as any })} className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]">
                <option value="ATTACKING">Attacking</option>
                <option value="DEFENSIVE">Defensive</option>
                <option value="BALANCED">Balanced</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span>Dominant Hand</span>
              <select value={profile.dominantHand} onChange={(e) => clubStore.updateProfile(effectiveId, { dominantHand: e.target.value as any })} className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]">
                <option value="RIGHT">Right-Handed</option>
                <option value="LEFT">Left-Handed</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span>Preferred Position</span>
              <select value={profile.preferredPosition} onChange={(e) => clubStore.updateProfile(effectiveId, { preferredPosition: e.target.value as any })} className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]">
                <option value="SINGLES">Singles</option>
                <option value="DOUBLES">Doubles</option>
                <option value="MIXED">Mixed Doubles</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span>Preferred Shuttle</span>
              <select value={profile.preferredShuttle} onChange={(e) => clubStore.updateProfile(effectiveId, { preferredShuttle: e.target.value as any })} className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]">
                <option value="FEATHER">Feather</option>
                <option value="SYNTHETIC">Synthetic</option>
              </select>
            </div>
          </div>
        )}

        {/* Racket Collection & Equipment Inventory */}
        {tab === 'gear' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={racketBrand}
                onChange={(e) => setRacketBrand(e.target.value)}
                placeholder="Add racket (e.g., Yonex Astrox 99)..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  if (!racketBrand.trim()) return;
                  clubStore.addRacket(effectiveId, {
                    brand: racketBrand.trim(),
                    model: '4U G5',
                    weightU: '4U',
                    tensionLbs: 26,
                    purchaseDate: new Date().toISOString().slice(0, 10),
                    active: true,
                  });
                  setRacketBrand('');
                }}
              >
                Add
              </Button>
            </div>
            {profile.rackets.map((r) => (
              <div key={r.id} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                <span className="font-semibold flex items-center gap-1.5"><Wrench className="w-3.5 h-3.5" /> {r.brand} ({r.weightU})</span>
                <Badge variant="success" size="sm">{r.tensionLbs} lbs</Badge>
              </div>
            ))}
          </div>
        )}

        {/* Goals & Improvement Journal */}
        {tab === 'goals' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input type="text" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} placeholder="New personal goal..." className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10" />
              <Button size="sm" variant="primary" onClick={() => { if (!goalTitle.trim()) return; clubStore.addGoal(effectiveId, { title: goalTitle.trim(), period: 'PERSONAL', target: 10, current: 0 }); setGoalTitle(''); }}>
                <Target className="w-3.5 h-3.5" />
              </Button>
            </div>
            {profile.goals.map((g) => (
              <div key={g.id} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 flex justify-between">
                <span>{g.title} ({g.period})</span>
                <span className="font-mono font-bold">{g.current}/{g.target}</span>
              </div>
            ))}
            <div className="flex gap-2 pt-2 border-t border-black/5 dark:border-white/10">
              <input type="text" value={journalText} onChange={(e) => setJournalText(e.target.value)} placeholder="Improvement journal note..." className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10" />
              <Button size="sm" variant="secondary" onClick={() => { if (!journalText.trim()) return; clubStore.addJournalEntry(effectiveId, { strengths: journalText.trim(), mistakes: '', plan: 'Review next session' }); setJournalText(''); }}>
                <BookOpen className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Privacy Settings & Staff QR Identity Card */}
        {tab === 'privacy' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between" data-testid="club-qr-id-card">
              <div>
                <p className="font-bold">Club Member QR Identity</p>
                <p className="text-[10px] text-neutral-400">Staff scan to verify membership</p>
              </div>
              <QrCode className="w-12 h-12" />
            </div>
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
              <label className="flex justify-between"><span>Public Profile</span><input type="checkbox" checked={profile.isPublic} onChange={(e) => clubStore.updateProfile(effectiveId, { isPublic: e.target.checked })} className="accent-emerald-500" /></label>
              <label className="flex justify-between"><span>Show Statistics</span><input type="checkbox" checked={profile.privacy.showStats} onChange={(e) => clubStore.updateProfile(effectiveId, { privacy: { ...profile.privacy, showStats: e.target.checked } })} className="accent-emerald-500" /></label>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
