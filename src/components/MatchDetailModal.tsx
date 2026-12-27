import { useState } from 'react';
import { MapPin, Users, X } from 'lucide-react';
import { TeamFlag } from './SportsIcons';
import { formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { Translations } from '../lib/i18n';
import type { BetSlipSelection, Match, OddsOption } from '../types';

interface MatchDetailModalProps {
  match: Match | null;
  selectedKeys: Set<string>;
  oddsFormat: OddsFormat;
  t: Translations;
  onClose: () => void;
  onToggleOdds: (selection: BetSlipSelection) => void;
}

type DetailTab = 'markets' | 'scorecard' | 'squads' | 'table' | 'commentary';

export function MatchDetailModal({
  match,
  selectedKeys,
  oddsFormat,
  t,
  onClose,
  onToggleOdds,
}: MatchDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>('markets');
  const [squadSide, setSquadSide] = useState<'A' | 'B'>('A');

  if (!match) return null;

  const hasScorecard = Boolean(
    match.batting?.length ||
      match.bowling?.length ||
      match.fallOfWickets?.length ||
      match.overSummary?.length
  );
  const hasSquads = Boolean(match.squadA?.length || match.squadB?.length);
  const hasTable = Boolean(match.pointsTable?.length || match.topScorers?.length);
  const hasCommentary = Boolean(match.commentary?.length);

  const pickOption = (marketLabel: string, option: OddsOption) => {
    onToggleOdds({
      matchId: match.id,
      matchTitle: match.title,
      sport: match.sport,
      marketLabel,
      selectionId: `${marketLabel}:${option.id}`,
      selection: option.label,
      odds: option.odds,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[430px] max-h-[88vh] bg-[#edf2f9] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Score Header */}
        <div className="bg-white px-4 pt-2.5 pb-3 border-b border-slate-100">
          <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />

          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold text-[#0b57f5] truncate">
                {match.tournament}
              </p>
              <p className="text-[10px] text-slate-500 flex items-center gap-1 truncate mt-0.5">
                <MapPin className="w-3 h-3 shrink-0" />
                {match.venue}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close match details"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-[1fr_1.4fr_1fr] items-center gap-2">
            <div className="flex flex-col items-center">
              <TeamFlag code={match.teamA.code} name={match.teamA.name} size={40} />
              <span className="mt-1 text-xs font-bold text-[#0a1833] truncate max-w-full">
                {match.teamA.name}
              </span>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="font-display text-sm font-extrabold text-[#0a1833]">
                {match.title}
              </span>
              {match.isLive ? (
                <span className="mt-0.5 bg-[#f02835] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {t.live}
                </span>
              ) : (
                <span className="mt-0.5 text-[10px] font-semibold text-slate-500">
                  {match.statusLabel}
                </span>
              )}
              <div className="mt-1 flex items-baseline gap-1">
                <span className="font-display text-base font-extrabold text-[#0a1833] tabular-nums">
                  {match.score}
                </span>
                <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                  ({match.oversOrClock})
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <TeamFlag code={match.teamB.code} name={match.teamB.name} size={40} />
              <span className="mt-1 text-xs font-bold text-[#0a1833] truncate max-w-full">
                {match.teamB.name}
              </span>
            </div>
          </div>

          {match.pitchNote && (
            <p className="mt-2 text-[10.5px] font-medium text-slate-600 bg-[#f4f7fc] rounded-lg px-2.5 py-1.5 text-center">
              {match.pitchNote}
            </p>
          )}

          {/* Live Win Probability Bar */}
          {match.odds.length >= 2 &&
            (() => {
              const pA = 1 / Math.max(1.01, match.odds[0].odds);
              const pB =
                1 / Math.max(1.01, match.odds[match.odds.length === 3 ? 2 : 1].odds);
              const total = pA + pB;
              const pctA = Math.round((pA / total) * 100);
              const pctB = 100 - pctA;
              return (
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                    <span className="text-[#0b57f5] tabular-nums">
                      {match.teamA.shortName} {pctA}%
                    </span>
                    <span className="text-slate-400 font-semibold">Win Probability</span>
                    <span className="text-[#0a1833] tabular-nums">
                      {pctB}% {match.teamB.shortName}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#dce6f7] overflow-hidden flex">
                    <div
                      className="h-full bg-[#0b57f5] transition-all"
                      style={{ width: `${pctA}%` }}
                    />
                    <div
                      className="h-full bg-[#0a1833] transition-all"
                      style={{ width: `${pctB}%` }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* Head-to-Head & Recent Form */}
          {match.h2h && (
            <div className="mt-2 grid grid-cols-3 gap-1.5 bg-[#f4f7fc] rounded-lg px-2 py-1.5 items-center text-center">
              <div className="flex items-center justify-start gap-0.5">
                {match.h2h.formA.map((r, i) => (
                  <span
                    key={`a-${i}`}
                    className={`w-3.5 h-3.5 rounded text-[8.5px] font-extrabold flex items-center justify-center ${
                      r === 'W'
                        ? 'bg-emerald-500 text-white'
                        : r === 'L'
                        ? 'bg-[#f02835] text-white'
                        : 'bg-slate-400 text-white'
                    }`}
                  >
                    {r}
                  </span>
                ))}
              </div>
              <div className="text-[9.5px] font-bold text-slate-600 tabular-nums">
                H2H: {match.h2h.teamAWins} - {match.h2h.teamBWins}
                {match.h2h.draws > 0 ? ` (${match.h2h.draws}D)` : ''}
              </div>
              <div className="flex items-center justify-end gap-0.5">
                {match.h2h.formB.map((r, i) => (
                  <span
                    key={`b-${i}`}
                    className={`w-3.5 h-3.5 rounded text-[8.5px] font-extrabold flex items-center justify-center ${
                      r === 'W'
                        ? 'bg-emerald-500 text-white'
                        : r === 'L'
                        ? 'bg-[#f02835] text-white'
                        : 'bg-slate-400 text-white'
                    }`}
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 5 Scrollable Tabs */}
          <div className="mt-2.5 flex gap-1 bg-[#edf2f9] p-1 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'markets', label: t.markets },
                { id: 'scorecard', label: t.scorecard },
                { id: 'squads', label: t.squads },
                { id: 'table', label: t.pointsTable },
                { id: 'commentary', label: t.commentary },
              ] as { id: DetailTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-8 px-2.5 rounded-lg text-[10.5px] font-bold whitespace-nowrap cursor-pointer transition shrink-0 ${
                  tab === item.id
                    ? 'bg-white text-[#0b57f5] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 pb-6">
          {tab === 'markets' && (
            <>
              <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
                <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                  {match.marketLabel}
                </h4>
                <div
                  className={`grid gap-1.5 ${
                    match.odds.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {match.odds.map((opt) => {
                    const key = `${match.id}:${match.marketLabel}:${opt.id}`;
                    const active = selectedKeys.has(key);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => pickOption(match.marketLabel, opt)}
                        className={`min-h-[46px] rounded-lg px-1.5 py-1.5 flex flex-col items-center justify-center transition cursor-pointer ${
                          active
                            ? 'bg-[#0b57f5] text-white'
                            : 'bg-[#d2e0fb] hover:bg-[#c1d4fa] text-[#0a1833]'
                        }`}
                      >
                        <span className="text-[10px] font-semibold truncate max-w-full">
                          {opt.label}
                        </span>
                        <span className="font-display text-sm font-extrabold tabular-nums mt-0.5">
                          {formatOdds(opt.odds, oddsFormat)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {(match.extraMarkets || []).map((market) => (
                <div
                  key={market.id}
                  className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]"
                >
                  <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                    {market.title}
                  </h4>
                  <div
                    className={`grid gap-1.5 ${
                      market.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                    }`}
                  >
                    {market.options.map((opt) => {
                      const key = `${match.id}:${market.title}:${opt.id}`;
                      const active = selectedKeys.has(key);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => pickOption(market.title, opt)}
                          className={`min-h-[46px] rounded-lg px-1.5 py-1.5 flex flex-col items-center justify-center transition cursor-pointer ${
                            active
                              ? 'bg-[#0b57f5] text-white'
                              : 'bg-[#d2e0fb] hover:bg-[#c1d4fa] text-[#0a1833]'
                          }`}
                        >
                          <span className="text-[10px] font-semibold truncate max-w-full">
                            {opt.label}
                          </span>
                          <span className="font-display text-sm font-extrabold tabular-nums mt-0.5">
                            {formatOdds(opt.odds, oddsFormat)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}

          {tab === 'scorecard' &&
            (hasScorecard ? (
              <div className="space-y-2.5">
                {/* Run Rate Comparison & Over-by-Over Manhattan Graph */}
                {match.overSummary && match.overSummary.length > 0 && (() => {
                  const maxRuns = Math.max(12, ...match.overSummary.map((o) => o.runs));
                  const [runsStr] = match.score.split('/');
                  const currentRuns = Number(runsStr) || 0;
                  const [ovMaj, ovMin = '0'] = match.oversOrClock.replace(' ov', '').split('.');
                  const oversPlayed = (Number(ovMaj) || 0) + (Number(ovMin) || 0) / 6;
                  const crr = oversPlayed > 0 ? currentRuns / oversPlayed : 0;
                  const totalOv = match.totalOvers || 20;
                  const ovLeft = Math.max(0.1, totalOv - oversPlayed);
                  const runsNeeded = match.targetRuns ? Math.max(0, match.targetRuns - currentRuns) : null;
                  const rrr = runsNeeded !== null ? runsNeeded / ovLeft : null;
                  const projected = Math.round(crr * totalOv);

                  return (
                    <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8] space-y-2.5">
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded-lg bg-[#f4f7fc] py-1.5 px-1">
                          <p className="text-[9px] font-semibold text-slate-500">CRR</p>
                          <p className="font-display text-xs font-extrabold text-[#0b57f5] tabular-nums">
                            {crr.toFixed(2)}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#f4f7fc] py-1.5 px-1">
                          <p className="text-[9px] font-semibold text-slate-500">
                            {rrr !== null ? 'RRR' : 'Projected'}
                          </p>
                          <p
                            className={`font-display text-xs font-extrabold tabular-nums ${
                              rrr !== null && rrr > crr ? 'text-[#f02835]' : 'text-emerald-700'
                            }`}
                          >
                            {rrr !== null ? rrr.toFixed(2) : projected}
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#f4f7fc] py-1.5 px-1">
                          <p className="text-[9px] font-semibold text-slate-500">
                            {match.targetRuns ? 'Target' : 'Overs'}
                          </p>
                          <p className="font-display text-xs font-extrabold text-[#0a1833] tabular-nums">
                            {match.targetRuns ? match.targetRuns : `${totalOv}`}
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className="text-[11px] font-extrabold text-[#0a1833]">
                            Over-by-Over Runs
                          </h4>
                          <span className="text-[9px] font-semibold text-slate-400">
                            Red dot = Wicket
                          </span>
                        </div>
                        <div className="flex items-end gap-1 h-[74px] pt-3 px-0.5 overflow-x-auto no-scrollbar">
                          {match.overSummary.map((o) => {
                            const heightPct = Math.max(12, Math.round((o.runs / maxRuns) * 100));
                            return (
                              <div
                                key={o.over}
                                className="flex-1 min-w-[14px] h-full flex flex-col items-center justify-end gap-0.5"
                                title={`Over ${o.over}: ${o.runs} runs${o.wickets ? `, ${o.wickets}W` : ''}`}
                              >
                                <div className="relative w-full flex-1 flex items-end justify-center">
                                  <div
                                    className={`w-full rounded-t-[3px] transition-all ${
                                      o.wickets > 0
                                        ? 'bg-[#f02835]'
                                        : o.runs >= 10
                                        ? 'bg-emerald-500'
                                        : 'bg-[#0b57f5]'
                                    }`}
                                    style={{ height: `${heightPct}%` }}
                                  />
                                  {o.wickets > 0 && (
                                    <span className="w-2 h-2 rounded-full bg-[#f02835] ring-2 ring-white absolute -top-1 left-1/2 -translate-x-1/2" />
                                  )}
                                </div>
                                <span className="text-[8px] font-bold text-slate-400 tabular-nums leading-none">
                                  {o.over}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {match.batting && match.batting.length > 0 && (
                  <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
                    <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                      Batting · {match.teamA.name}
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px] tabular-nums">
                        <thead>
                          <tr className="text-slate-500 border-b border-slate-100">
                            <th className="text-left font-semibold pb-1.5">Batter</th>
                            <th className="text-right font-semibold pb-1.5">R</th>
                            <th className="text-right font-semibold pb-1.5">B</th>
                            <th className="text-right font-semibold pb-1.5">4s</th>
                            <th className="text-right font-semibold pb-1.5">6s</th>
                            <th className="text-right font-semibold pb-1.5">SR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {match.batting.map((b) => (
                            <tr key={b.name}>
                              <td className="py-1.5 pr-2">
                                <p className="font-bold text-[#0a1833]">{b.name}</p>
                                <p className="text-[9.5px] text-slate-400">{b.status}</p>
                              </td>
                              <td className="text-right font-extrabold text-[#0a1833]">{b.runs}</td>
                              <td className="text-right text-slate-600">{b.balls}</td>
                              <td className="text-right text-slate-600">{b.fours}</td>
                              <td className="text-right text-slate-600">{b.sixes}</td>
                              <td className="text-right text-slate-600">
                                {b.balls ? ((b.runs / b.balls) * 100).toFixed(0) : '0'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {match.bowling && match.bowling.length > 0 && (
                  <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
                    <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                      Bowling · {match.teamB.name}
                    </h4>
                    <table className="w-full text-[11px] tabular-nums">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-100">
                          <th className="text-left font-semibold pb-1.5">Bowler</th>
                          <th className="text-right font-semibold pb-1.5">O</th>
                          <th className="text-right font-semibold pb-1.5">R</th>
                          <th className="text-right font-semibold pb-1.5">W</th>
                          <th className="text-right font-semibold pb-1.5">ECON</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {match.bowling.map((bw) => {
                          const [ovInt, ovBalls = '0'] = bw.overs.split('.');
                          const totalOvers = Number(ovInt) + Number(ovBalls) / 6;
                          return (
                            <tr key={bw.name}>
                              <td className="py-1.5 font-bold text-[#0a1833]">{bw.name}</td>
                              <td className="text-right text-slate-600">{bw.overs}</td>
                              <td className="text-right text-slate-600">{bw.runs}</td>
                              <td className="text-right font-extrabold text-[#0b57f5]">
                                {bw.wickets}
                              </td>
                              <td className="text-right text-slate-600">
                                {totalOvers > 0 ? (bw.runs / totalOvers).toFixed(1) : '0.0'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {match.fallOfWickets && match.fallOfWickets.length > 0 && (
                  <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
                    <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                      {t.fallOfWickets}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {match.fallOfWickets.map((f) => (
                        <div
                          key={f.wicket}
                          className="rounded-lg bg-[#f4f7fc] border border-[#e6edf8] px-2.5 py-1.5 text-[10.5px]"
                        >
                          <span className="font-extrabold text-[#f02835] tabular-nums">
                            {f.score} ({f.over})
                          </span>
                          <span className="text-slate-600 ml-1">{f.batter}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl cb-card-shadow p-6 text-center text-xs text-slate-500 border border-[#e6edf8]">
                Detailed scorecard will appear once match stats start updating.
              </div>
            ))}

          {tab === 'squads' &&
            (hasSquads ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-xl border border-[#e6edf8]">
                  <button
                    type="button"
                    onClick={() => setSquadSide('A')}
                    className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer ${
                      squadSide === 'A'
                        ? 'bg-[#0b57f5] text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    {match.teamA.name} (XI)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSquadSide('B')}
                    className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer ${
                      squadSide === 'B'
                        ? 'bg-[#0b57f5] text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    {match.teamB.name} (XI)
                  </button>
                </div>

                <div className="bg-white rounded-xl cb-card-shadow divide-y divide-slate-100 border border-[#e6edf8] overflow-hidden">
                  {((squadSide === 'A' ? match.squadA : match.squadB) || []).map((p, idx) => (
                    <div key={p.name} className="px-3 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0b57f5] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#0a1833]">
                            {p.name}
                            {p.isCaptain && (
                              <span className="ml-1 text-[9px] font-extrabold text-[#0b57f5] bg-[#eff4ff] px-1.5 py-0.5 rounded">
                                C
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-500">{p.role}</p>
                        </div>
                      </div>
                      <Users className="w-3.5 h-3.5 text-slate-300" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl cb-card-shadow p-6 text-center text-xs text-slate-500 border border-[#e6edf8]">
                Playing XI will be announced after the toss.
              </div>
            ))}

          {tab === 'table' &&
            (hasTable ? (
              <div className="space-y-2.5">
                {match.pointsTable && match.pointsTable.length > 0 && (
                  <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
                    <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                      {match.tournament} · Standings
                    </h4>
                    <table className="w-full text-[11px] tabular-nums">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-100">
                          <th className="text-left font-semibold pb-1.5">Team</th>
                          <th className="text-right font-semibold pb-1.5">P</th>
                          <th className="text-right font-semibold pb-1.5">W</th>
                          <th className="text-right font-semibold pb-1.5">L</th>
                          <th className="text-right font-semibold pb-1.5">Pts</th>
                          <th className="text-right font-semibold pb-1.5">NRR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {match.pointsTable.map((row) => (
                          <tr key={row.team}>
                            <td className="py-1.5 font-bold text-[#0a1833]">{row.team}</td>
                            <td className="text-right text-slate-600">{row.played}</td>
                            <td className="text-right text-emerald-700 font-semibold">{row.won}</td>
                            <td className="text-right text-slate-500">{row.lost}</td>
                            <td className="text-right font-extrabold text-[#0b57f5]">{row.pts}</td>
                            <td className="text-right text-slate-600">{row.nrr}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {match.topScorers && match.topScorers.length > 0 && (
                  <div className="bg-white rounded-xl cb-card-shadow p-3 border border-[#e6edf8]">
                    <h4 className="text-xs font-extrabold text-[#0a1833] mb-2">
                      {t.topScorers}
                    </h4>
                    <div className="divide-y divide-slate-50">
                      {match.topScorers.map((s) => (
                        <div key={s.name} className="py-1.5 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-bold text-[#0a1833]">{s.name}</p>
                            <p className="text-[10px] text-slate-500">{s.team}</p>
                          </div>
                          <span className="font-display text-xs font-extrabold text-[#0b57f5] tabular-nums">
                            {s.runs}{' '}
                            {match.sport === 'football'
                              ? 'goals'
                              : match.sport === 'basketball'
                              ? 'PPG'
                              : match.sport === 'tennis'
                              ? 'aces'
                              : 'runs'}
                            {s.wickets ? ` · ${s.wickets} wkts` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl cb-card-shadow p-6 text-center text-xs text-slate-500 border border-[#e6edf8]">
                Series standings are not available for this match yet.
              </div>
            ))}

          {tab === 'commentary' &&
            (hasCommentary ? (
              <div className="bg-white rounded-xl cb-card-shadow divide-y divide-slate-100 border border-[#e6edf8] overflow-hidden">
                {(match.commentary || []).map((item) => {
                  const badgeStyle =
                    item.badgeTone === 'four'
                      ? 'bg-[#0b57f5] text-white'
                      : item.badgeTone === 'six'
                      ? 'bg-emerald-600 text-white'
                      : item.badgeTone === 'wicket'
                      ? 'bg-[#f02835] text-white'
                      : 'bg-slate-100 text-[#0a1833]';
                  return (
                    <div key={item.id} className="p-3 flex items-start gap-2.5">
                      <div className="flex flex-col items-center shrink-0 w-9">
                        <span className="text-[10.5px] font-bold text-slate-500 tabular-nums">
                          {item.over}
                        </span>
                        <span
                          className={`mt-1 w-6 h-6 rounded-full text-[10.5px] font-extrabold flex items-center justify-center ${badgeStyle}`}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#0a1833] leading-relaxed flex-1">
                        {item.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-xl cb-card-shadow p-6 text-center text-xs text-slate-500 border border-[#e6edf8]">
                Live ball-by-ball commentary will appear once the match starts.
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
