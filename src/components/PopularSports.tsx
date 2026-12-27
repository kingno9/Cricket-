import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SPORT_CATEGORIES } from '../data/matches';
import { TrophyEmblem } from './SportsIcons';
import type { Language } from '../lib/i18n';
import type { SportId } from '../types';

interface PopularSportsProps {
  selectedSport: SportId | 'all';
  lang?: Language;
  heading?: string;
  viewAllLabel?: string;
  onSelectSport: (sport: SportId | 'all') => void;
  onViewAll: () => void;
}

export function PopularSports({
  selectedSport,
  lang = 'en',
  heading = 'Popular Sports',
  viewAllLabel = 'View All',
  onSelectSport,
  onViewAll,
}: PopularSportsProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-label={heading}
      className="bg-[#f4f7fc] rounded-xl cb-card-shadow p-2.5"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <TrophyEmblem className="w-[18px] h-[18px] shrink-0" />
          <h2 className="font-display text-[15.5px] font-extrabold text-[#0a1833] tracking-tight">
            {heading}
          </h2>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#0b57f5] hover:text-[#0847cc] cursor-pointer whitespace-nowrap"
        >
          {viewAllLabel}
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {SPORT_CATEGORIES.map((sport) => {
          const isActive = selectedSport === sport.id;
          return (
            <button
              key={sport.id}
              type="button"
              onClick={() => onSelectSport(isActive ? 'all' : sport.id)}
              aria-pressed={isActive}
              className={`bg-white rounded-xl py-2 px-1 flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer border ${
                isActive
                  ? 'border-[#0b57f5] ring-2 ring-[#0b57f5]/20 shadow-[0_4px_10px_rgba(11,87,245,0.12)]'
                  : 'border-[#e6edf8] shadow-[0_1px_6px_rgba(15,42,95,0.05)] hover:border-[#b9d0f6]'
              }`}
            >
              <div
                className={`w-9 h-9 flex items-center justify-center rounded-lg overflow-hidden bg-gradient-to-br ${sport.fallbackBg}`}
              >
                {!failedImages[sport.id] ? (
                  <img
                    src={sport.image}
                    alt={lang === 'hi' ? sport.nameHi : sport.name}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [sport.id]: true }))
                    }
                    className="w-full h-full object-contain mix-blend-multiply p-0.5"
                  />
                ) : (
                  <span className="font-display text-xs font-extrabold text-[#0b57f5]">
                    {sport.name.slice(0, 2)}
                  </span>
                )}
              </div>
              <span
                className={`mt-1 text-[10px] font-bold leading-tight whitespace-nowrap ${
                  isActive ? 'text-[#0b57f5]' : 'text-[#0a1833]'
                }`}
              >
                {lang === 'hi' ? sport.nameHi : sport.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
