import { useState } from 'react';
import { MapPin, X } from 'lucide-react';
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

export function MatchDetailModal({
  match,
  selectedKeys,
  oddsFormat,
  t,
  onClose,
  onToggleOdds,
}: MatchDetailModalProps) {
  const [tab, setTab] = useState<'markets' | 'scorecard' | 'commentary'>('markets');

  if (!match) return null;

  const hasScorecard = Boolean(match.batting?.length || match.bowling?.length);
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

          {/* Live Win Probability Bar (implied from current odds) */}
          {match.odds.length >= 2 && (() => {
            const pA = 1 / Math.max(1.01, match.odds[0].odds);
            const pB = 1 / Math.max(1.01, match.odds[match.odds.length === 3 ? 2 : 1].odds);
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
                  <div className="h-full bg-[#0b57f5] transition-all" style={{ width: `${pctA}%` }} />
                  <div className="h-full bg-[#0a1833] transition-all" style={{ width: `${pctB}%` }} />
                </div>
              </div>
            );
          })()}

          {/* Head-to-Head & Recent Form */}
          {match.h2h && (
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 bg-[#f4f7fc] rounded-lg px-2 py-1.5 items-center text-center">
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

          {/* Tabs */}
          <div className="mt-2.5 grid grid-cols-3 gap-1 bg-[#edf2f9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('markets')}
              className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                tab === 'markets' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.markets}
            </button>
            <button
              type="button"
              onClick={() => setTab('scorecard')}
              className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                tab === 'scorecard' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.scorecard}
            </button>
            <button
              type="button"
              onClick={() => setTab('commentary')}
              className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                tab === 'commentary' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.commentary}
            </button>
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
                              <td className="text-right font-extrabold text-[#0b57f5]">{bw.wickets}</td>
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
              </div>
            ) : (
              <div className="bg-white rounded-xl cb-card-shadow p-6 text-center text-xs text-slate-500 border border-[#e6edf8]">
                Detailed scorecard will appear once match stats start updating.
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
