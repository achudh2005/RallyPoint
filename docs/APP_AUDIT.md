# RallyPoint — Codebase Audit (Step 0)

**Date:** 2026-12-21  
**Baseline Version:** `v1.3.2` (`6a70efe`)

## 1. Tech Stack
- **Frontend (`apps/web`):** React 18, Vite 5, TypeScript, Tailwind CSS, Zustand, Framer Motion, Lucide React, Dexie (IndexedDB), Capacitor (Android)
- **Shared Packages:**
  - `@rallypoint/engine`: Core event-sourced match state machine (`applyEvent`, `replay`, `getStats`)
  - `@rallypoint/scoring-rules`: BWF Rally 21/15/11, Service Point 15/11, Custom rules, Shutout rule, Doubles rotation, Streak detector, Player POINT/DROP/Both-Fault actions
  - `@rallypoint/ranking`: Elo & category leaderboards, team rankings, Match MVP & Fighter awards, season management
  - `@rallypoint/ui`: iOS-style design system (`BottomSheet`, `Button`, `SegmentedControl`, `GroupedList`, `ScoreNumberRoll`, `ThemeProvider`, `Haptics`)
  - `@rallypoint/db`: Prisma ORM + PostgreSQL schema + repositories + analytics rollups
- **Backend (`apps/api`):** Node.js, Express, Prisma, PostgreSQL, Socket.IO, Zod validation, JWT auth, Swagger
- **CI/CD:** GitHub Actions cloud Android APK builds (signed release + debug APKs), Vitest unit/integration tests, Playwright E2E tests

## 2. Folder Structure
- `apps/web/src/components/` — `play/`, `scoring/`, `rankings/`, `players/`, `profile/`, `summary/`, `analytics/`, `scoreboard/`, `effects/`, `tournaments/`, `onboarding/`, `mobile/`, `navigation/`
- `apps/web/src/store/` — `matchStore.ts`, `rankingStore.ts`, `alertsSettingsStore.ts`, `scoringBridge.ts`
- `apps/web/src/db/` — Dexie IndexedDB & Capacitor mobile storage
- `apps/web/src/mobile/` — `haptics.ts`, `keepAwake.ts`, `backButton.ts`, `notifications.ts`, `nativeShare.ts`, `statusBar.ts`, `updateChecker.ts`
- `apps/api/src/` — `routes/` (`authRoutes`, `matchRoutes`, `playerRoutes`, `rankingRoutes`, `adminRankingRoutes`), `services/`, `sockets/`, `middleware/`
- `packages/` — `engine`, `scoring-rules`, `ranking`, `ui`, `db`

## 3. Database Schema (`packages/db/prisma/schema.prisma`)
- `User`, `Player`, `Team`, `TeamMember`, `Match`, `MatchParticipant`, `MatchGame`, `MatchEvent`, `MatchAward`, `RankingConfig`, `RankingSnapshot`, `Tournament`, `AuditLog`

## 4. Existing Capabilities (Pre-500 Expansion)
- **Live Scoring:** One-tap POINT/DROP per player, auto-dropper attribution popup in doubles, Both-Fault (0.5 split), Undo timeline, serve indicator, auto server rotation, interval modal, game/match point & deuce banners, TV scoreboard mode, keep-awake, Android back button handling, quick edit sheet, shot-type tagging modal.
- **Formats & Rules:** Rally 21/15/11, Service Point 15/11, Custom rule builder (target, win-by, cap), Shutout rule (7-0) with celebration animation, Best-of-1/3/5, Singles & Doubles.
- **Profiles & Identity:** Add/Edit/Archive/Restore players, bulk import, duplicate merge, player profile sheet with rank, stats, trophy shelf, strengths, shareable cards.
- **Rankings & Stats:** Elo & category leaderboards (Overall, Wins, Points, Drops, Net, Clutch, MVPs, Shutouts, Teams), rank movement arrows, rebuild CLI, Momentum chart, Score progression chart, Shot heatmap, Win probability chart, Pressure points tracker, Match MVP & Fighter, CSV/JSON export.
- **UX & Offline:** iOS-style UI, Light/Dark mode, large text mode, onboarding tour, offline-first IndexedDB storage, signed APK pipeline, in-app update checker, bug report exporter.

## 5. Known Gaps / Areas for 500-Feature Expansion
- **Feature Flags Registry:** Need a centralized feature-flag store (`featureFlagsStore.ts`) so all 500 features can be toggled on/off cleanly without cluttering beginner UI.
- **Global Search & Hub Navigation:** Need a clean Hub / More / Explore drawer or sheet accessible from Profile/Play so Phases 6–25 (AI Coach, Video/CV, Sensors, Training, Health, Tournaments, Clubs, Booking, Social, Gamification, Streaming, Highlights, Gear, Academy, Notifications, Offline/Sync, Security, Admin, Futuristic) have visible, organized entry points without cluttering the 4-tab layout.
- **Additive Data Persistence:** All new modules will persist to versioned `localStorage`/IndexedDB stores and additive Prisma/API endpoints without wiping or breaking existing `rallypoint_ranking_state_v2` or `db.matches` data.
