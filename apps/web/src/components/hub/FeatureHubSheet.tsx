import React, { useState } from 'react';
import { BottomSheet, GroupedList, GroupedSection, GroupedRow, Badge } from '@rallypoint/ui';
import { FEATURE_CATALOG } from '../../config/featureCatalog.js';
import { useFeatureFlagsStore } from '../../store/featureFlagsStore.js';
import { AiCoachSheet } from './AiCoachSheet.js';
import { VisionLabSheet } from './VisionLabSheet.js';
import { SensorsLabSheet } from './SensorsLabSheet.js';
import { TrainingAcademySheet } from './TrainingAcademySheet.js';
import { HealthRecoverySheet } from './HealthRecoverySheet.js';
import { CommunityHubSheet } from './CommunityHubSheet.js';
import { SocialRewardsSheet } from './SocialRewardsSheet.js';
import { BroadcastHighlightsSheet } from './BroadcastHighlightsSheet.js';
import { GearAcademySheet } from './GearAcademySheet.js';
import { NotificationsCenterSheet } from './NotificationsCenterSheet.js';
import { SystemSyncSecuritySheet } from './SystemSyncSecuritySheet.js';
import { AdminCoachSheet } from './AdminCoachSheet.js';
import { FuturisticLabSheet } from './FuturisticLabSheet.js';
import { FuturePerformanceLabSheet } from './FuturePerformanceLabSheet.js';
import { FutureArenaAcademySheet } from './FutureArenaAcademySheet.js';
import { FutureEcosystemSheet } from './FutureEcosystemSheet.js';
import { ClubProfileDashboardSheet } from '../club/ClubProfileDashboardSheet.js';
import { ClubMatchmakingSheet } from '../club/ClubMatchmakingSheet.js';
import { ShuttleSplitterSheet } from '../club/ShuttleSplitterSheet.js';
import { CourtRotationSheet } from '../club/CourtRotationSheet.js';
import { AttendanceCheckInSheet } from '../club/AttendanceCheckInSheet.js';
import { PairSynergySheet } from '../club/PairSynergySheet.js';
import { BackupRestoreSheet } from '../profile/BackupRestoreSheet.js';
import { CourtChecklistSheet } from '../club/CourtChecklistSheet.js';
import { ClubOpsSuiteSheet } from '../club/ClubOpsSuiteSheet.js';
import { Sparkles, Camera, Cpu, Dumbbell, Heart, Search, Sliders, Trophy, Award, Tv, BookOpen, Bell, Shield, Users, Box, Activity, Compass } from 'lucide-react';

