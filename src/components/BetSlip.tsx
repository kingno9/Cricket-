import { useEffect, useState } from 'react';
import { CheckCircle2, Receipt, Trash2, X } from 'lucide-react';
import { formatINR, formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { Translations } from '../lib/i18n';
import type { BetSlipSelection } from '../types';

interface BetSlipProps {
  selections: BetSlipSelection[];
  walletBalance: number;
  defaultStake: number;
  oddsFormat: OddsFormat;
  dailyLimit: number;
  todayStaked: number;
  isSubmitting: boolean;
  isSignedIn: boolean;
  open: boolean;
  t: Translations;
  onClose: () => void;
  onRemoveSelection: (key: string) => void;
  onClearAll: () => void;
  onPlaceBets: (mode: 'single' | 'combo' | 'builder', stakePerBet: number) => Promise<void>;
  onOpenAuth: () => void;
}

const STAKE_CHIPS = [50, 100, 250, 500];

export function BetSlip({
  selections,
  walletBalance,
  defaultStake,
  oddsFormat,
  dailyLimit,
  todayStaked,
  isSubmitting,
  isSignedIn,
  open,
  t,
  onClose,
  onRemoveSelection,
  onClearAll,
  onPlaceBets,
  onOpenAuth,
}: BetSlipProps) {
  const [mode, setMode] = useState<'single' | 'combo'>('single');
  const [stakeText, setStakeText] = useState(String(defaultStake));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStakeText(String(defaultStake));
  }, [defaultStake]);

  useEffect(() => {
    if (selections.length < 2) {
      setMode('single');
    } else {
      setMode('combo');
    }
    setError(null);
  }, [selections.length]);

  if (!open || selections.length === 0) return null;

  const numericStake = Number(stakeText) || 0;
  const uniqueMatchIds = new Set(selections.map((s) => s.matchId));
  const isSameMatchBuilder = selections.length >= 2 && uniqueMatchIds.size === 1;
  const effectiveMode: 'single' | 'combo' | 'builder' =
    selections.length >= 2 ? (mode === 'single' ? 'single' : isSameMatchBuilder ? 'builder' : 'combo') : 'single';
  const rawCombinedOdds = selections.reduce((acc, s) => acc * s.odds, 1);
  // Same-game correlation adjustment for realistic Bet Builder pricing
  const combinedOdds =
    Math.round(rawCombinedOdds * (isSameMatchBuilder ? 0.92 : 1) * 100) / 100;
  const totalStake =
    effectiveMode === 'single' ? numericStake * selections.length : numericStake;
  const potentialReturn =
    effectiveMode === 'single'
      ? Math.round(
          selections.reduce((sum, s) => sum + numericStake * s.odds, 0) * 100
        ) / 100
      : Math.round(numericStake * combinedOdds * 100) / 100;

  const insufficient = totalStake > walletBalance;
  const belowMin = numericStake < 10;
  const exceedsDailyLimit = dailyLimit > 0 && todayStaked + totalStake > dailyLimit;

  const handleSubmit = async () => {
    if (belowMin) {
      setError('Minimum stake is ₹10.');
      return;
    }
    if (insufficient) {
      setError('Insufficient balance. Please deposit first.');
      return;
    }
    if (exceedsDailyLimit) {
      setError(`Exceeds your daily limit of ${formatINR(dailyLimit)}.`);
      return;
    }
    setError(null);
    try {
      await onPlaceBets(effectiveMode, numericStake);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place bet.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] bg-white rounded-t-3xl px-4 pt-2 pb-5 max-h-[86vh] overflow-y-auto shadow-2xl">
        <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />

        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <Receipt className="w-4 h-4 text-[#0b57f5]" />
            <h3 className="font-display text-base font-extrabold text-[#0a1833]">
              {t.betSlip} ({selections.length})
            </h3>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onClearAll}
              aria-label="Clear all selections"
              className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#f02835] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bet slip"
              className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Single vs Combo toggle when 2+ selections */}
        {selections.length >= 2 && (
          <div className="mt-2.5 grid grid-cols-2 gap-1 bg-[#edf2f9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('single')}
              className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                mode === 'single' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.single} ({selections.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('combo')}
              className={`h-8 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                mode === 'combo' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {isSameMatchBuilder ? t.betBuilder : t.combo} · {formatOdds(combinedOdds, oddsFormat)}
            </button>
          </div>
        )}

        {isSameMatchBuilder && effectiveMode === 'builder' && (
          <p className="mt-2 text-[10px] font-semibold text-[#0b57f5] bg-[#eff4ff] border border-[#dce6f7] rounded-lg px-2.5 py-1.5">
            {t.betBuilder}: Same-match picks combined into one ticket ({selections.length} markets).
          </p>
        )}

        {/* Selections List */}
        <div className="pt-2.5 space-y-2 max-h-[190px] overflow-y-auto">
          {selections.map((sel) => {
            const key = `${sel.matchId}:${sel.selectionId}`;
            return (
              <div
                key={key}
                className="rounded-xl bg-[#f4f7fc] border border-[#e3ebf7] px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold text-slate-500 truncate">
                    {sel.matchTitle} · {sel.marketLabel}
                  </p>
                  <p className="font-display text-xs font-extrabold text-[#0a1833] truncate">
                    {sel.selection}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="bg-[#0b57f5] text-white font-display font-extrabold text-[11px] px-2 py-0.5 rounded-md tabular-nums">
                    {formatOdds(sel.odds, oddsFormat)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveSelection(key)}
                    aria-label={`Remove ${sel.selection}`}
                    className="p-1 text-slate-400 hover:text-[#f02835] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="bet-stake-input" className="text-[11px] font-bold text-[#0a1833]">
                {effectiveMode === 'single' && selections.length > 1
                  ? `${t.stake} / pick`
                  : t.stake}
              </label>
              <span className="text-[10.5px] font-medium text-slate-500 tabular-nums">
                {formatINR(walletBalance)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0a1833]">
                ₹
              </span>
              <input
                id="bet-stake-input"
                type="number"
                min={10}
                step={10}
                inputMode="numeric"
                value={stakeText}
                onChange={(e) => {
                  setStakeText(e.target.value);
                  setError(null);
                }}
                className="w-full h-10 pl-7 pr-3 rounded-xl border border-[#cfdbe9] bg-white font-display text-base font-extrabold text-[#0a1833] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {STAKE_CHIPS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setStakeText(String(amt));
                    setError(null);
                  }}
                  className={`h-8 rounded-lg text-[11px] font-bold tabular-nums transition cursor-pointer ${
                    numericStake === amt
                      ? 'bg-[#0b57f5] text-white'
                      : 'bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0a1833]'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#f8fafd] border border-slate-100 p-2.5 space-y-1 text-xs">
            {(effectiveMode === 'combo' || effectiveMode === 'builder') && (
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  {effectiveMode === 'builder' ? `${t.betBuilder} Odds` : t.combinedOdds}
                </span>
                <span className="font-bold text-[#0b57f5] tabular-nums">
                  {formatOdds(combinedOdds, oddsFormat)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-slate-600">
              <span>{t.totalStake}</span>
              <span className="font-bold text-[#0a1833] tabular-nums">
                {formatINR(totalStake)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0a1833]">{t.potentialReturn}</span>
              <span className="font-display text-base font-extrabold text-[#0b57f5] tabular-nums">
                {formatINR(potentialReturn)}
              </span>
            </div>
          </div>

          {error && (
            <p className="text-[11px] font-semibold text-[#f02835] bg-red-50 border border-red-100 rounded-xl px-3 py-1.5">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={isSubmitting || belowMin || insufficient}
            onClick={() => void handleSubmit()}
            className="w-full h-11 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display font-bold text-sm shadow-[0_6px_16px_rgba(11,87,245,0.28)] flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            {isSubmitting
              ? '...'
              : effectiveMode === 'builder'
              ? `${t.betBuilder} · ${formatINR(totalStake)}`
              : effectiveMode === 'combo'
              ? `${t.placeComboBet} · ${formatINR(totalStake)}`
              : `${t.placeBet} · ${formatINR(totalStake)}`}
          </button>

          {!isSignedIn && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full text-center text-[11px] font-semibold text-[#0b57f5] hover:underline cursor-pointer"
            >
              Sign in with Google to sync bets
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
