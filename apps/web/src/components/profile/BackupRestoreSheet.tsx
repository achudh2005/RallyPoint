import React, { useState } from 'react';
import { BottomSheet, Button } from '@rallypoint/ui';
import { useRankingStore } from '../../store/rankingStore.js';
import { Download, Upload } from 'lucide-react';

export interface BackupRestoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupRestoreSheet: React.FC<BackupRestoreSheetProps> = ({ isOpen, onClose }) => {
  const { communityPlayers, matches, activeSeason, addCommunityPlayer, attachMatch, recalculateLiveRankings } = useRankingStore();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleExportBackup = () => {
    const payload = JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        activeSeason,
        communityPlayers,
        matches,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rallypoint-club-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setStatusMsg(`Exported ${communityPlayers.length} players & ${matches.length} matches.`);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      let addedPlayers = 0;
      let addedMatches = 0;

      if (Array.isArray(parsed.communityPlayers)) {
        for (const p of parsed.communityPlayers) {
          if (p?.displayName && !communityPlayers.some((c) => c.id === p.id)) {
            addCommunityPlayer({
              displayName: p.displayName,
              nickname: p.nickname,
              phone: p.phone,
              note: p.note,
            });
            addedPlayers++;
          }
        }
      }
      if (Array.isArray(parsed.matches)) {
        for (const m of parsed.matches) {
          if (m?.id && m?.participants) {
            attachMatch(m);
            addedMatches++;
          }
        }
      }
      recalculateLiveRankings();
      setStatusMsg(`Restored ${addedPlayers} players & ${addedMatches} matches.`);
    } catch {
      setStatusMsg('Invalid backup JSON file.');
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Club Data Backup & Restore">
      <div className="space-y-4 pt-1 pb-6 text-xs" data-testid="backup-restore-sheet">
        <p className="text-neutral-500">
          Export all club members, match history, and rankings to a portable JSON file, or restore from a previous backup.
        </p>

        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between">
          <span>Current Club Data</span>
          <span className="font-mono font-bold">{communityPlayers.length} players • {matches.length} matches</span>
        </div>

        <Button size="lg" variant="primary" fullWidth leadingIcon={<Download className="w-4 h-4" />} onClick={handleExportBackup}>
          Export Full Club Backup (.json)
        </Button>

        <label className="w-full py-3 px-4 rounded-2xl bg-black/5 dark:bg-white/10 font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-black/10">
          <Upload className="w-4 h-4" />
          <span>Restore from Backup (.json)</span>
          <input type="file" accept="application/json,.json" onChange={handleImportBackup} className="hidden" />
        </label>

        {statusMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-center">
            {statusMsg}
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
