import { useState } from 'react';
import { Banknote, Check, Layers, ListChecks, Split, Target, TrendingUp, X, XCircle } from 'lucide-react';
import { formatINR, formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { Translations } from '../lib/i18n';
import type { Bet, Match } from '../types';

interface MyBetsViewProps {
  bets: Bet[];
  matches: Match[];
  busyBetId: string | null;
  oddsFormat?: OddsFormat;
  autoCashOutTargets: Record<string, number>;
  t?: Translations;
  onCashOut: (bet: Bet, amount: number) => void;
  onPartialCashOut: (bet: Bet, cashOutAmount: number, remainingStake: number) => void;
  onSetAutoCashOut: (betId: string, target: number | null) => void;
  onSetLegStatus: (bet: Bet, legIndex: number, status: 'won' | 'lost') => void;
  onSimulateOutcome: (bet: Bet, outcome: 'won' | 'lost') => void;
  onBrowseMatches: () => void;
}

export function computeDynamicCashOut(bet: Bet, matches: Match[]): {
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

export function MyBetsView({
  bets,
  matches,
  busyBetId,
  oddsFormat = 'decimal',
  autoCashOutTargets,
  t,
  onCashOut,
  onPartialCashOut,
  onSetAutoCashOut,
  onSetLegStatus,
  onSimulateOutcome,
  onBrowseMatches,
}: MyBetsViewProps) {
  const [editingAutoId, setEditingAutoId] = useState<string | null>(null);
  const [autoDraft, setAutoDraft] = useState('');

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
          <p className="text-[11px] text-slate-500">
            {t?.partialCashOut ?? '50% Partial'}, {t?.autoCashOut ?? 'Auto CO'} & combo legs
          </p>
        </div>
        <span className="text-[11px] font-bold text-[#0b57f5] bg-[#e7eefb] px-2.5 py-0.5 rounded-full tabular-nums">
          {openBets.length} {t?.openBets ?? 'Open'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
          <p className="text-[10.5px] font-medium text-slate-500">
            {t?.activeStake ?? 'Active Stake'}
          </p>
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
            const canPartial = bet.stake >= 20;
            const partialOffer = Math.round(cashOutOffer * 0.5 * 100) / 100;
            const remainingStake = Math.round(bet.stake * 0.5 * 100) / 100;
            const autoTarget = autoCashOutTargets[bet.id];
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
                          {t?.combo ?? 'Combo'} ({bet.legs!.length})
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

                {/* Leg-by-Leg Combo Status Controls */}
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
                            {leg.matchTitle} · {formatOdds(leg.odds, oddsFormat)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {leg.status === 'won' ? (
                            <span className="text-[9.5px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              ✓ {t?.won ?? 'Won'}
                            </span>
                          ) : leg.status === 'lost' ? (
                            <span className="text-[9.5px] font-bold px-2 py-0.5 rounded bg-red-100 text-[#f02835]">
                              ✗ {t?.lost ?? 'Lost'}
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onSetLegStatus(bet, idx, 'won')}
                                aria-label="Mark leg won"
                                className="w-6 h-6 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onSetLegStatus(bet, idx, 'lost')}
                                aria-label="Mark leg lost"
                                className="w-6 h-6 rounded bg-red-50 hover:bg-red-100 text-[#f02835] flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          )}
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

                {/* Auto Cash-Out Rule Bar */}
                {editingAutoId === bet.id ? (
                  <div className="flex items-center gap-1.5 bg-[#f4f7fc] p-1.5 rounded-lg">
                    <input
                      type="number"
                      min={10}
                      value={autoDraft}
                      onChange={(e) => setAutoDraft(e.target.value)}
                      placeholder="Target ₹"
                      className="flex-1 h-7 px-2 rounded border border-[#cfdbe9] text-xs font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const num = Number(autoDraft);
                        onSetAutoCashOut(bet.id, num >= 10 ? num : null);
                        setEditingAutoId(null);
                      }}
                      className="h-7 px-2.5 rounded bg-[#0b57f5] text-white text-[10.5px] font-bold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAutoId(null)}
                      className="h-7 px-2 text-[10.5px] font-semibold text-slate-500 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-[10.5px]">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAutoId(bet.id);
                        setAutoDraft(autoTarget ? String(autoTarget) : String(Math.round(bet.stake * 1.1)));
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-[#0b57f5] hover:underline cursor-pointer"
                    >
                      <Target className="w-3 h-3" />
                      {autoTarget
                        ? `${t?.autoCashOut ?? 'Auto CO'}: ≥ ₹${autoTarget}`
                        : `Set ${t?.autoCashOut ?? 'Auto CO'}`}
                    </button>
                    {autoTarget && (
                      <button
                        type="button"
                        onClick={() => onSetAutoCashOut(bet.id, null)}
                        className="text-[10px] font-semibold text-slate-400 hover:text-[#f02835] cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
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
                    <span className="truncate tabular-nums">Full ₹{cashOutOffer.toFixed(0)}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || !canPartial}
                    onClick={() => onPartialCashOut(bet, partialOffer, remainingStake)}
                    className="h-8 rounded-lg bg-[#eff4ff] hover:bg-[#d2e0fb] text-[#0b57f5] text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer px-1"
                  >
                    <Split className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate tabular-nums">
                      50% ₹{partialOffer.toFixed(0)}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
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
