import React from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useAttendanceStore } from '../../store/attendanceStore.js';
import { useRankingStore } from '../../store/rankingStore.js';

export interface AttendanceCheckInSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AttendanceCheckInSheet: React.FC<AttendanceCheckInSheetProps> = ({ isOpen, onClose }) => {
  const { communityPlayers } = useRankingStore();
  const activePlayers = communityPlayers.filter((p) => p.status !== 'ARCHIVED');
  const { checkInsByDate, checkInPlayer, getPlayerCheckInCount } = useAttendanceStore();
  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = checkInsByDate[today] || [];

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Club Attendance & Check-In">
      <div className="space-y-3 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="attendance-checkin-sheet">
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex justify-between items-center">
          <span className="font-bold text-emerald-700 dark:text-emerald-300">Today ({today})</span>
          <Badge variant="success" size="sm">{checkedInToday.length} Checked In</Badge>
        </div>

        {activePlayers.length === 0 ? (
          <p className="text-neutral-400">Add club members in the Players tab to mark daily attendance.</p>
        ) : (
          activePlayers.map((p) => {
            const isHere = checkedInToday.includes(p.id);
            const totalDays = getPlayerCheckInCount(p.id);
            return (
              <div key={p.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                <div>
                  <p className="font-bold">{p.displayName}</p>
                  <p className="text-[10px] text-neutral-400">Total sessions: {totalDays}</p>
                </div>
                <Button size="sm" variant={isHere ? 'secondary' : 'primary'} disabled={isHere} onClick={() => checkInPlayer(p.id, today)}>
                  {isHere ? 'Checked In ✓' : 'Check In'}
                </Button>
              </div>
            );
          })
        )}
      </div>
    </BottomSheet>
  );
};
