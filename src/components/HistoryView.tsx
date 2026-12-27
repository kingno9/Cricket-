import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Clock,
  Download,
  Layers,
  Share2,
} from 'lucide-react';
import { formatINR, formatOdds } from './Header';
import type { OddsFormat } from './SettingsView';
import type { Translations } from '../lib/i18n';
import type { Bet, WalletTransaction } from '../types';

interface HistoryViewProps {
  bets: Bet[];
  transactions: WalletTransaction[];
  oddsFormat?: OddsFormat;
  t?: Translations;
  onShareReceipt: (bet: Bet) => void;
}

function formatDate(d: Date | null): string {
  if (!d) return 'Just now';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function downloadCSV(filename: string, rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function HistoryView({
  bets,
  transactions,
  oddsFormat = 'decimal',
  t,
  onShareReceipt,
}: HistoryViewProps) {
  const [tab, setTab] = useState<'stats' | 'settled' | 'ledger'>('stats');
  const settledBets = useMemo(() => bets.filter((b) => b.status !== 'open'), [bets]);

  const stats = useMemo(() => {
    const won = settledBets.filter((b) => b.status === 'won').length;
    const lost = settledBets.filter((b) => b.status === 'lost').length;
    const cashed = settledBets.filter((b) => b.status === 'cashed_out').length;
    const totalStaked = settledBets.reduce((s, b) => s + b.stake, 0);
    const totalReturned = settledBets.reduce(
      (s, b) => s + (b.status === 'lost' ? 0 : b.settledPayout),
      0
    );
    const netPL = Math.round((totalReturned - totalStaked) * 100) / 100;
    const winRate =
      won + lost > 0 ? Math.round((won / (won + lost)) * 100) : settledBets.length > 0 ? 100 : 0;
    const roi = totalStaked > 0 ? Math.round((netPL / totalStaked) * 100) : 0;

    const series = settledBets
      .slice(0, 8)
      .reverse()
      .map((b) => ({
        id: b.id,
        label: b.matchTitle.split(' ')[0] || 'Bet',
        delta: Math.round(((b.status === 'lost' ? 0 : b.settledPayout) - b.stake) * 100) / 100,
      }));
    const maxAbs = Math.max(100, ...series.map((s) => Math.abs(s.delta)));

    return { won, lost, cashed, totalStaked, totalReturned, netPL, winRate, roi, series, maxAbs };
  }, [settledBets]);

  const handleExport = () => {
    if (tab === 'ledger') {
      downloadCSV('cricketbet-ledger.csv', [
        ['Date', 'Type', 'Description', 'Amount (INR)', 'Balance After (INR)'],
        ...transactions.map((tx) => [
          formatDate(tx.createdAt),
          tx.type,
          tx.label,
          tx.amount,
          tx.balanceAfter,
        ]),
      ]);
      return;
    }
    downloadCSV('cricketbet-bets.csv', [
      ['Date', 'Match', 'Selection', 'Odds', 'Stake (INR)', 'Status', 'Payout (INR)'],
      ...settledBets.map((b) => [
        formatDate(b.updatedAt || b.createdAt),
        b.matchTitle,
        b.selection,
        b.odds,
        b.stake,
        b.status,
        b.settledPayout,
      ]),
    ]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#0a1833]">
            {t?.history ?? 'History'}
          </h2>
          <p className="text-[11px] text-slate-500">Profit & Loss, bets & CSV statement</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full bg-white border border-[#dce6f5] hover:border-[#0b57f5] text-[10.5px] font-bold text-[#0b57f5] cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          {t?.exportCsv ?? 'Export CSV'}
        </button>
      </div>

      <div className="bg-white rounded-xl p-1 cb-card-shadow grid grid-cols-3 gap-1 border border-[#e6edf8]">
        <button
          type="button"
          onClick={() => setTab('stats')}
          className={`h-8 rounded-lg text-[10.5px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1 ${
            tab === 'stats'
              ? 'bg-[#0b57f5] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          {t?.pnlStats ?? 'P&L Stats'}
        </button>
        <button
          type="button"
          onClick={() => setTab('settled')}
          className={`h-8 rounded-lg text-[10.5px] font-bold transition cursor-pointer ${
            tab === 'settled'
              ? 'bg-[#0b57f5] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          {t?.settledBets?.split(' ')[0] ?? 'Bets'} ({settledBets.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('ledger')}
          className={`h-8 rounded-lg text-[10.5px] font-bold transition cursor-pointer ${
            tab === 'ledger'
              ? 'bg-[#0b57f5] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          {t?.ledger ?? 'Ledger'} ({transactions.length})
        </button>
      </div>

      {tab === 'stats' && (
        <div className="space-y-2.5">
          <div className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500">Net Profit / Loss</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                  stats.roi >= 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-red-50 text-[#f02835]'
                }`}
              >
                ROI {stats.roi >= 0 ? '+' : ''}
                {stats.roi}%
              </span>
            </div>
            <p
              className={`font-display text-2xl font-extrabold tabular-nums mt-1 ${
                stats.netPL >= 0 ? 'text-emerald-700' : 'text-[#f02835]'
              }`}
            >
              {stats.netPL >= 0 ? '+' : ''}
              {formatINR(stats.netPL)}
            </p>
            <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-100 text-center">
              <div>
                <p className="text-[10px] text-slate-500">Win Rate</p>
                <p className="font-display text-sm font-extrabold text-[#0b57f5] tabular-nums">
                  {stats.winRate}%
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Total Staked</p>
                <p className="font-display text-sm font-extrabold text-[#0a1833] tabular-nums">
                  {formatINR(stats.totalStaked)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">W / L / CO</p>
                <p className="font-display text-sm font-extrabold text-[#0a1833] tabular-nums">
                  {stats.won}/{stats.lost}/{stats.cashed}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3.5">
            <h3 className="text-xs font-extrabold text-[#0a1833] mb-3">
              Recent Settled P&L
            </h3>
            {stats.series.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                Settle bets to see your profit & loss chart.
              </p>
            ) : (
              <div className="grid grid-cols-8 gap-1.5 items-end h-[110px] pt-2">
                {stats.series.map((pt) => {
                  const pct = Math.max(12, Math.round((Math.abs(pt.delta) / stats.maxAbs) * 100));
                  const positive = pt.delta >= 0;
                  return (
                    <div key={pt.id} className="flex flex-col items-center h-full justify-end">
                      <span
                        className={`text-[8.5px] font-bold tabular-nums mb-1 ${
                          positive ? 'text-emerald-700' : 'text-[#f02835]'
                        }`}
                      >
                        {positive ? '+' : ''}
                        {Math.round(pt.delta)}
                      </span>
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          positive ? 'bg-emerald-500' : 'bg-[#f02835]'
                        }`}
                        style={{ height: `${pct * 0.65}%` }}
                      />
                      <span className="text-[8.5px] text-slate-400 font-semibold mt-1 truncate max-w-full">
                        {pt.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'settled' &&
        (settledBets.length === 0 ? (
          <div className="bg-white rounded-xl cb-card-shadow p-6 text-center border border-[#e6edf8]">
            <Clock className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-sm text-[#0a1833]">
              {t?.noSettledBets ?? 'No settled bets yet'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Settled matches will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {settledBets.map((bet) => {
              const isWon = bet.status === 'won';
              const isCashed = bet.status === 'cashed_out';
              const isCombo = Boolean(bet.legs && bet.legs.length >= 2);
              return (
                <article
                  key={bet.id}
                  className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                        {isCombo ? (
                          <span className="inline-flex items-center gap-0.5 text-[#0b57f5] font-bold">
                            <Layers className="w-3 h-3" />
                            {t?.combo ?? 'Combo'} ({bet.legs!.length})
                          </span>
                        ) : (
                          <span>{bet.matchTitle}</span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatOdds(bet.odds, oddsFormat)}</span>
                      </div>
                      <p className="font-display text-sm font-extrabold text-[#0a1833] truncate mt-0.5">
                        {bet.selection}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {formatDate(bet.updatedAt || bet.createdAt)} · Stake {formatINR(bet.stake)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-[10.5px] font-extrabold ${
                          isWon
                            ? 'text-emerald-700'
                            : isCashed
                            ? 'text-[#0b57f5]'
                            : 'text-[#f02835]'
                        }`}
                      >
                        {isWon
                          ? t?.won ?? 'Won'
                          : isCashed
                          ? t?.cashedOut ?? 'Cashed Out'
                          : t?.lost ?? 'Lost'}
                      </span>
                      <p
                        className={`font-display text-sm font-extrabold tabular-nums mt-0.5 ${
                          isWon || isCashed ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {isWon || isCashed
                          ? `+${formatINR(bet.settledPayout)}`
                          : `-${formatINR(bet.stake)}`}
                      </p>
                      <button
                        type="button"
                        onClick={() => onShareReceipt(bet)}
                        className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#0b57f5] hover:underline cursor-pointer"
                      >
                        <Share2 className="w-2.5 h-2.5" />
                        {t?.shareReceipt ?? 'Share'}
                      </button>
                    </div>
                  </div>

                  {isCombo && (
                    <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-100">
                      {bet.legs!.map((leg, i) => (
                        <span
                          key={`${leg.matchId}-${i}`}
                          className={`text-[9.5px] font-semibold px-2 py-0.5 rounded ${
                            leg.status === 'won'
                              ? 'bg-emerald-50 text-emerald-700'
                              : leg.status === 'lost'
                              ? 'bg-red-50 text-[#f02835]'
                              : 'bg-[#f4f7fc] text-[#0a1833]'
                          }`}
                        >
                          {leg.status === 'won' ? '✓ ' : leg.status === 'lost' ? '✗ ' : ''}
                          {leg.selection} · {formatOdds(leg.odds, oddsFormat)}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ))}

      {tab === 'ledger' &&
        (transactions.length === 0 ? (
          <div className="bg-white rounded-xl cb-card-shadow p-6 text-center border border-[#e6edf8]">
            <Clock className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-sm text-[#0a1833]">
              {t?.noTransactions ?? 'No transactions yet'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Wallet deposits, bets, and payouts appear here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] divide-y divide-slate-100 overflow-hidden">
            {transactions.map((tx) => {
              const positive = tx.amount >= 0;
              return (
                <div key={tx.id} className="p-3 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        positive
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-blue-50 text-[#0b57f5]'
                      }`}
                    >
                      {positive ? (
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0a1833] truncate">{tx.label}</p>
                      <p className="text-[10px] text-slate-500">{formatDate(tx.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-display text-xs font-extrabold tabular-nums ${
                        positive ? 'text-emerald-700' : 'text-[#0a1833]'
                      }`}
                    >
                      {positive ? '+' : ''}
                      {formatINR(tx.amount)}
                    </p>
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      Bal {formatINR(tx.balanceAfter)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
    </div>
  );
}
