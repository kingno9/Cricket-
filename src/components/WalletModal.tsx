import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  Landmark,
  ShieldCheck,
  Smartphone,
  Tag,
  X,
} from 'lucide-react';
import { formatINR } from './Header';
import type { Translations } from '../lib/i18n';

interface WalletModalProps {
  open: boolean;
  initialTab?: 'deposit' | 'withdraw' | 'kyc' | 'refer';
  walletBalance: number;
  kycVerified: boolean;
  referralCode: string;
  referralCount: number;
  usedPromos: string[];
  depositLimit: number;
  todayDeposited: number;
  t: Translations;
  onClose: () => void;
  onDeposit: (amount: number, method: string, bonus: number, promoCode?: string) => Promise<void>;
  onWithdraw: (amount: number, destination: string) => Promise<void>;
  onCompleteKyc: () => void;
  onCopyReferral: () => void;
}

const DEPOSIT_AMOUNTS = [250, 500, 1000, 2500];

const PROMO_RULES: Record<string, { label: string; calc: (amt: number) => number }> = {
  WELCOME100: { label: '+₹100 bonus', calc: () => 100 },
  BONUS50: { label: '+₹50 bonus', calc: () => 50 },
  IPL20: { label: '+20% (max ₹500)', calc: (amt) => Math.min(500, Math.round(amt * 0.2)) },
};

