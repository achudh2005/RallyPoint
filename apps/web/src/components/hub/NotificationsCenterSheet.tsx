import React from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useGearAcademyStore } from '../../store/gearAcademyStore.js';
import { Bell, Calendar } from 'lucide-react';

export interface NotificationsCenterSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsCenterSheet: React.FC<NotificationsCenterSheetProps> = ({ isOpen, onClose }) => {
  const ga = useGearAcademyStore();

  const downloadIcsReminder = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'SUMMARY:RallyPoint Badminton Match',
      'DESCRIPTION:Scheduled via RallyPoint',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\n');
    const blob = new Blob([ics], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rallypoint-match.ics';
    a.click();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Notifications, Inbox & Quiet Hours">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="notifications-sheet">
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <label className="flex justify-between items-center">
            <span className="font-semibold">Quiet Hours ({ga.quietStart}–{ga.quietEnd})</span>
            <input
              type="checkbox"
              checked={ga.quietHoursEnabled}
              onChange={(e) => ga.updateNotificationPrefs({ quietHoursEnabled: e.target.checked })}
              className="accent-emerald-500"
            />
          </label>
          <label className="flex justify-between items-center">
            <span className="font-semibold">Voice Match-Point Announcements</span>
            <input
              type="checkbox"
              checked={ga.voiceAnnouncements}
              onChange={(e) => ga.updateNotificationPrefs({ voiceAnnouncements: e.target.checked })}
              className="accent-emerald-500"
            />
          </label>
          <Button size="sm" variant="secondary" fullWidth onClick={downloadIcsReminder} leadingIcon={<Calendar className="w-3.5 h-3.5" />}>
            Export Calendar Reminder (.ics)
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
              <Bell className="w-3.5 h-3.5" /> In-App Inbox ({ga.inbox.filter((i) => !i.read).length} unread)
            </span>
            <button type="button" onClick={ga.markAllRead} className="text-emerald-500 font-semibold">
              Mark all read
            </button>
          </div>
          {ga.inbox.map((msg) => (
            <div key={msg.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-bold">{msg.title}</span>
                {!msg.read && <Badge variant="accent" size="sm">New</Badge>}
              </div>
              <p className="text-neutral-500">{msg.body}</p>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
};
