import { Clock, Home, ListChecks, Settings } from 'lucide-react';
import type { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  openBetsCount: number;
  labels: Record<NavTab, string>;
  onSelectTab: (tab: NavTab) => void;
}

const ITEMS: {
  id: NavTab;
  Icon: typeof Home;
}[] = [
  { id: 'home', Icon: Home },
  { id: 'bets', Icon: ListChecks },
  { id: 'history', Icon: Clock },
  { id: 'settings', Icon: Settings },
];

export function BottomNav({ activeTab, openBetsCount, labels, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white border-t border-[#d8e2f0] cb-bottom-shadow pb-safe"
    >
      <div className="grid grid-cols-4 h-[54px]">
        {ITEMS.map(({ id, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0b57f5]"
            >
              {isActive && (
                <span className="absolute top-0 left-3 right-3 h-[2px] bg-[#0b57f5] rounded-b-full" />
              )}

              <div className="relative">
                <Icon
                  className={`w-[19px] h-[19px] transition-colors ${
                    isActive
                      ? 'text-[#0b57f5] fill-[#0b57f5]'
                      : 'text-[#0a1833]'
                  }`}
                  strokeWidth={isActive ? 1.8 : 2.1}
                />
                {id === 'bets' && openBetsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#f02835] text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                    {openBetsCount}
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  isActive
                    ? 'font-bold text-[#0b57f5]'
                    : 'font-semibold text-[#0a1833]'
                }`}
              >
                {labels[id]}
              </span>

              {isActive && (
                <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#0b57f5] rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
