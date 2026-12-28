import { useState } from 'react';
import { CheckCircle2, Copy, Share2, X } from 'lucide-react';
import { CricketBetLogoMark } from './SportsIcons';
import { formatINR, formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { Language } from '../lib/i18n';
import type { Bet } from '../types';

interface BetReceiptModalProps {
  bet: Bet | null;
  oddsFormat: OddsFormat;
  lang?: Language;
  onClose: () => void;
}

export function BetReceiptModal({ bet, oddsFormat, lang = 'en', onClose }: BetReceiptModalProps) {
  const [copied, setCopied] = useState(false);
  const hi = lang === 'hi';

  if (!bet) return null;

  const isWon = bet.status === 'won';
  const isCashed = bet.status === 'cashed_out';
  const statusLabel = isWon ? 'WON' : isCashed ? 'CASHED OUT' : bet.status === 'lost' ? 'LOST' : 'OPEN';
  const summaryText = `CricketBet Receipt\n${bet.matchTitle} — ${bet.selection}\nOdds: ${formatOdds(
    bet.odds,
    oddsFormat
  )} | Stake: ${formatINR(bet.stake)}\nStatus: ${statusLabel}\nReturn: ${formatINR(
    isWon || isCashed ? bet.settledPayout : bet.status === 'lost' ? 0 : bet.potentialPayout
  )}`;

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'CricketBet Receipt', text: summaryText });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard?.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0a1833]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[330px] bg-white rounded-3xl cb-card-shadow overflow-hidden">
        <div className="bg-gradient-to-br from-[#0b57f5] to-[#0a2870] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <CricketBetLogoMark className="w-7 h-6" />
            <span className="font-display text-sm font-extrabold">CricketBet Receipt</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-semibold text-slate-500">
              ID: {bet.id.slice(0, 12)}
            </span>
            <span
              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                isWon
                  ? 'bg-emerald-100 text-emerald-800'
                  : isCashed
                  ? 'bg-blue-100 text-[#0b57f5]'
                  : bet.status === 'lost'
                  ? 'bg-red-100 text-[#f02835]'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="rounded-xl bg-[#f4f7fc] border border-[#e6edf8] p-3">
            <p className="text-[10.5px] font-semibold text-slate-500">{bet.matchTitle}</p>
            <p className="font-display text-base font-extrabold text-[#0a1833] mt-0.5">
              {bet.selection}
            </p>
            <div className="mt-2.5 pt-2 border-t border-[#e6edf8] grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[9.5px] text-slate-500">Odds</p>
                <p className="font-display text-xs font-extrabold text-[#0a1833] tabular-nums">
                  {formatOdds(bet.odds, oddsFormat)}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] text-slate-500">Stake</p>
                <p className="font-display text-xs font-extrabold text-[#0a1833] tabular-nums">
                  {formatINR(bet.stake)}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] text-slate-500">Return</p>
                <p className="font-display text-xs font-extrabold text-emerald-700 tabular-nums">
                  {formatINR(
                    isWon || isCashed
                      ? bet.settledPayout
                      : bet.status === 'lost'
                      ? 0
                      : bet.potentialPayout
                  )}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="w-full h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <CheckCircle2 className="w-4 h-4" /> : typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? <Share2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied
              ? hi
                ? 'रसीद कॉपी हो गई!'
                : 'Receipt Copied!'
              : hi
              ? 'शेयर / कॉपी करें'
              : 'Share / Copy Receipt'}
          </button>
        </div>
      </div>
    </div>
  );
}
