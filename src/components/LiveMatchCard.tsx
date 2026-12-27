import { useEffect, useRef, useState } from 'react';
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
  const prevOddsRef = useRef<Record<string, number>>({});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [swipeX, setSwipeX] = useState(0);
  const [oddsTrend, setOddsTrend] = useState<Record<string, 'up' | 'down'>>({});

  useEffect(() => {
    const nextTrend: Record<string, 'up' | 'down'> = {};
    let changed = false;
    for (const opt of match.odds) {
      const prev = prevOddsRef.current[opt.id];
      if (prev !== undefined && opt.odds !== prev) {
        nextTrend[opt.id] = opt.odds > prev ? 'up' : 'down';
        changed = true;
      }
      prevOddsRef.current[opt.id] = opt.odds;
    }
    if (changed) {
      setOddsTrend(nextTrend);
      const timer = window.setTimeout(() => setOddsTrend({}), 1200);
      return () => window.clearTimeout(timer);
    }
  }, [match.odds]);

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

  const handleTouchStart = (e: React.TouchEvent) => {
    const pt = e.touches[0];
    touchStartRef.current = { x: pt.clientX, y: pt.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !onToggleFavorite) return;
    const pt = e.touches[0];
    const dx = pt.clientX - touchStartRef.current.x;
    const dy = pt.clientY - touchStartRef.current.y;
    if (dx > 12 && Math.abs(dy) < 28) {
      setSwipeX(Math.min(54, dx * 0.6));
    }
  };

  const handleTouchEnd = () => {
    if (swipeX >= 42 && onToggleFavorite) {
      onToggleFavorite(match.id);
    }
    setSwipeX(0);
    touchStartRef.current = null;
  };

  return (
    <div className="relative overflow-hidden rounded-xl">
      {swipeX > 6 && (
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-16 bg-amber-100 text-amber-600 flex items-center justify-center rounded-l-xl"
        >
          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
        </div>
      )}
      <article
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={swipeX > 0 ? { transform: `translateX(${swipeX}px)` } : undefined}
        className="relative bg-white rounded-xl border border-[#e6edf8] cb-card-shadow p-2.5 transition-transform duration-150"
      >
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

      {/* Odds Buttons with Live Flash Arrows */}
      <div
        className={`mt-2.5 grid gap-1.5 ${
          match.odds.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        {match.odds.map((option) => {
          const isSelected = selectedKeys.has(
            `${match.id}:${match.marketLabel}:${option.id}`
          );
          const trend = oddsTrend[option.id];
          const flashClass =
            !isSelected && trend === 'up'
              ? 'cb-odds-flash-up'
              : !isSelected && trend === 'down'
              ? 'cb-odds-flash-down'
              : '';
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handlePick(option)}
              aria-pressed={isSelected}
              className={`min-h-[44px] rounded-lg px-1.5 py-1.5 flex flex-col items-center justify-center transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b57f5] ${flashClass} ${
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
              <span className="font-display text-[14px] font-extrabold tabular-nums leading-tight mt-0.5 inline-flex items-center gap-0.5">
                {formatOdds(option.odds, oddsFormat)}
                {trend === 'up' && (
                  <span className="text-[10px] text-emerald-600 font-black" aria-label="Odds up">
                    ↑
                  </span>
                )}
                {trend === 'down' && (
                  <span className="text-[10px] text-[#f02835] font-black" aria-label="Odds down">
                    ↓
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </article>
    </div>
  );
}
