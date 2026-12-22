import React, { useState } from 'react';
import { Megaphone, Check } from 'lucide-react';

export const ClubNoticeboardCard: React.FC = () => {
  const [notice, setNotice] = useState<string>(() => {
    try {
      return localStorage.getItem('rallypoint_club_notice_v1') || '';
    } catch {
      return '';
    }
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(notice);
  const [votes, setVotes] = useState<{ morning: number; evening: number }>({ morning: 0, evening: 0 });

  const saveNotice = () => {
    const clean = draft.trim();
    setNotice(clean);
    try {
      localStorage.setItem('rallypoint_club_notice_v1', clean);
    } catch {}
    setEditing(false);
  };

  return (
    <div className="px-4 py-1.5" data-testid="club-noticeboard-card">
      <div className="p-3.5 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/5 dark:border-white/10 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold flex items-center gap-1.5 text-neutral-700 dark:text-neutral-200">
            <Megaphone className="w-3.5 h-3.5 text-emerald-500" /> Club Noticeboard
          </span>
          <button
            type="button"
            onClick={() => {
              setDraft(notice);
              setEditing((e) => !e);
            }}
            className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
          >
            {editing ? 'Cancel' : notice ? 'Edit' : '+ Post Notice'}
          </button>
        </div>

        {editing ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="e.g., Court 2 closed 5-6 PM for restringing"
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E]"
            />
            <button
              type="button"
              onClick={saveNotice}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white font-bold flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Save
            </button>
          </div>
        ) : (
          <p className="text-neutral-500 dark:text-neutral-400">
            {notice || 'No club announcements pinned yet. Tap "+ Post Notice" to share court updates.'}
          </p>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-black/5 dark:border-white/10">
          <span className="text-[10px] text-neutral-400">Today&apos;s Session Vote:</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setVotes((v) => ({ ...v, morning: v.morning + 1 }))}
              className="px-2 py-0.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[10px] font-semibold"
            >
              6 AM ({votes.morning})
            </button>
            <button
              type="button"
              onClick={() => setVotes((v) => ({ ...v, evening: v.evening + 1 }))}
              className="px-2 py-0.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[10px] font-semibold"
            >
              6 PM ({votes.evening})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
