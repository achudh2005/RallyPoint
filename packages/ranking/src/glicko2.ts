export interface Glicko2Rating {
  rating: number;
  rd: number; // Rating Deviation (confidence interval)
  volatility: number;
}

export const DEFAULT_GLICKO2: Glicko2Rating = {
  rating: 1500,
  rd: 350,
  volatility: 0.06,
};

const SCALE = 173.7178;

function g(phi: number): number {
  return 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
}

function E(mu: number, muJ: number, phiJ: number): number {
  return 1 / (1 + Math.exp(-g(phiJ) * (mu - muJ)));
}

/**
 * Updates a player's Glicko-2 rating after a match against an opponent (Feature 62).
 */
export function updateGlicko2(
  player: Glicko2Rating,
  opponent: Glicko2Rating,
  score: 1 | 0 | 0.5,
  _tau = 0.5
): Glicko2Rating {
  const mu = (player.rating - 1500) / SCALE;
  const phi = player.rd / SCALE;
  const muJ = (opponent.rating - 1500) / SCALE;
  const phiJ = opponent.rd / SCALE;

  const gPhiJ = g(phiJ);
  const eVal = E(mu, muJ, phiJ);
  const v = 1 / (gPhiJ * gPhiJ * eVal * (1 - eVal) || 0.0001);
  const delta = v * gPhiJ * (score - eVal);

  // Simplified single-step volatility update
  const sigmaPrime = Math.max(0.03, Math.min(0.12, player.volatility + (Math.abs(delta) > phi ? 0.002 : -0.001)));
  const phiStar = Math.sqrt(phi * phi + sigmaPrime * sigmaPrime);
  const phiPrime = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const muPrime = mu + phiPrime * phiPrime * gPhiJ * (score - eVal);

  return {
    rating: Math.round(muPrime * SCALE + 1500),
    rd: Math.max(30, Math.min(350, Math.round(phiPrime * SCALE))),
    volatility: Number(sigmaPrime.toFixed(4)),
    ...{},
  };
}

/**
 * Strength-of-Schedule adjustment factor (Feature 70).
 */
export function computeStrengthOfScheduleMultiplier(opponentAvgRating: number, baseline = 1500): number {
  const diff = opponentAvgRating - baseline;
  return Number(Math.max(0.85, Math.min(1.25, 1 + diff / 1000)).toFixed(3));
}

/**
 * Consistency score 0-100 based on low unforced error rate and steady performance (Feature 74).
 */
export function computeConsistencyScore(pointsWon: number, drops: number, matchesPlayed: number): number {
  if (matchesPlayed === 0) return 50;
  const total = Math.max(1, pointsWon + drops);
  const cleanRatio = pointsWon / total;
  const volumeBonus = Math.min(15, matchesPlayed * 1.5);
  return Math.max(10, Math.min(100, Math.round(cleanRatio * 85 + volumeBonus)));
}

/**
 * Inactivity decay for ratings after > 30 days without a match (Feature 80).
 */
export function applyInactivityDecay(rating: number, daysInactive: number, floor = 1200): number {
  if (daysInactive <= 30) return rating;
  const weeksOver = Math.floor((daysInactive - 30) / 7);
  const decayed = rating - weeksOver * 5;
  return Math.max(floor, Math.round(decayed));
}