export function WalletModal({
  open,
  initialTab = 'deposit',
  walletBalance,
  kycVerified,
  referralCode,
  referralCount,
  usedPromos,
  depositLimit,
  todayDeposited,
  t,
  onClose,
  onDeposit,
  onWithdraw,
  onCompleteKyc,
  onCopyReferral,
}: WalletModalProps) {
  const [tab, setTab] = useState<'deposit' | 'withdraw' | 'kyc' | 'refer'>(initialTab);
  const [depositAmt, setDepositAmt] = useState('500');
  const [method, setMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [withdrawAmt, setWithdrawAmt] = useState('250');
  const [upiId, setUpiId] = useState('');
  const [kycName, setKycName] = useState('');
  const [kycDob, setKycDob] = useState('');
  const [kycPan, setKycPan] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const numericDeposit = Number(depositAmt) || 0;
  const promoBonus =
    appliedPromo && PROMO_RULES[appliedPromo] ? PROMO_RULES[appliedPromo].calc(numericDeposit) : 0;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (!PROMO_RULES[code]) {
      setError('Invalid promo code. Try WELCOME100, BONUS50, or IPL20.');
      setAppliedPromo(null);
      return;
    }
    if (usedPromos.includes(code)) {
      setError(`Code ${code} has already been used.`);
      setAppliedPromo(null);
      return;
    }
    setError(null);
    setAppliedPromo(code);
  };

  const handleDeposit = async () => {
    if (numericDeposit < 50 || numericDeposit > 100000) {
      setError('Enter an amount between ₹50 and ₹1,00,000.');
      return;
    }
    if (depositLimit > 0 && todayDeposited + numericDeposit > depositLimit) {
      setError(`Exceeds your daily deposit limit of ${formatINR(depositLimit)}.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onDeposit(numericDeposit, method, promoBonus, appliedPromo || undefined);
      setAppliedPromo(null);
      setPromoInput('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deposit failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async () => {
    const amt = Number(withdrawAmt) || 0;
    if (amt < 50) {
      setError('Minimum withdrawal is ₹50.');
      return;
    }
    if (amt > walletBalance) {
      setError('Insufficient wallet balance.');
      return;
    }
    if (!upiId.trim() || upiId.trim().length < 4) {
      setError('Enter a valid UPI ID or bank account.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onWithdraw(amt, upiId.trim());
      setUpiId('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Withdrawal failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleKycSubmit = () => {
    if (kycName.trim().length < 3 || !kycDob || kycPan.trim().length < 5) {
      setError('Please fill out all verification details.');
      return;
    }
    setError(null);
    onCompleteKyc();
    setKycPan('');
  };

  const handleCopy = () => {
    const link = `${window.location.origin}/?ref=${referralCode}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    onCopyReferral();
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[430px] max-h-[88vh] bg-white rounded-t-3xl shadow-2xl px-4 pt-2.5 pb-5 overflow-y-auto">
        <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />

        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div>
            <p className="text-[10.5px] font-medium text-slate-500">{t.walletBalance}</p>
            <p className="font-display text-lg font-extrabold text-[#0a1833] tabular-nums">
              {formatINR(walletBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Tabs */}
        <div className="mt-3 grid grid-cols-4 gap-1 bg-[#edf2f9] p-1 rounded-xl">
          {(
            [
              { id: 'deposit', label: t.deposit, Icon: ArrowDownLeft },
              { id: 'withdraw', label: t.withdraw, Icon: ArrowUpRight },
              { id: 'kyc', label: 'KYC', Icon: ShieldCheck },
              { id: 'refer', label: t.refer, Icon: Gift },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setError(null);
              }}
              className={`h-8 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-0.5 cursor-pointer transition ${
                tab === id ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              <Icon className="w-3 h-3 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {tab === 'deposit' && (
          <div className="mt-3.5 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="deposit-input" className="text-[11px] font-bold text-[#0a1833]">
                  Amount (INR)
                </label>
                {depositLimit > 0 && (
                  <span className="text-[9.5px] font-semibold text-slate-500 tabular-nums">
                    Limit: {formatINR(depositLimit)}/day
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0a1833]">
                  ₹
                </span>
                <input
                  id="deposit-input"
                  type="number"
                  min={50}
                  step={50}
                  value={depositAmt}
                  onChange={(e) => {
                    setDepositAmt(e.target.value);
                    setError(null);
                  }}
                  className="w-full h-10 pl-7 pr-3 rounded-xl border border-[#cfdbe9] font-display text-base font-extrabold text-[#0a1833] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5 mt-2">
                {DEPOSIT_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDepositAmt(String(val));
                      setError(null);
                    }}
                    className={`h-8 rounded-lg text-[11px] font-bold tabular-nums cursor-pointer transition ${
                      numericDeposit === val
                        ? 'bg-[#0b57f5] text-white'
                        : 'bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0a1833]'
                    }`}
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
            </div>

            {/* Promo Code Box */}
            <div>
              <label htmlFor="promo-code-input" className="text-[11px] font-bold text-[#0a1833] flex items-center gap-1 mb-1">
                <Tag className="w-3 h-3 text-[#0b57f5]" />
                Promo Code
              </label>
              <div className="flex gap-1.5">
                <input
                  id="promo-code-input"
                  type="text"
                  maxLength={20}
                  placeholder="WELCOME100 / BONUS50 / IPL20"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value.toUpperCase());
                    setError(null);
                  }}
                  className="flex-1 h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-semibold uppercase text-[#0a1833] focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="h-9 px-3 rounded-xl bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0b57f5] text-xs font-bold cursor-pointer shrink-0"
                >
                  Apply
                </button>
              </div>
              {appliedPromo && promoBonus > 0 && (
                <p className="mt-1 text-[10.5px] font-bold text-emerald-700">
                  {appliedPromo} applied! You get +{formatINR(promoBonus)} bonus.
                </p>
              )}
            </div>

            <div>
              <span className="text-[11px] font-bold text-[#0a1833] block mb-1.5">
                Payment Method
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'UPI', label: 'UPI', Icon: Smartphone },
                    { id: 'Card', label: 'Card', Icon: CreditCard },
                    { id: 'NetBanking', label: 'Bank', Icon: Landmark },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`h-11 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold cursor-pointer transition ${
                      method === id
                        ? 'border-[#0b57f5] bg-[#eff4ff] text-[#0b57f5]'
                        : 'border-[#e3ebf7] bg-white text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-[11px] font-semibold text-[#f02835] bg-red-50 rounded-xl px-3 py-1.5">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDeposit()}
              className="w-full h-11 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] disabled:opacity-50 text-white font-display font-bold text-sm cursor-pointer"
            >
              {busy
                ? 'Processing...'
                : `${t.deposit} ₹${numericDeposit}${promoBonus > 0 ? ` (+₹${promoBonus})` : ''} via ${method}`}
            </button>
          </div>
        )}

        {tab === 'withdraw' && (
          <div className="mt-3.5 space-y-3">
            <div>
              <label htmlFor="withdraw-amt" className="text-[11px] font-bold text-[#0a1833] block mb-1">
                Withdraw Amount (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0a1833]">
                  ₹
                </span>
                <input
                  id="withdraw-amt"
                  type="number"
                  min={50}
                  step={50}
                  value={withdrawAmt}
                  onChange={(e) => {
                    setWithdrawAmt(e.target.value);
                    setError(null);
                  }}
                  className="w-full h-10 pl-7 pr-3 rounded-xl border border-[#cfdbe9] font-display text-base font-extrabold text-[#0a1833] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="withdraw-upi" className="text-[11px] font-bold text-[#0a1833] block mb-1">
                UPI ID / Bank Account
              </label>
              <input
                id="withdraw-upi"
                type="text"
                maxLength={60}
                placeholder="name@upi or account number"
                value={upiId}
                onChange={(e) => {
                  setUpiId(e.target.value);
                  setError(null);
                }}
                className="w-full h-10 px-3 rounded-xl border border-[#cfdbe9] text-xs font-medium text-[#0a1833] focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
              />
            </div>

            {!kycVerified && (
              <p className="text-[10.5px] font-semibold text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
                Tip: Complete KYC verification in the KYC tab for faster withdrawals.
              </p>
            )}

            {error && (
              <p className="text-[11px] font-semibold text-[#f02835] bg-red-50 rounded-xl px-3 py-1.5">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleWithdraw()}
              className="w-full h-11 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] disabled:opacity-50 text-white font-display font-bold text-sm cursor-pointer"
            >
              {busy ? 'Processing...' : `Request ${t.withdraw} ₹${Number(withdrawAmt) || 0}`}
            </button>
          </div>
        )}

        {tab === 'kyc' && (
          <div className="mt-3.5 space-y-3">
            {kycVerified ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-center">
                <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto mb-2" />
                <p className="font-display text-base font-extrabold text-emerald-800">
                  {t.kycStatus}: {t.verified}
                </p>
                <p className="text-xs text-emerald-700 mt-1">
                  Your profile is verified for instant withdrawals and full wallet limits.
                </p>
              </div>
            ) : (
              <>
                <p className="text-[11px] text-slate-500">
                  Verify your profile locally to enable verified withdrawal status. Raw ID numbers are never stored on servers.
                </p>
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Full Name (as per ID)"
                  value={kycName}
                  onChange={(e) => {
                    setKycName(e.target.value);
                    setError(null);
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-[#cfdbe9] text-xs font-medium text-[#0a1833]"
                />
                <input
                  type="date"
                  value={kycDob}
                  onChange={(e) => {
                    setKycDob(e.target.value);
                    setError(null);
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-[#cfdbe9] text-xs font-medium text-[#0a1833]"
                />
                <input
                  type="text"
                  maxLength={12}
                  placeholder="PAN / ID Number"
                  value={kycPan}
                  onChange={(e) => {
                    setKycPan(e.target.value.toUpperCase());
                    setError(null);
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-[#cfdbe9] text-xs font-medium uppercase text-[#0a1833]"
                />
                {error && (
                  <p className="text-[11px] font-semibold text-[#f02835] bg-red-50 rounded-xl px-3 py-1.5">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleKycSubmit}
                  className="w-full h-11 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white font-display font-bold text-sm cursor-pointer"
                >
                  Submit Verification
                </button>
              </>
            )}
          </div>
        )}

        {tab === 'refer' && (
          <div className="mt-3.5 space-y-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#0b57f5] to-[#0a2870] text-white p-4">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5" />
                <h4 className="font-display text-base font-extrabold">Refer & Earn ₹100</h4>
              </div>
              <p className="text-xs text-blue-100 mt-1">
                Share your invite code with friends. Get ₹100 bonus when they join and play.
              </p>
              <div className="mt-3 bg-white/15 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-display text-sm font-extrabold tracking-wider">
                  {referralCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="bg-white text-[#0b57f5] text-[11px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#f4f7fc] border border-[#e6edf8] p-3 text-center">
                <p className="text-[10.5px] text-slate-500 font-semibold">Friends Invited</p>
                <p className="font-display text-lg font-extrabold text-[#0a1833] tabular-nums mt-0.5">
                  {referralCount}
                </p>
              </div>
              <div className="rounded-xl bg-[#f4f7fc] border border-[#e6edf8] p-3 text-center">
                <p className="text-[10.5px] text-slate-500 font-semibold">Bonus Earned</p>
                <p className="font-display text-lg font-extrabold text-emerald-700 tabular-nums mt-0.5">
                  ₹{referralCount * 100}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#e6edf8] p-3 space-y-1.5">
              <p className="text-[11px] font-bold text-[#0a1833]">Active Promo Codes</p>
              {Object.entries(PROMO_RULES).map(([code, meta]) => {
                const used = usedPromos.includes(code);
                return (
                  <div key={code} className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#0b57f5]">{code}</span>
                    <span className={used ? 'text-slate-400 line-through' : 'text-slate-600'}>
                      {used ? 'Used' : meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
