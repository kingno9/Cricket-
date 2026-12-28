import { useState } from 'react';
import { Check, Plus, Shield, SlidersHorizontal, X } from 'lucide-react';
import { formatINR } from './Header';
import type { Language } from '../lib/i18n';
import type { Match, PendingWithdrawal, SportId } from '../types';

interface AdminConsoleModalProps {
  open: boolean;
  matches: Match[];
  withdrawals: PendingWithdrawal[];
  kycVerified: boolean;
  lang?: Language;
  onClose: () => void;
  onToggleMatchLive: (matchId: string) => void;
  onAdjustOdds: (matchId: string, optionId: string, delta: number) => void;
  onAddMatch: (match: Match) => void;
  onReviewWithdrawal: (id: string, status: 'approved' | 'rejected') => void;
  onToggleKyc: () => void;
}

export function AdminConsoleModal({
  open,
  matches,
  withdrawals,
  kycVerified,
  lang = 'en',
  onClose,
  onToggleMatchLive,
  onAdjustOdds,
  onAddMatch,
  onReviewWithdrawal,
  onToggleKyc,
}: AdminConsoleModalProps) {
  const hi = lang === 'hi';
  const [tab, setTab] = useState<'matches' | 'withdrawals' | 'add'>('matches');
  const [teamA, setTeamA] = useState('MI');
  const [teamB, setTeamB] = useState('CSK');
  const [tournament, setTournament] = useState('Premier T20 League');
  const [sport, setSport] = useState<SportId>('cricket');
  const [oddsA, setOddsA] = useState('1.90');
  const [oddsB, setOddsB] = useState('1.92');

  if (!open) return null;

  const handleCreateMatch = () => {
    const a = teamA.trim().toUpperCase().slice(0, 6);
    const b = teamB.trim().toUpperCase().slice(0, 6);
    if (!a || !b) return;
    const newMatch: Match = {
      id: `custom_${Date.now()}`,
      sport,
      tournament: tournament.trim() || 'Featured Match',
      title: `${a} vs ${b}`,
      teamA: { name: a, shortName: a, code: a.slice(0, 2) },
      teamB: { name: b, shortName: b, code: b.slice(0, 2) },
      isLive: true,
      statusLabel: 'Live',
      score: sport === 'cricket' ? '0/0' : '0 - 0',
      oversOrClock: sport === 'cricket' ? '0.0 ov' : "1'",
      venue: 'Main Stadium',
      marketLabel: 'Match Winner',
      odds: [
        { id: 'a-win', label: `${a} Win`, odds: Math.max(1.05, Number(oddsA) || 1.9) },
        { id: 'b-win', label: `${b} Win`, odds: Math.max(1.05, Number(oddsB) || 1.92) },
      ],
    };
    onAddMatch(newMatch);
    setTab('matches');
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] max-h-[86vh] bg-[#edf2f9] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="bg-white px-4 pt-2.5 pb-3 border-b border-slate-100">
          <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#0a1833] text-white flex items-center justify-center">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#0a1833]">
                  {hi ? 'ऑपरेशंस कंसोल' : 'Operations Console'}
                </h3>
                <p className="text-[10px] text-slate-500">
                  {hi ? 'लोकल मैच, ऑड्स और पेआउट कंट्रोल' : 'Local match, odds & payout controls'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close console"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1 bg-[#edf2f9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('matches')}
              className={`h-8 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                tab === 'matches' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {hi ? `ऑड्स (${matches.length})` : `Odds (${matches.length})`}
            </button>
            <button
              type="button"
              onClick={() => setTab('withdrawals')}
              className={`h-8 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                tab === 'withdrawals' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {hi
                ? `पेआउट (${withdrawals.filter((w) => w.status === 'pending').length})`
                : `Payouts (${withdrawals.filter((w) => w.status === 'pending').length})`}
            </button>
            <button
              type="button"
              onClick={() => setTab('add')}
              className={`h-8 rounded-lg text-[10.5px] font-bold cursor-pointer inline-flex items-center justify-center gap-0.5 ${
                tab === 'add' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              <Plus className="w-3 h-3" />
              {hi ? 'मैच जोड़ें' : 'Add Match'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 pb-6">
          {tab === 'matches' &&
            matches.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0a1833] truncate">{m.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{m.tournament}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleMatchLive(m.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                      m.isLive ? 'bg-[#f02835] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {m.isLive ? 'Live' : 'Paused'}
                  </button>
                </div>
                <div className="space-y-1">
                  {m.odds.map((opt) => (
                    <div
                      key={opt.id}
                      className="flex items-center justify-between bg-[#f4f7fc] rounded-lg px-2.5 py-1.5 text-[11px]"
                    >
                      <span className="font-semibold text-[#0a1833] truncate">{opt.label}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAdjustOdds(m.id, opt.id, -0.05)}
                          className="w-6 h-6 rounded bg-white border border-slate-200 font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-10 text-center font-extrabold text-[#0b57f5] tabular-nums">
                          {opt.odds.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustOdds(m.id, opt.id, 0.05)}
                          className="w-6 h-6 rounded bg-white border border-slate-200 font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

          {tab === 'withdrawals' && (
            <div className="space-y-2.5">
              <div className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#0b57f5]" />
                  <div>
                    <p className="text-xs font-bold text-[#0a1833]">
                      {hi ? 'लोकल KYC स्थिति' : 'Local KYC Status'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {hi ? 'पेआउट टेस्ट करने के लिए बदलें' : 'Toggle for testing payouts'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleKyc}
                  className={`px-3 py-1 rounded-full text-[10.5px] font-bold cursor-pointer ${
                    kycVerified
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {kycVerified ? (hi ? 'सत्यापित' : 'Verified') : hi ? 'असत्यापित' : 'Unverified'}
                </button>
              </div>

              {withdrawals.length === 0 ? (
                <div className="bg-white rounded-xl border border-[#e6edf8] p-6 text-center text-xs text-slate-500">
                  {hi ? 'अभी कोई निकासी अनुरोध नहीं है।' : 'No withdrawal requests queued yet.'}
                </div>
              ) : (
                withdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-extrabold text-[#0a1833] tabular-nums">
                        {formatINR(w.amount)}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {w.destination} · {w.createdAt}
                      </p>
                    </div>
                    {w.status === 'pending' ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onReviewWithdrawal(w.id, 'approved')}
                          className="h-7 px-2.5 rounded-lg bg-emerald-600 text-white text-[10.5px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          {hi ? 'स्वीकृत' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewWithdrawal(w.id, 'rejected')}
                          className="h-7 px-2.5 rounded-lg bg-red-50 text-[#f02835] text-[10.5px] font-bold cursor-pointer"
                        >
                          {hi ? 'अस्वीकृत' : 'Reject'}
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                          w.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-[#f02835]'
                        }`}
                      >
                        {w.status}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'add' && (
            <div className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold text-[#0a1833]">Add Custom Match</p>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value as SportId)}
                className="w-full h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-semibold"
              >
                <option value="cricket">Cricket</option>
                <option value="football">Football</option>
                <option value="tennis">Tennis</option>
                <option value="basketball">Basketball</option>
              </select>
              <input
                type="text"
                value={tournament}
                onChange={(e) => setTournament(e.target.value)}
                placeholder="Tournament name"
                className="w-full h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-medium"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={teamA}
                  onChange={(e) => setTeamA(e.target.value)}
                  placeholder="Team A (e.g. MI)"
                  className="h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-semibold uppercase"
                />
                <input
                  type="text"
                  value={teamB}
                  onChange={(e) => setTeamB(e.target.value)}
                  placeholder="Team B (e.g. CSK)"
                  className="h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-semibold uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.05"
                  value={oddsA}
                  onChange={(e) => setOddsA(e.target.value)}
                  placeholder="Team A Odds"
                  className="h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-semibold tabular-nums"
                />
                <input
                  type="number"
                  step="0.05"
                  value={oddsB}
                  onChange={(e) => setOddsB(e.target.value)}
                  placeholder="Team B Odds"
                  className="h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-semibold tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={handleCreateMatch}
                className="w-full h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white text-xs font-bold cursor-pointer"
              >
                {hi ? 'होम पर मैच पब्लिश करें' : 'Publish Match to Home'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
