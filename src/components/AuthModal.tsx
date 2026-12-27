import { Clock, Gift, Globe, Headphones, Home, ListChecks, LogIn, LogOut, Settings, ShieldCheck, Wallet, X, Zap } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { CricketBetLogoMark } from './SportsIcons';
import { formatINR } from './Header';
import type { Language, Translations } from '../lib/i18n';
import type { NavTab } from '../types';

interface AuthModalProps {
  open: boolean;
  user: FirebaseUser | null;
  walletBalance: number;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AuthModal({
  open,
  user,
  walletBalance,
  loading,
  error,
  onClose,
  onSignIn,
  onSignOut,
}: AuthModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[340px] bg-white rounded-2xl cb-card-shadow p-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account modal"
          className="absolute right-3 top-3 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center pt-1">
          <CricketBetLogoMark className="w-10 h-9 mb-1.5" />
          <h3 className="font-display text-lg font-extrabold text-[#0a1833]">
            {user ? 'Your Account' : 'Sign in to CricketBet'}
          </h3>
          <p className="text-[11px] text-slate-500 mt-1 max-w-[240px]">
            {user
              ? 'Your wallet balance and bet history are synced to your account.'
              : 'Continue with Google to save your wallet balance and bets.'}
          </p>
        </div>

        {user ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl bg-[#f4f7fc] p-3 flex items-center gap-2.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Player'}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-white shadow-sm"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#0b57f5] text-white text-sm font-bold flex items-center justify-center">
                  {(user.displayName || 'P').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#0a1833] text-xs truncate">
                  {user.displayName || 'Cricket Fan'}
                </p>
                <p className="text-[10.5px] text-slate-500 truncate">{user.email}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#e3ebf7] px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600">Wallet Balance</span>
              <span className="font-display text-base font-extrabold text-[#0b57f5] tabular-nums">
                {formatINR(walletBalance)}
              </span>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full h-10 rounded-full bg-red-50 hover:bg-red-100 text-[#f02835] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {error && (
              <p className="text-[11px] font-semibold text-[#f02835] bg-red-50 border border-red-100 rounded-xl p-2 text-center">
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={onSignIn}
              className="w-full h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] disabled:opacity-60 text-white font-display font-bold text-sm shadow-[0_6px_16px_rgba(11,87,245,0.28)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {loading ? 'Signing in...' : 'Continue with Google'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-9 rounded-full text-slate-600 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
            >
              Continue as Guest
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface MenuDrawerProps {
  open: boolean;
  activeTab: NavTab;
  user: FirebaseUser | null;
  language?: Language;
  darkMode?: boolean;
  t?: Translations;
  onClose: () => void;
  onSelectTab: (tab: NavTab) => void;
  onToggleLanguage?: (lang: Language) => void;
  onToggleDarkMode?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenRewards?: () => void;
  onOpenAuth: () => void;
}

export function MenuDrawer({
  open,
  activeTab,
  user,
  language = 'en',
  darkMode = false,
  t,
  onClose,
  onSelectTab,
  onToggleLanguage,
  onToggleDarkMode,
  onOpenLeaderboard,
  onOpenRewards,
  onOpenAuth,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] h-full pointer-events-none flex">
        <aside className="pointer-events-auto w-[250px] max-w-[78%] bg-white h-full shadow-2xl flex flex-col">
          <div className="h-[52px] px-3.5 flex items-center justify-between border-b border-slate-100">
            <div className="flex items-center gap-1">
              <CricketBetLogoMark className="w-7 h-6" />
              <span className="font-display text-base font-extrabold">
                <span className="text-[#0a1833]">Cricket</span>
                <span className="text-[#0b57f5]">Bet</span>
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-2.5 space-y-1 flex-1">
            {(
              [
                { id: 'home', label: t?.home ?? 'Home', Icon: Home },
                { id: 'bets', label: t?.myBets ?? 'My Bets', Icon: ListChecks },
                { id: 'history', label: t?.history ?? 'History', Icon: Clock },
                { id: 'settings', label: t?.settings ?? 'Settings', Icon: Settings },
              ] as { id: NavTab; label: string; Icon: typeof Home }[]
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectTab(id);
                  onClose();
                }}
                className={`w-full h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-bold cursor-pointer transition ${
                  activeTab === id
                    ? 'bg-[#eff4ff] text-[#0b57f5]'
                    : 'text-[#0a1833] hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}

            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={() => {
                  onOpenLeaderboard();
                  onClose();
                }}
                className="w-full h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-bold text-[#0a1833] hover:bg-slate-50 cursor-pointer transition"
              >
                <Zap className="w-4 h-4 text-amber-500" />
                {t?.leaderboard ?? 'Leaderboard'}
              </button>
            )}

            {onOpenRewards && (
              <button
                type="button"
                onClick={() => {
                  onOpenRewards();
                  onClose();
                }}
                className="w-full h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-bold text-[#0a1833] hover:bg-slate-50 cursor-pointer transition"
              >
                <Gift className="w-4 h-4 text-[#0b57f5]" />
                {t?.rewards ?? 'Daily Rewards'}
              </button>
            )}

            {onToggleDarkMode && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="w-full h-10 px-3 rounded-xl flex items-center justify-between text-xs font-bold text-[#0a1833] hover:bg-slate-50 cursor-pointer transition"
              >
                <span>{t?.darkMode ?? 'Dark Mode'}</span>
                <span className="text-[10.5px] font-bold text-[#0b57f5]">
                  {darkMode ? 'ON' : 'OFF'}
                </span>
              </button>
            )}

            {onToggleLanguage && (
              <div className="pt-3 mt-2 border-t border-slate-100 px-1">
                <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1 mb-1.5 px-2">
                  <Globe className="w-3 h-3 text-[#0b57f5]" />
                  {t?.language ?? 'Language'}
                </p>
                <div className="grid grid-cols-2 gap-1 bg-[#edf2f9] p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('en')}
                    className={`h-7 rounded-lg text-[10.5px] font-bold cursor-pointer transition ${
                      language === 'en' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('hi')}
                    className={`h-7 rounded-lg text-[10.5px] font-bold cursor-pointer transition ${
                      language === 'hi' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>
              </div>
            )}
          </nav>

          <div className="p-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                onOpenAuth();
                onClose();
              }}
              className="w-full h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {user ? t?.account ?? 'Account' : t?.signIn ?? 'Sign In with Google'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function InfoModal({
  featureKey,
  onClose,
}: {
  featureKey: 'odds' | 'fair' | 'payout' | 'support' | 'help' | 'terms' | 'privacy' | null;
  onClose: () => void;
}) {
  if (!featureKey) return null;

  const content = {
    odds: {
      title: 'Live Odds — Real-Time',
      body: 'Follow live match scores and odds across cricket, football, tennis, and basketball. Tap any odds button to add a pick to your bet slip.',
      Icon: Zap,
    },
    fair: {
      title: 'Secure & Fair',
      body: 'Your account, wallet balance, and bet history are protected with Google Sign-In and secured cloud storage.',
      Icon: ShieldCheck,
    },
    payout: {
      title: 'Instant Payout',
      body: 'Settle matches or use early cash out from My Bets to update your balance immediately.',
      Icon: Wallet,
    },
    support: {
      title: '24/7 Support',
      body: 'Need help with your account, bets, or balance? Reach out anytime via support or check the FAQ for quick answers.',
      Icon: Headphones,
    },
    help: {
      title: 'Help Center & FAQ',
      body: 'Tap any blue odds button on Home to place a bet. Track open picks, use cash out, or check settlement status in My Bets and History.',
      Icon: Headphones,
    },
    terms: {
      title: 'Terms & Rules',
      body: 'All bets are settled on official match result markets. Open bets can be cashed out before final settlement subject to the current offer.',
      Icon: ShieldCheck,
    },
    privacy: {
      title: 'Privacy Policy',
      body: 'Only your authenticated profile ID and bet records are stored securely in your private account. You can sign out at any time from Settings.',
      Icon: ShieldCheck,
    },
  }[featureKey];

  const Icon = content.Icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0a1833]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[310px] bg-white rounded-2xl cb-card-shadow p-5 text-center">
        <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#0b57f5] flex items-center justify-center mx-auto mb-2.5">
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="font-display text-base font-extrabold text-[#0a1833]">{content.title}</h3>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{content.body}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full h-9 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white font-bold text-xs cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
