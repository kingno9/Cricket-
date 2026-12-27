import { Banknote, Layers, ListChecks, TrendingUp, XCircle } from 'lucide-react';
import { formatINR, formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { Translations } from '../lib/i18n';
import type { Bet, Match } from '../types';

interface MyBetsViewProps {
  bets: Bet[];
  matches: Match[];
  busyBetId: string | null;
  oddsFormat?: OddsFormat;
  t?: Translations;
  onCashOut: (bet: Bet, amount: number) => void;
  onSimulateOutcome: (bet: Bet, outcome: 'won' | 'lost') => void;
  onBrowseMatches: () => void;
}

function computeDynamicCashOut(bet: Bet, matches: Match[]): {
  offer: number;
  trend: 'up' | 'down' | 'flat';
} {
  let ratio = 0.94;
  if (bet.legs && bet.legs.length > 0) {
    let liveProduct = 1;
    let foundAny = false;
    for (const leg of bet.legs) {
      const m = matches.find((x) => x.id === leg.matchId);
      const opt = m?.odds.find((o) => o.label === leg.selection);
      if (opt && opt.odds > 1.01) {
        liveProduct *= leg.odds / opt.odds;
        foundAny = true;
      }
    }
    if (foundAny) {
      ratio = Math.max(0.35, Math.min(1.45, 0.94 * liveProduct));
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

export function MyBetsView({
  bets,
  matches,
  busyBetId,
  oddsFormat = 'decimal',
  t,
  onCashOut,
  onSimulateOutcome,
  onBrowseMatches,
}: MyBetsViewProps) {
  const openBets = bets.filter((b) => b.status === 'open');
  const totalStaked = openBets.reduce((sum, b) => sum + b.stake, 0);
  const totalPotential = openBets.reduce((sum, b) => sum + b.potentialPayout, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#0a1833]">
            {t?.myBets ?? 'My Bets'}
          </h2>
          <p className="text-[11px] text-slate-500">Live cash-out, legs & settlement</p>
        </div>
        <span className="text-[11px] font-bold text-[#0b57f5] bg-[#e7eefb] px-2.5 py-0.5 rounded-full tabular-nums">
          {openBets.length} {t?.openBets ?? 'Open'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
          <p className="text-[10.5px] font-medium text-slate-500">{t?.activeStake ?? 'Active Stake'}</p>
          <p className="font-display text-base font-extrabold text-[#0a1833] tabular-nums mt-0.5">
            {formatINR(totalStaked)}
          </p>
        </div>
        <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
          <p className="text-[10.5px] font-medium text-slate-500">
            {t?.potentialReturn ?? 'Potential Return'}
          </p>
          <p className="font-display text-base font-extrabold text-[#0b57f5] tabular-nums mt-0.5">
            {formatINR(totalPotential)}
          </p>
        </div>
      </div>

      {openBets.length === 0 ? (
        <div className="bg-white rounded-xl cb-card-shadow p-6 text-center border border-[#e6edf8]">
          <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#0b57f5] flex items-center justify-center mx-auto mb-2.5">
            <ListChecks className="w-5 h-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#0a1833]">
            {t?.noOpenBets ?? 'No open bets'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Tap any odds on Live Matches to place your bet.
          </p>
          <button
            type="button"
            onClick={onBrowseMatches}
            className="mt-3.5 inline-flex items-center justify-center bg-[#0b57f5] hover:bg-[#0847cc] text-white font-semibold px-4 py-2 rounded-full text-xs transition cursor-pointer"
          >
            {t?.exploreMatches ?? 'Explore Matches'}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {openBets.map((bet) => {
            const { offer: cashOutOffer, trend } = computeDynamicCashOut(bet, matches);
            const isBusy = busyBetId === bet.id;
            const isCombo = Boolean(bet.legs && bet.legs.length >= 2);
            return (
              <article
                key={bet.id}
                className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 font-medium">
                      {isCombo ? (
                        <span className="inline-flex items-center gap-0.5 text-[#0b57f5] font-bold">
                          <Layers className="w-3 h-3" />
                          Combo ({bet.legs!.length} Legs)
                        </span>
                      ) : (
                        <>
                          <span className="capitalize">{bet.sport}</span>
                          <span aria-hidden="true">·</span>
                          <span>{bet.matchTitle}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-sm font-extrabold text-[#0a1833] mt-0.5 truncate">
                      {isCombo ? `${bet.legs!.length}-Leg Accumulator` : bet.selection}
                    </h3>
                  </div>
                  <span className="shrink-0 bg-[#d2e0fb] text-[#0a1833] font-display font-extrabold text-xs px-2.5 py-0.5 rounded-lg tabular-nums">
                    {formatOdds(bet.odds, oddsFormat)}
                  </span>
                </div>

                {/* Structured Combo Legs */}
                {isCombo && (
                  <div className="rounded-lg bg-[#f4f7fc] border border-[#e6edf8] divide-y divide-[#e6edf8]">
                    {bet.legs!.map((leg, idx) => (
                      <div
                        key={`${leg.matchId}-${idx}`}
                        className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10.5px]"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#0a1833] truncate">{leg.selection}</p>
                          <p className="text-[9.5px] text-slate-500 truncate">
                            {leg.matchTitle} · {leg.marketLabel}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-bold text-[#0b57f5] tabular-nums">
                            {formatOdds(leg.odds, oddsFormat)}
                          </span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            {leg.status === 'won' ? 'Won' : leg.status === 'lost' ? 'Lost' : 'Live'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 py-2 border-y border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Stake</span>
                    <span className="font-bold text-[#0a1833] tabular-nums">
                      {formatINR(bet.stake)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">To Win</span>
                    <span className="font-bold text-[#0b57f5] tabular-nums">
                      {formatINR(bet.potentialPayout)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onCashOut(bet, cashOutOffer)}
                    className={`h-8 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer px-1 ${
                      trend === 'up'
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                        : trend === 'down'
                        ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                        : 'bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0a1833]'
                    }`}
                  >
                    <Banknote className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate tabular-nums">₹{cashOutOffer.toFixed(0)}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSimulateOutcome(bet, 'won')}
                    className="h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer px-1"
                  >
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    {t?.won ?? 'Won'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSimulateOutcome(bet, 'lost')}
                    className="h-8 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-[#f02835] text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer px-1"
                  >
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                    {t?.lost ?? 'Lost'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