export interface FeatureHubSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeatureHubSheet: React.FC<FeatureHubSheetProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFlags, setShowFlags] = useState(false);
  const [activeSubSheet, setActiveSubSheet] = useState<
    null | 'ai' | 'vision' | 'sensors' | 'training' | 'health' | 'community' | 'social' | 'broadcast' | 'gear' | 'notifications' | 'security' | 'admin' | 'futuristic' | 'futurePerf' | 'futureArena' | 'futureEco' | 'clubProfile' | 'clubMatchmaking' | 'shuttleSplitter' | 'courtRotation' | 'attendance' | 'pairSynergy' | 'backupRestore' | 'courtChecklist' | 'clubOpsSuite'
  >(null);
  const { isFeatureEnabled, toggleFeature, beginnerMode, setBeginnerMode } = useFeatureFlagsStore();

  const matchingFeatures = searchQuery.trim()
    ? FEATURE_CATALOG.filter(
        (f) =>
          f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          f.phaseName.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 20)
    : [];

  return (
    <>
      <BottomSheet isOpen={isOpen} onClose={onClose} title="RallyPoint Pro Hub & Search">
        <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto" data-testid="feature-hub-sheet">
          {/* Global Search (Feature 419) */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 500 features (AI, Drills, Health, Brackets...)"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs focus:outline-hidden"
            />
          </div>

          {matchingFeatures.length > 0 ? (
            <GroupedList>
              <GroupedSection header={`Search Results (${matchingFeatures.length})`}>
                {matchingFeatures.map((f) => (
                  <GroupedRow
                    key={f.id}
                    title={`${f.id}. ${f.name}`}
                    subtitle={`Phase ${f.phase}: ${f.phaseName}`}
                    trailing={
                      <input
                        type="checkbox"
                        checked={isFeatureEnabled(f.id)}
                        onChange={() => toggleFeature(f.id)}
                        aria-label={`Toggle ${f.name}`}
                        className="w-4 h-4 accent-emerald-500"
                      />
                    }
                  />
                ))}
              </GroupedSection>
            </GroupedList>
          ) : (
            <>
              <GroupedList>
                <GroupedSection header="Our Club Facility (Phase 1: 1–99)">
                  <GroupedRow
                    title="Club Player Dashboard & Gear (1–50)"
                    subtitle="Skill level, style, rackets, goals, journal, privacy & QR"
                    leading={<Users className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('clubProfile')}
                  />
                  <GroupedRow
                    title="Club Matchmaking & Invites (51–99)"
                    subtitle="Partner finder, compatibility, queue, invites & rooms"
                    leading={<Sparkles className="w-5 h-5 text-blue-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('clubMatchmaking')}
                  />
                  <GroupedRow
                    title="Shuttlecock Cost & Tube Splitter"
                    subtitle="Split feather/nylon tube costs fairly per session"
                    leading={<Trophy className="w-5 h-5 text-amber-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('shuttleSplitter')}
                  />
                  <GroupedRow
                    title="Court Rotation & Wait-Time Queue"
                    subtitle="Assign next 4 players across Court 1–3 fairly"
                    leading={<Compass className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('courtRotation')}
                  />
                  <GroupedRow
                    title="Daily Club Attendance & Check-In"
                    subtitle="1-tap member check-in & session count tracker"
                    leading={<Users className="w-5 h-5 text-indigo-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('attendance')}
                  />
                  <GroupedRow
                    title="Doubles Pair Synergy Recommender"
                    subtitle="Fair 2v2 splits & historical pair win rates"
                    leading={<Sparkles className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('pairSynergy')}
                  />
                  <GroupedRow
                    title="Club JSON Backup & Restore"
                    subtitle="Export or restore members, matches & rankings"
                    leading={<Shield className="w-5 h-5 text-blue-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('backupRestore')}
                  />
                  <GroupedRow
                    title="Court Lighting & Session Checklist"
                    subtitle="Lights, 1.55m net check, AC, water & first-aid"
                    leading={<Sliders className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('courtChecklist')}
                  />
                  <GroupedRow
                    title="Club Front-Desk & Operations Suite"
                    subtitle="Guest passes, restring queue, lockers, loans & ledger"
                    leading={<Users className="w-5 h-5 text-amber-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('clubOpsSuite')}
                  />
                </GroupedSection>

                <GroupedSection header="Intelligence, Labs & Training (Phases 6–10)">
                  <GroupedRow
                    title="AI Coach & Tactical Intelligence"
                    subtitle="Live tips, debrief, chat coach, weekly plan"
                    leading={<Sparkles className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('ai')}
                  />
                  <GroupedRow
                    title="Vision & Video Analysis Lab"
                    subtitle="Line call, court grid, swing trace, slow-mo"
                    leading={<Camera className="w-5 h-5 text-amber-500" />}
                    trailing={<Badge variant="warning" size="sm">Experimental</Badge>}
                    showChevron
                    onClick={() => setActiveSubSheet('vision')}
                  />
                  <GroupedRow
                    title="Sensors, Wearables & IoT"
                    subtitle="Audio hits, BLE clicker, heart rate, ESP32"
                    leading={<Cpu className="w-5 h-5 text-purple-500" />}
                    trailing={<Badge variant="warning" size="sm">Experimental</Badge>}
                    showChevron
                    onClick={() => setActiveSubSheet('sensors')}
                  />
                  <GroupedRow
                    title="Training & Drills Lab"
                    subtitle="Drill library, shadow caller, reflex game"
                    leading={<Dumbbell className="w-5 h-5 text-blue-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('training')}
                  />
                  <GroupedRow
                    title="Fitness, Health & Recovery"
                    subtitle="Recovery score, hydration, jump & agility"
                    leading={<Heart className="w-5 h-5 text-rose-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('health')}
                  />
                </GroupedSection>

                <GroupedSection header="Community, Booking & Rewards (Phases 11–15)">
                  <GroupedRow
                    title="Tournaments, Clubs & Courts"
                    subtitle="Swiss/Knockout brackets, club chat, UPI booking"
                    leading={<Trophy className="w-5 h-5 text-amber-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('community')}
                  />
                  <GroupedRow
                    title="Social, Quests & Trophy Cabinet"
                    subtitle="Friends, activity feed, XP levels, daily quests"
                    leading={<Award className="w-5 h-5 text-indigo-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('social')}
                  />
                </GroupedSection>

                <GroupedSection header="Broadcast, Gear, Academy & Alerts (Phases 16–20)">
                  <GroupedRow
                    title="Live Broadcast & Highlights"
                    subtitle="Overlays, live link, AI match report, spectator chat"
                    leading={<Tv className="w-5 h-5 text-blue-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('broadcast')}
                  />
                  <GroupedRow
                    title="Gear Bag & Learning Academy"
                    subtitle="Racket tracker, bag checklist, courses & umpire quiz"
                    leading={<BookOpen className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('gear')}
                  />
                  <GroupedRow
                    title="Notifications, Inbox & Quiet Hours"
                    subtitle="In-app inbox, quiet hours, .ics calendar sync"
                    leading={<Bell className="w-5 h-5 text-amber-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('notifications')}
                  />
                </GroupedSection>

                <GroupedSection header="System, Admin & Futuristic Labs (Phases 21–25)">
                  <GroupedRow
                    title="UX, Sync, Security & 2FA"
                    subtitle="AMOLED, one-hand, wet-hands, biometric, recovery codes"
                    leading={<Shield className="w-5 h-5 text-emerald-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('security')}
                  />
                  <GroupedRow
                    title="Admin & Coach Organizer"
                    subtitle="Student roster, attendance, fees, verification queue"
                    leading={<Users className="w-5 h-5 text-blue-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('admin')}
                  />
                  <GroupedRow
                    title="Futuristic AR, VR & Plugin Lab"
                    subtitle="AR trajectory, digital twin, cross-sport, plugins"
                    leading={<Box className="w-5 h-5 text-purple-500" />}
                    trailing={<Badge variant="warning" size="sm">Experimental</Badge>}
                    showChevron
                    onClick={() => setActiveSubSheet('futuristic')}
                  />
                </GroupedSection>

                <GroupedSection header="Next-Gen Futuristic Suite (Features 501–800)">
                  <GroupedRow
                    title="Future Performance Labs (501–600)"
                    subtitle="Neural biomechanics, spatial court, AI director, HRV"
                    leading={<Activity className="w-5 h-5 text-emerald-500" />}
                    trailing={<Badge variant="accent" size="sm">New</Badge>}
                    showChevron
                    onClick={() => setActiveSubSheet('futurePerf')}
                  />
                  <GroupedRow
                    title="AR/VR, Pro Tourney & Access (601–700)"
                    subtitle="Metaverse, BWF cards, talent scout, sunlit/lefty UI"
                    leading={<Compass className="w-5 h-5 text-indigo-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('futureArena')}
                  />
                  <GroupedRow
                    title="Edge, Venue, Multi-Sport & SDK (701–800)"
                    subtitle="Hash chain, dynamic pricing, pickleball/squash, OBS"
                    leading={<Cpu className="w-5 h-5 text-cyan-500" />}
                    showChevron
                    onClick={() => setActiveSubSheet('futureEco')}
                  />
                </GroupedSection>

                <GroupedSection header="Feature Flags & Beginner Mode (437)">
                  <GroupedRow
                    title="Beginner Simple Mode"
                    subtitle="Hide advanced labs to keep scoring minimal"
                    trailing={
                      <input
                        type="checkbox"
                        checked={beginnerMode}
                        onChange={(e) => setBeginnerMode(e.target.checked)}
                        className="w-4 h-4 accent-emerald-500"
                      />
                    }
                  />
                  <GroupedRow
                    title="Manage All 500 Feature Flags"
                    subtitle="Enable or disable individual capabilities"
                    leading={<Sliders className="w-5 h-5 text-neutral-400" />}
                    showChevron
                    onClick={() => setShowFlags((v) => !v)}
                  />
                </GroupedSection>
              </GroupedList>

              {showFlags && (
                <div className="space-y-1.5 px-1">
                  {FEATURE_CATALOG.slice(0, 40).map((f) => (
                    <label
                      key={f.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs"
                    >
                      <span>{f.id}. {f.name}</span>
                      <input
                        type="checkbox"
                        checked={isFeatureEnabled(f.id)}
                        onChange={() => toggleFeature(f.id)}
                        className="w-4 h-4 accent-emerald-500"
                      />
                    </label>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </BottomSheet>

      <AiCoachSheet isOpen={activeSubSheet === 'ai'} onClose={() => setActiveSubSheet(null)} />
      <VisionLabSheet isOpen={activeSubSheet === 'vision'} onClose={() => setActiveSubSheet(null)} />
      <SensorsLabSheet isOpen={activeSubSheet === 'sensors'} onClose={() => setActiveSubSheet(null)} />
      <TrainingAcademySheet isOpen={activeSubSheet === 'training'} onClose={() => setActiveSubSheet(null)} />
      <HealthRecoverySheet isOpen={activeSubSheet === 'health'} onClose={() => setActiveSubSheet(null)} />
      <CommunityHubSheet isOpen={activeSubSheet === 'community'} onClose={() => setActiveSubSheet(null)} />
      <SocialRewardsSheet isOpen={activeSubSheet === 'social'} onClose={() => setActiveSubSheet(null)} />
      <BroadcastHighlightsSheet isOpen={activeSubSheet === 'broadcast'} onClose={() => setActiveSubSheet(null)} />
      <GearAcademySheet isOpen={activeSubSheet === 'gear'} onClose={() => setActiveSubSheet(null)} />
      <NotificationsCenterSheet isOpen={activeSubSheet === 'notifications'} onClose={() => setActiveSubSheet(null)} />
      <SystemSyncSecuritySheet isOpen={activeSubSheet === 'security'} onClose={() => setActiveSubSheet(null)} />
      <AdminCoachSheet isOpen={activeSubSheet === 'admin'} onClose={() => setActiveSubSheet(null)} />
      <FuturisticLabSheet isOpen={activeSubSheet === 'futuristic'} onClose={() => setActiveSubSheet(null)} />
      <FuturePerformanceLabSheet isOpen={activeSubSheet === 'futurePerf'} onClose={() => setActiveSubSheet(null)} />
      <FutureArenaAcademySheet isOpen={activeSubSheet === 'futureArena'} onClose={() => setActiveSubSheet(null)} />
      <FutureEcosystemSheet isOpen={activeSubSheet === 'futureEco'} onClose={() => setActiveSubSheet(null)} />
      <ClubProfileDashboardSheet isOpen={activeSubSheet === 'clubProfile'} onClose={() => setActiveSubSheet(null)} />
      <ClubMatchmakingSheet isOpen={activeSubSheet === 'clubMatchmaking'} onClose={() => setActiveSubSheet(null)} />
      <ShuttleSplitterSheet isOpen={activeSubSheet === 'shuttleSplitter'} onClose={() => setActiveSubSheet(null)} />
      <CourtRotationSheet isOpen={activeSubSheet === 'courtRotation'} onClose={() => setActiveSubSheet(null)} />
      <AttendanceCheckInSheet isOpen={activeSubSheet === 'attendance'} onClose={() => setActiveSubSheet(null)} />
      <PairSynergySheet isOpen={activeSubSheet === 'pairSynergy'} onClose={() => setActiveSubSheet(null)} />
      <BackupRestoreSheet isOpen={activeSubSheet === 'backupRestore'} onClose={() => setActiveSubSheet(null)} />
      <CourtChecklistSheet isOpen={activeSubSheet === 'courtChecklist'} onClose={() => setActiveSubSheet(null)} />
      <ClubOpsSuiteSheet isOpen={activeSubSheet === 'clubOpsSuite'} onClose={() => setActiveSubSheet(null)} />
    </>
  );
};
