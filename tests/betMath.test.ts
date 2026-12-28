import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeCombinedOdds,
  computeDynamicCashOut,
  computePlayerStats,
} from '../src/lib/betMath.ts';
import type { Bet, Match } from '../src/types.ts';

function makeMatch(id: string, oddsPairs: Array<[string, number]>): Match {
  return {
    id,
    sport: 'cricket',
    league: 'Test League',
    title: 'Team A vs Team B',
    status: 'live',
    teamA: { name: 'Team A', shortName: 'TMA', flag: '🏏', score: '120/2' },
    teamB: { name: 'Team B', shortName: 'TMB', flag: '🏏', score: '0/0' },
    marketLabel: 'Match Winner',
    odds: oddsPairs.map(([label, odds], idx) => ({
      id: `${id}-o${idx}`,
      label,
      odds,
    })),
    commentary: [],
    stats: [],
  } as unknown as Match;
}

function makeBet(overrides: Partial<Bet>): Bet {
  return {
    id: 'bet-1',
    matchId: 'm1',
    matchTitle: 'Team A vs Team B',
    selection: 'Team A',
    marketLabel: 'Match Winner',
    odds: 2.0,
    stake: 100,
    potentialPayout: 200,
    settledPayout: 0,
    status: 'open',
    createdAt: Date.now(),
    ...overrides,
  } as Bet;
}

test('computeCombinedOdds multiplies selections and applies 0.92 builder factor', () => {
  assert.equal(computeCombinedOdds([]), 1);
  assert.equal(computeCombinedOdds([1.85]), 1.85);
  assert.equal(computeCombinedOdds([2.0, 1.5]), 3.0);
  assert.equal(computeCombinedOdds([2.0, 1.5], true), 2.76);
  assert.equal(computeCombinedOdds([1.85], true), 1.85);
});

test('computeDynamicCashOut handles single bets and clamps within [25% stake, 95% potential]', () => {
  const matchUp = makeMatch('m1', [['Team A', 1.5]]);
  const bet = makeBet({ stake: 100, odds: 2.0, potentialPayout: 200 });
  const upResult = computeDynamicCashOut(bet, [matchUp]);
  assert.equal(upResult.trend, 'up');
  assert.equal(upResult.offer, 125.33);

  const matchDown = makeMatch('m1', [['Team A', 8.0]]);
  const downResult = computeDynamicCashOut(bet, [matchDown]);
  assert.equal(downResult.trend, 'down');
  assert.equal(downResult.offer, 35);

  const matchExtreme = makeMatch('m1', [['Team A', 1.02]]);
  const capped = computeDynamicCashOut(
    makeBet({ stake: 100, odds: 5.0, potentialPayout: 140 }),
    [matchExtreme]
  );
  assert.equal(capped.offer, 133);
});

test('computeDynamicCashOut handles combo legs for won and lost outcomes', () => {
  const m1 = makeMatch('m1', [['A', 2.0]]);
  const m2 = makeMatch('m2', [['B', 2.0]]);

  const lostLegBet = makeBet({
    stake: 200,
    potentialPayout: 800,
    legs: [
      { matchId: 'm1', matchTitle: 'M1', selection: 'A', marketLabel: 'MW', odds: 2.0, status: 'won' },
      { matchId: 'm2', matchTitle: 'M2', selection: 'B', marketLabel: 'MW', odds: 2.0, status: 'lost' },
    ],
  });
  assert.deepEqual(computeDynamicCashOut(lostLegBet, [m1, m2]), {
    offer: 50,
    trend: 'down',
  });

  const wonLegBet = makeBet({
    stake: 100,
    potentialPayout: 400,
    legs: [
      { matchId: 'm1', matchTitle: 'M1', selection: 'A', marketLabel: 'MW', odds: 2.0, status: 'won' },
      { matchId: 'm2', matchTitle: 'M2', selection: 'B', marketLabel: 'MW', odds: 2.0, status: 'open' },
    ],
  });
  const wonResult = computeDynamicCashOut(wonLegBet, [m1, m2]);
  assert.equal(wonResult.trend, 'up');
  assert.ok(wonResult.offer > 100);
});

test('computePlayerStats calculates net P&L and win rate from settled bets only', () => {
  const bets: Bet[] = [
    makeBet({ id: '1', status: 'open', stake: 500, settledPayout: 0 }),
    makeBet({ id: '2', status: 'won', stake: 100, settledPayout: 220 }),
    makeBet({ id: '3', status: 'lost', stake: 100, settledPayout: 0 }),
    makeBet({ id: '4', status: 'cashed_out', stake: 100, settledPayout: 130 }),
    makeBet({ id: '5', status: 'cashed_out', stake: 100, settledPayout: 80 }),
  ];

  assert.deepEqual(computePlayerStats(bets), {
    playerNetPL: 30,
    playerWinRate: 50,
  });
  assert.deepEqual(computePlayerStats([]), {
    playerNetPL: 0,
    playerWinRate: 0,
  });
});
