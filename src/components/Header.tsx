import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  ChevronDown,
  History,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { CricketBetLogoMark } from './SportsIcons';
import type { Translations } from '../lib/i18n';
import type { NavTab } from '../types';

interface HeaderProps {
  walletBalance: number;
  user: FirebaseUser | null;
  unreadAlerts: number;
  t: Translations;
  onSelectTab: (tab: NavTab) => void;
  onOpenMenu: () => void;
  onOpenAuth: () => void;
  onOpenWallet: (tab: 'deposit' | 'withdraw' | 'kyc') => void;
  onOpenNotifications: () => void;
  onSignOut: () => void;
}

export function formatINR(value: number): string {
  return `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatOdds(odds: number, format: 'decimal' | 'fractional' = 'decimal'): string {
  if (format === 'decimal') return odds.toFixed(2);
  const num = Math.max(0.01, odds - 1);
  const denominators = [1, 2, 4, 5, 8, 10, 20, 25, 100];
  let bestNum = Math.round(num);
  let bestDen = 1;
  let bestErr = Math.abs(num - bestNum / bestDen);
  for (const d of denominators) {
    const n = Math.max(1, Math.round(num * d));
    const err = Math.abs(num - n / d);
    if (err < bestErr) {
      bestErr = err;
      bestNum = n;
      bestDen = d;
    }
  }
  return `${bestNum}/${bestDen}`;
}

export function Header({
  walletBalance,
  user,
  unreadAlerts,
  t,
  onSelectTab,
  onOpenMenu,
  onOpenAuth,
  onOpenWallet,
  onOpenNotifications,
  onSignOut,
}: HeaderProps) {
  const [walletOpen, setWalletOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!walletOpen) return;
    const handleClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setWalletOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [walletOpen]);

  return (
    <header className="sticky top-0 z-30 bg-white cb-header-shadow h-[52px]">
      <div className="h-full px-2.5 flex items-center justify-between gap-1.5">
        {/* Left: Hamburger + Brand Logo */}
        <div className="flex items-center gap-0.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open menu"
            className="w-8 h-8 -ml-0.5 rounded-full flex items-center justify-center text-[#0a1833] hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
          >
            <Menu className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-0.5 cursor-pointer shrink-0 whitespace-nowrap rounded-lg pr-0.5"
          >
            <CricketBetLogoMark className="w-7 h-6 shrink-0" />
            <span className="font-display text-[16.5px] font-extrabold tracking-tight leading-none">
              <span className="text-[#0a1833]">Cricket</span>
              <span className="text-[#0b57f5]">Bet</span>
            </span>
          </button>
        </div>

        {/* Right: Wallet chip + Bell + Profile */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setWalletOpen((prev) => !prev)}
              aria-expanded={walletOpen}
              aria-label="Open wallet menu"
              className="h-8 pl-2 pr-1.5 rounded-full bg-white border border-[#dbe4f0] shadow-[0_1px_5px_rgba(15,42,95,0.07)] hover:border-[#b7cbe9] flex items-center gap-1 text-[#0a1833] cursor-pointer transition whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-[4px] bg-[#0a1833] text-white flex items-center justify-center shrink-0">
                <Wallet className="w-2.5 h-2.5" strokeWidth={2.4} />
              </span>
              <span className="text-[11.5px] font-bold tabular-nums tracking-tight">
                {formatINR(walletBalance)}
              </span>
              <ChevronDown
                className={`w-3 h-3 text-[#0a1833] transition-transform ${walletOpen ? 'rotate-180' : ''}`}
                strokeWidth={2.4}
              />
            </button>

            {walletOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl cb-card-shadow border border-[#e3ebf7] p-2.5 z-50">
                <div className="px-2 pb-2 mb-1.5 border-b border-slate-100">
                  <p className="text-[10.5px] font-medium text-slate-500">{t.walletBalance}</p>
                  <p className="font-display text-lg font-extrabold text-[#0a1833] tabular-nums mt-0.5">
                    {formatINR(walletBalance)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onOpenWallet('deposit');
                    setWalletOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-semibold text-[#0b57f5] hover:bg-[#eff4ff] transition cursor-pointer"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  {t.deposit}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onOpenWallet('withdraw');
                    setWalletOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-semibold text-[#0a1833] hover:bg-slate-50 transition cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                  {t.withdraw}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onOpenWallet('kyc');
                    setWalletOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                  {t.kycStatus}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('history');
                    setWalletOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-slate-500" />
                  {t.transactions}
                </button>

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      setWalletOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 mt-1 border-t border-slate-100 rounded-xl text-xs font-medium text-[#f02835] hover:bg-red-50 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t.signOut}
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={t.notifications}
            className="relative w-8 h-8 rounded-full bg-white border border-[#dbe4f0] shadow-[0_1px_5px_rgba(15,42,95,0.07)] hover:border-[#0b57f5] flex items-center justify-center text-[#0a1833] cursor-pointer transition shrink-0"
          >
            <Bell className="w-3.5 h-3.5" strokeWidth={2.2} />
            {unreadAlerts > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#f02835] text-white text-[8.5px] font-extrabold flex items-center justify-center tabular-nums">
                {unreadAlerts > 9 ? '9+' : unreadAlerts}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? 'Account profile' : t.signIn}
            className="w-8 h-8 rounded-full bg-white border border-[#dbe4f0] shadow-[0_1px_5px_rgba(15,42,95,0.07)] hover:border-[#0b57f5] flex items-center justify-center overflow-hidden cursor-pointer transition shrink-0"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Player'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-[18px] h-[18px] rounded-full bg-[#0a1833] text-white flex items-center justify-center">
                <User className="w-3 h-3 fill-white" strokeWidth={1.8} />
              </div>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
