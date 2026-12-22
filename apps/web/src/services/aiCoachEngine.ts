import type { LeaderboardEntry, PlayerStats, RankingMatch } from '@rallypoint/ranking';

export interface TacticalTip {
  id: string;
  title: string;
  advice: string;
  evidence: string; // Feature 120: Explainable AI
  confidence: number; // 0-100
}

export function generateAiDebrief(
  playerStats: LeaderboardEntry<PlayerStats> | undefined,
  matches: RankingMatch[]
): {
  summary: string;
  tips: TacticalTip[];
  weeklyPlan: string[];
  tiltDetected: boolean;
  upsetAlert: string | null;
} {
  if (!playerStats) {
    return {
      summary: 'Play your first match to unlock personalized AI tactical debriefs and weekly plans.',
      tips: [
        {
          id: 'tip-baseline',
          title: 'Establish Baseline',
          advice: 'Track points and drops in your next match so the AI Coach can analyze shot patterns.',
          evidence: '0 completed matches recorded so far.',
          confidence: 95,
        },
      ],
      weeklyPlan: ['Mon: 15 min footwork ladder', 'Wed: Net kill & lift accuracy', 'Sat: 2 practice sets'],
      tiltDetected: false,
      upsetAlert: null,
    };
  }

  const s = playerStats.stats;
  const dropRatio = s.drops / Math.max(1, s.pointsWon + s.drops);
  const tiltDetected = dropRatio > 0.45 && s.matchesPlayed >= 1;

  const tips: TacticalTip[] = [
    {
      id: 'tip-shot',
      title: 'Shot Selection Advisor',
      advice:
        dropRatio > 0.35
          ? 'Reduce risky sideline smashes under pressure; use high deep clears to reset.'
          : 'Your offensive efficiency is strong — attack the mid-court flat drives and net kills.',
      evidence: `Based on ${s.pointsWon} points won vs ${s.drops} drops (${Math.round(dropRatio * 100)}% error share).`,
      confidence: 88,
    },
    {
      id: 'tip-serve',
      title: 'Serve Strategy Optimizer',
      advice: 'Mix low backhand serves to the T with occasional flick serves when opponents crowd the front line.',
      evidence: `Serve regains: ${s.serveRegainedTotal || 0} across ${s.matchesPlayed} matches.`,
      confidence: 84,
    },
    {
      id: 'tip-formation',
      title: 'Doubles Formation Advisor',
      advice: 'Shift to front-and-back immediately after a steep smash; side-by-side when lifting high.',
      evidence: `Win rate: ${s.winRate.toFixed(0)}% (${s.wins}W-${s.losses}L).`,
      confidence: 90,
    },
  ];

  const weeklyPlan = [
    dropRatio > 0.35 ? 'Tue: 20 min consistency & defensive lift drill' : 'Tue: 20 min jump-smash & net kill combo',
    'Thu: 15 min 6-corner shadow footwork',
    'Sat: Match play focusing on clutch points (18+)',
  ];

  const upsetAlert =
    s.winRate < 50 && (s.clutchPointsTotal || 0) >= 3
      ? 'High upset potential: strong clutch point conversion despite lower win rate.'
      : null;

  return {
    summary: `${playerStats.name} holds a ${s.winRate.toFixed(0)}% win rate across ${matches.length} community matches with ${s.pointsWon} points won and ${s.drops} drops.`,
    tips,
    weeklyPlan,
    tiltDetected,
    upsetAlert,
  };
}

export function answerCoachQuestion(
  question: string,
  playerStats: LeaderboardEntry<PlayerStats> | undefined
): string {
  const q = question.toLowerCase();
  if (!playerStats) {
    return 'No match data yet. Score a match first and I will analyze your stats!';
  }
  const s = playerStats.stats;
  if (q.includes('drop') || q.includes('error') || q.includes('weak')) {
    return `You have ${s.drops} drops vs ${s.pointsWon} points won. Focus on higher margin clears when off-balance.`;
  }
  if (q.includes('win') || q.includes('rank') || q.includes('prob')) {
    return `Your win rate is ${s.winRate.toFixed(1)}% (${s.wins}W-${s.losses}L) at Rank #${playerStats.rank}.`;
  }
  if (q.includes('serve')) {
    return `You have ${s.serveRegainedTotal || 0} serve regains. Keep low serves tight to the net tape.`;
  }
  return `Based on ${s.matchesPlayed} matches (${s.pointsWon} pts, ${s.drops} drops), keep attacking the net and minimizing unforced drops.`;
}
