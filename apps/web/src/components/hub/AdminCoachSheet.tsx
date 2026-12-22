import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useUxAdminStore } from '../../store/uxAdminStore.js';
import { useRankingStore } from '../../store/rankingStore.js';
import { Users, CheckCircle2 } from 'lucide-react';

export interface AdminCoachSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminCoachSheet: React.FC<AdminCoachSheetProps> = ({ isOpen, onClose }) => {
  const ua = useUxAdminStore();
  const { matches, communityPlayers } = useRankingStore();
  const [studentName, setStudentName] = useState('');
  const [batchName, setBatchName] = useState('Morning Batch');

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Admin & Coach Organizer">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="admin-coach-sheet">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
            <p className="text-lg font-black">{communityPlayers.length}</p>
            <p className="text-[10px] text-neutral-400">Players</p>
          </div>
          <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
            <p className="text-lg font-black">{matches.length}</p>
            <p className="text-[10px] text-neutral-400">Matches</p>
          </div>
          <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
            <p className="text-lg font-black">{ua.students.length}</p>
            <p className="text-[10px] text-neutral-400">Students</p>
          </div>
        </div>

        {/* Student Management, Attendance & Fees (462-466) */}
        <div className="space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> Coach Student Roster
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Student name..."
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            />
            <select
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              className="px-2 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            >
              <option>Morning Batch</option>
              <option>Evening Batch</option>
              <option>Elite Squad</option>
            </select>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!studentName.trim()) return;
                ua.addStudent(studentName.trim(), batchName);
                setStudentName('');
              }}
            >
              Add
            </Button>
          </div>

          {ua.students.map((st) => (
            <div key={st.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
              <div>
                <p className="font-bold">{st.name}</p>
                <p className="text-[10px] text-neutral-400">{st.batch} • Attendance: {st.attendanceCount}</p>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => ua.markAttendance(st.id)}>
                  +Present
                </Button>
                <button
                  type="button"
                  onClick={() => ua.toggleStudentFee(st.id)}
                  className={`px-2 py-1 rounded-lg font-bold ${st.feePaid ? 'bg-emerald-500/20 text-emerald-600' : 'bg-amber-500/20 text-amber-600'}`}
                >
                  {st.feePaid ? 'Paid' : 'Due'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dispute & Verification Queue (445, 470) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase text-[10px] text-neutral-400">Verification &amp; Dispute Queue</span>
            <Badge variant="success" size="sm">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Clean
            </Badge>
          </div>
          {ua.disputes.length === 0 ? (
            <p className="text-neutral-400">No disputed matches pending review.</p>
          ) : (
            ua.disputes.map((d) => (
              <div key={d.id} className="flex justify-between items-center">
                <span>{d.matchTitle}: {d.reason}</span>
                <Button size="sm" variant="primary" onClick={() => ua.resolveDispute(d.id)}>
                  {d.status === 'RESOLVED' ? 'Resolved' : 'Approve'}
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
