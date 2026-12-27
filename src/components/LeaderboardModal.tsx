import { useState } from 'react';
import { Crown, Trophy, X } from 'lucide-react';
import { formatINR } from './Header';
import type { Translations } from '../lib/i18n';

interface LeaderboardModalProps {
  open: boolean;
  playerName: string;
  playerNetPL: number;
  playerWinRate: number;
  t: Translations;
  onClose: () => void;
}

const BASE_RANKINGS = {
  weekly: [
    { name: 'Aarav S.', profit: 18420, winRate: 74 },
    { name: 'Rohan K.', profit: 12950, winRate: 68 },
    { name: 'Priya M.', profit: 9640, winRate: 65 },
    { name: 'Vikram D.', profit: 6180, winRate: 61 },
    { name: 'Sneha P.', profit: 4250, winRate: 58 },
  ],
  monthly: [
    { name: 'Rohan K.', profit: 54800, winRate: 71 },
    { name: 'Aarav S.', profit: 49200, winRate: 70 },
    { name: 'Karan V.', profit: 37450, winRate: 66 },
    { name: 'Priya M.', profit: 28900, winRate: 63 },
    { name: 'Ananya R.', profit: 19300, winRate: 59 },
  ],
};

export function LeaderboardModal({
  open,
  playerName,
  playerNetPL,
  playerWinRate,
  t,
  onClose,
}: LeaderboardModalProps) {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');

  if (!open) return null;

  const entries = [
    ...BASE_RANKINGS[period].map((r) => ({ ...r, isYou: false })),
    { name: `${playerName} (You)`, profit: playerNetPL, winRate: playerWinRate, isYou: true },
  ].sort((a, b) => b.profit - a.profit);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] max-h-[82vh] bg-white rounded-t-3xl shadow-2xl px-4 pt-2.5 pb-5 flex flex-col">
        <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#0a1833]">
                {t.leaderboard}
              </h3>
              <p className="text-[10px] text-slate-500">Top net profit & win rate</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close leaderboard"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1 bg-[#edf2f9] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setPeriod('weekly')}
            className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
              period === 'weekly' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
            }`}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => setPeriod('monthly')}
            className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
              period === 'monthly' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
            }`}
          >
            Monthly
          </button>
        </div>

        <div className="mt-3 flex-1 overflow-y-auto space-y-2">
          {entries.map((row, idx) => (
            <div
              key={`${row.name}-${idx}`}
              className={`rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 border ${
                row.isYou
                  ? 'bg-[#eff4ff] border-[#0b57f5]'
                  : 'bg-[#f4f7fc] border-[#e6edf8]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                    idx === 0
                      ? 'bg-amber-400 text-[#0a1833]'
                      : idx === 1
                      ? 'bg-slate-300 text-[#0a1833]'
                      : idx === 2
                      ? 'bg-orange-300 text-[#0a1833]'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {idx === 0 ? <Crown className="w-3.5 h-3.5" /> : idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#0a1833] truncate">{row.name}</p>
                  <p className="text-[10px] text-slate-500 tabular-nums">
                    Win Rate: {row.winRate}%
                  </p>
                </div>
              </div>
              <span
                className={`font-display text-xs font-extrabold tabular-nums shrink-0 ${
                  row.profit >= 0 ? 'text-emerald-700' : 'text-[#f02835]'
                }`}
              >
                {row.profit >= 0 ? '+' : ''}
                {formatINR(row.profit)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
