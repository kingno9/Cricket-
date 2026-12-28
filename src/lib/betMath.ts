import type { Bet, Match } from '../types';

export function computeDynamicCashOut(
  bet: Bet,
  matches: Match[]
): {
  offer: number;
  trend: 'up' | 'down' | 'flat';
} {
  let ratio = 0.94;
  if (bet.legs && bet.legs.length > 0) {
    let liveProduct = 1;
    let foundAny = false;
    for (const leg of bet.legs) {
      if (leg.status === 'lost') {
        return { offer: Math.round(bet.stake * 0.25 * 100) / 100, trend: 'down' };
      }
      if (leg.status === 'won') {
        liveProduct *= 1.18;
        foundAny = true;
        continue;
      }
      const m = matches.find((x) => x.id === leg.matchId);
      const opt = m?.odds.find((o) => o.label === leg.selection);
      if (opt && opt.odds > 1.01) {
        liveProduct *= leg.odds / opt.odds;
        foundAny = true;
      }
    }
    if (foundAny) {
      ratio = Math.max(0.35, Math.min(1.55, 0.94 * liveProduct));
    }
  } else {
    const m = matches.find((x) => x.id === bet.matchId);
    const opt = m?.odds.find((o) => o.label === bet.selection);
    if (opt && opt.odds > 1.01) {
      ratio = Math.max(0.35, Math.min(1.45, 0.94 * (bet.odds / opt.odds)));
    }
  }
  const raw = Math.round(bet.stake * ratio * 100) / 100;
  const maxOffer = Math.round(bet.potentialPayout * 0.95 * 100) / 100;
  const minOffer = Math.round(bet.stake * 0.25 * 100) / 100;
  const offer = Math.max(minOffer, Math.min(maxOffer, raw));
  const trend = ratio > 0.97 ? 'up' : ratio < 0.91 ? 'down' : 'flat';
  return { offer, trend };
}

export function computeCombinedOdds(oddsList: number[], isSameMatchBuilder = false): number {
  if (oddsList.length === 0) return 1;
  const raw = oddsList.reduce((acc, odd) => acc * odd, 1);
  return Math.round(raw * (isSameMatchBuilder && oddsList.length >= 2 ? 0.92 : 1) * 100) / 100;
}

export function computePlayerStats(bets: Bet[]): { playerNetPL: number; playerWinRate: number } {
  const settled = bets.filter((b) => b.status !== 'open');
  const totalStaked = settled.reduce((s, b) => s + b.stake, 0);
  const totalReturned = settled.reduce(
    (s, b) => s + (b.status === 'won' || b.status === 'cashed_out' ? b.settledPayout : 0),
    0
  );
  const wins = settled.filter(
    (b) => b.status === 'won' || (b.status === 'cashed_out' && b.settledPayout > b.stake)
  ).length;
  return {
    playerNetPL: Math.round((totalReturned - totalStaked) * 100) / 100,
    playerWinRate: settled.length > 0 ? Math.round((wins / settled.length) * 100) : 0,
  };
}
