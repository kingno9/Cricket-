import { Award, Check, Flame, Gift, Target, X } from 'lucide-react';
import { formatINR } from './Header';
import type { Language, Translations } from '../lib/i18n';
import type { Bet } from '../types';

export interface StreakState {
  count: number;
  lastClaimDate: string; // YYYY-MM-DD
}

interface RewardsModalProps {
  open: boolean;
  streak: StreakState;
  bets: Bet[];
  t: Translations;
  lang?: Language;
  onClose: () => void;
  onClaimDaily: (bonusAmount: number) => Promise<void>;
}

const STREAK_REWARDS = [15, 25, 35, 50, 75, 100, 150];

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function RewardsModal({
  open,
  streak,
  bets,
  t,
  lang = 'en',
  onClose,
  onClaimDaily,
}: RewardsModalProps) {
  if (!open) return null;
  const hi = lang === 'hi';

  const today = getTodayKey();
  const claimedToday = streak.lastClaimDate === today;
  const activeDayIndex = Math.min(6, claimedToday ? Math.max(0, streak.count - 1) : streak.count % 7);
  const nextReward = STREAK_REWARDS[Math.min(6, streak.count % 7)];

  const settledBets = bets.filter((b) => b.status !== 'open');
  const totalWins = settledBets.filter((b) => b.status === 'won').length;
  const totalCombos = bets.filter((b) => b.legs && b.legs.length >= 2).length;
  const totalBuilders = bets.filter((b) => b.marketLabel.startsWith('Bet Builder')).length;
  const totalCashOuts = bets.filter((b) => b.status === 'cashed_out').length;
  const maxStake = bets.reduce((m, b) => Math.max(m, b.stake), 0);

  // Monthly goal progress
  const now = new Date();
  const monthWon = settledBets.reduce((sum, b) => {
    if (
      b.status === 'won' &&
      (!b.createdAt ||
        (b.createdAt.getMonth() === now.getMonth() &&
          b.createdAt.getFullYear() === now.getFullYear()))
    ) {
      return sum + b.settledPayout;
    }
    return sum;
  }, 0);
  const monthlyTarget = 2500;
  const goalPct = Math.min(100, Math.round((monthWon / monthlyTarget) * 100));

  const badges = [
    { id: 'first-bet', title: 'First Bet', sub: 'Place 1st ticket', done: bets.length >= 1 },
    { id: 'first-win', title: 'First Win', sub: 'Win a settled bet', done: totalWins >= 1 },
    { id: 'combo', title: 'Combo Master', sub: 'Place a multi-leg combo', done: totalCombos >= 1 },
    { id: 'builder', title: 'Bet Builder', sub: 'Same-match builder', done: totalBuilders >= 1 },
    { id: 'cashout', title: 'Sharp Exit', sub: 'Cash out a live bet', done: totalCashOuts >= 1 },
    { id: 'highroller', title: 'High Roller', sub: '₹500+ single stake', done: maxStake >= 500 },
    { id: 'streak3', title: '3-Day Streak', sub: 'Claim 3 days straight', done: streak.count >= 3 },
    { id: 'streak5', title: '5-Day Streak', sub: 'Claim 5 days straight', done: streak.count >= 5 },
  ];

  const unlockedCount = badges.filter((b) => b.done).length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] max-h-[86vh] bg-[#edf2f9] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="bg-white px-4 pt-2.5 pb-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-[#0b57f5]" />
            <h3 className="font-display text-base font-extrabold text-[#0a1833]">
              {t.rewards}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rewards"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 pb-6">
          {/* 7-Day Check-In Streak */}
          <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
                <h4 className="font-display text-sm font-extrabold text-[#0a1833]">
                  {hi ? 'डेली चेक-इन स्ट्रीक' : 'Daily Check-in Streak'}
                </h4>
              </div>
              <span className="text-[10.5px] font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full tabular-nums">
                {hi ? `${streak.count} दिन` : `${streak.count} Day${streak.count === 1 ? '' : 's'}`}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {STREAK_REWARDS.map((amt, idx) => {
                const isClaimed =
                  claimedToday ? idx < streak.count % 7 || (streak.count >= 7 && idx <= 6) : idx < streak.count % 7;
                const isToday = !claimedToday && idx === activeDayIndex;
                return (
                  <div
                    key={idx}
                    className={`rounded-lg py-1.5 px-0.5 text-center border ${
                      isClaimed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : isToday
                        ? 'bg-[#eff4ff] border-[#0b57f5] text-[#0b57f5]'
                        : 'bg-slate-50 border-slate-100 text-slate-500'
                    }`}
                  >
                    <p className="text-[8.5px] font-bold">D{idx + 1}</p>
                    <p className="text-[9.5px] font-extrabold tabular-nums mt-0.5">
                      {isClaimed ? <Check className="w-3 h-3 mx-auto" /> : `₹${amt}`}
                    </p>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={claimedToday}
              onClick={() => void onClaimDaily(nextReward)}
              className="w-full h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] disabled:bg-emerald-600 disabled:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-default"
            >
              {claimedToday ? (
                <>
                  <Check className="w-4 h-4" />
                  {hi ? 'आज क्लेम हो गया — कल वापस आएं' : 'Claimed Today — Come Back Tomorrow'}
                </>
              ) : (
                <>
                  <Gift className="w-4 h-4" />
                  {hi ? `आज का बोनस लें · ₹${nextReward}` : `Claim Today's Bonus · ₹${nextReward}`}
                </>
              )}
            </button>
          </section>

          {/* Monthly Target Tracker */}
          <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#0b57f5]" />
                <h4 className="font-display text-sm font-extrabold text-[#0a1833]">
                  {hi ? 'मासिक जीत का लक्ष्य' : 'Monthly Winnings Goal'}
                </h4>
              </div>
              <span className="text-[11px] font-extrabold text-[#0b57f5] tabular-nums">
                {goalPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#dce6f7] overflow-hidden">
              <div
                className="h-full bg-[#0b57f5] rounded-full transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="text-[10.5px] font-semibold text-slate-500 tabular-nums">
              {hi
                ? `इस माह ${formatINR(monthWon)} / ${formatINR(monthlyTarget)} जीते`
                : `${formatINR(monthWon)} / ${formatINR(monthlyTarget)} won this month`}
            </p>
          </section>

          {/* Achievement Badges */}
          <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                <h4 className="font-display text-sm font-extrabold text-[#0a1833]">
                  {hi ? 'उपलब्धियां व बैज' : 'Achievements'}
                </h4>
              </div>
              <span className="text-[10.5px] font-bold text-slate-500 tabular-nums">
                {unlockedCount}/{badges.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`rounded-xl p-2.5 border flex items-center gap-2 ${
                    b.done
                      ? 'bg-[#eff4ff] border-[#cfe0fd]'
                      : 'bg-slate-50 border-slate-100 opacity-65'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      b.done ? 'bg-[#0b57f5] text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-[#0a1833] truncate">
                      {b.title}
                    </p>
                    <p className="text-[9.5px] text-slate-500 truncate">{b.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
