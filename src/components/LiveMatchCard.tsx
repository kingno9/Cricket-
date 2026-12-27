import { Bell, ChevronRight, Star } from 'lucide-react';
import { TeamFlag } from './SportsIcons';
import { formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { BetSlipSelection, Match, OddsOption } from '../types';

interface LiveMatchCardProps {
  match: Match;
  selectedKeys: Set<string>;
  oddsFormat: OddsFormat;
  liveLabel: string;
  scorecardLabel: string;
  isFavorite?: boolean;
  hasReminder?: boolean;
  onToggleFavorite?: (matchId: string) => void;
  onToggleReminder?: (match: Match) => void;
  onSelectOdds: (selection: BetSlipSelection) => void;
  onOpenDetail: (match: Match) => void;
}

export function LiveMatchCard({
  match,
  selectedKeys,
  oddsFormat,
  liveLabel,
  scorecardLabel,
  isFavorite = false,
  hasReminder = false,
  onToggleFavorite,
  onToggleReminder,
  onSelectOdds,
  onOpenDetail,
}: LiveMatchCardProps) {
  const handlePick = (option: OddsOption) => {
    onSelectOdds({
      matchId: match.id,
      matchTitle: match.title,
      sport: match.sport,
      marketLabel: match.marketLabel,
      selectionId: `${match.marketLabel}:${option.id}`,
      selection: option.label,
      odds: option.odds,
    });
  };

  return (
    <article className="bg-white rounded-xl border border-[#e6edf8] cb-card-shadow p-2.5">
      <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-50">
        <span className="text-[9.5px] font-semibold text-slate-500 truncate min-w-0 flex-1">
          {match.tournament}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {!match.isLive && onToggleReminder && (
            <button
              type="button"
              onClick={() => onToggleReminder(match)}
              aria-label={hasReminder ? 'Remove reminder' : 'Set match reminder'}
              aria-pressed={hasReminder}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                hasReminder
                  ? 'bg-[#eff4ff] text-[#0b57f5]'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-[#0b57f5]'
              }`}
            >
              <Bell className={`w-3 h-3 ${hasReminder ? 'fill-[#0b57f5]' : ''}`} />
            </button>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(match.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorite}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                isFavorite
                  ? 'bg-amber-50 text-amber-500'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500'
              }`}
            >
              <Star className={`w-3 h-3 ${isFavorite ? 'fill-amber-400' : ''}`} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenDetail(match)}
            className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[#0b57f5] hover:underline shrink-0 cursor-pointer ml-0.5"
          >
            {scorecardLabel}
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenDetail(match)}
        className="w-full grid grid-cols-[1fr_1.5fr_1fr] items-center gap-1.5 text-center cursor-pointer focus-visible:outline-none"
      >
        <div className="flex flex-col items-center min-w-0">
          <TeamFlag code={match.teamA.code} name={match.teamA.name} size={40} />
          <span className="mt-1 text-[11.5px] font-bold text-[#0a1833] truncate max-w-full">
            {match.teamA.name}
          </span>
        </div>

        <div className="flex flex-col items-center min-w-0">
          <h3 className="font-display text-[14px] font-extrabold text-[#0a1833] tracking-tight whitespace-nowrap">
            {match.title}
          </h3>

          {match.isLive ? (
            <span className="mt-0.5 inline-flex items-center justify-center bg-[#f02835] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full leading-tight">
              {liveLabel}
            </span>
          ) : (
            <span className="mt-0.5 text-[10px] font-semibold text-slate-500">
              {match.statusLabel}
            </span>
          )}

          <div className="mt-1 flex items-baseline justify-center gap-1 whitespace-nowrap">
            <span className="font-display text-[15.5px] font-extrabold text-[#0a1833] tabular-nums leading-none">
              {match.score}
            </span>
            <span className="text-[11px] font-semibold text-[#1d2d4a] tabular-nums leading-none">
              ({match.oversOrClock})
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center min-w-0">
          <TeamFlag code={match.teamB.code} name={match.teamB.name} size={40} />
          <span className="mt-1 text-[11.5px] font-bold text-[#0a1833] truncate max-w-full">
            {match.teamB.name}
          </span>
        </div>
      </button>

      {/* Odds Buttons */}
      <div
        className={`mt-2.5 grid gap-1.5 ${
          match.odds.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        {match.odds.map((option) => {
          const isSelected = selectedKeys.has(
            `${match.id}:${match.marketLabel}:${option.id}`
          );
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handlePick(option)}
              aria-pressed={isSelected}
              className={`min-h-[44px] rounded-lg px-1.5 py-1.5 flex flex-col items-center justify-center transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b57f5] ${
                isSelected
                  ? 'bg-[#0b57f5] text-white shadow-[0_4px_10px_rgba(11,87,245,0.28)]'
                  : 'bg-[#d2e0fb] hover:bg-[#c1d4fa] text-[#0a1833]'
              }`}
            >
              <span
                className={`text-[9.5px] font-semibold leading-tight truncate max-w-full ${
                  isSelected ? 'text-blue-50' : 'text-[#122649]'
                }`}
              >
                {option.label}
              </span>
              <span className="font-display text-[14px] font-extrabold tabular-nums leading-tight mt-0.5">
                {formatOdds(option.odds, oddsFormat)}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
