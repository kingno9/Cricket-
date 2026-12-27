import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { ArrowRight, Receipt, Search, Star, X } from 'lucide-react';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  adjustWalletAtomic,
  ensureUserProfile,
  placeBetAtomic,
  settleBetAtomic,
  subscribeUserBets,
  subscribeUserProfile,
  subscribeUserTransactions,
  updateUserPreferences,
} from './lib/firebaseService';
import { TRANSLATIONS, type Language } from './lib/i18n';
import { INITIAL_MATCHES } from './data/matches';
import {
  INITIAL_VIRTUAL_BALANCE,
  type AppNotification,
  type Bet,
  type BetSlipSelection,
  type ComboLeg,
  type CommentaryItem,
  type Match,
  type NavTab,
  type PendingWithdrawal,
  type SportId,
  type SupportTicket,
  type UserProfile,
  type WalletTransaction,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header, formatOdds } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { FeatureStrip } from './components/FeatureStrip';
import { LiveMatchCard } from './components/LiveMatchCard';
import { PopularSports } from './components/PopularSports';
import { BottomNav } from './components/BottomNav';
import { BetSlip } from './components/BetSlip';
import { MatchDetailModal } from './components/MatchDetailModal';
import { WalletModal } from './components/WalletModal';
import { NotificationSheet } from './components/NotificationSheet';
import { SupportModal } from './components/SupportModal';
import { AdminConsoleModal } from './components/AdminConsoleModal';
import { AgeGateModal, PinLockScreen } from './components/SecurityGates';
import { OfflineIndicator } from './components/PWAControls';
import { MyBetsView } from './components/MyBetsView';
import { HistoryView } from './components/HistoryView';
import { SettingsView, type OddsFormat } from './components/SettingsView';
import { AuthModal, InfoModal, MenuDrawer } from './components/AuthModal';

const STORAGE_KEYS = {
  oddsFormat: 'cb_odds_format',
  matchAlerts: 'cb_match_alerts',
  dailyLimit: 'cb_daily_limit',
  depositLimit: 'cb_deposit_limit',
  sessionReminder: 'cb_session_reminder',
  lang: 'cb_lang',
  autoSettle: 'cb_auto_settle',
  kycVerified: 'cb_kyc_verified',
  favorites: 'cb_fav_matches',
  reminders: 'cb_reminders',
  usedPromos: 'cb_used_promos',
  refCode: 'cb_ref_code',
  refCount: 'cb_ref_count',
  supportTickets: 'cb_support_tickets',
  withdrawQueue: 'cb_withdraw_queue',
  ageOk: 'cb_age_ok',
  appPin: 'cb_app_pin',
} as const;

type InfoKey = 'odds' | 'fair' | 'payout' | 'support' | 'help' | 'terms' | 'privacy';

const LIVE_COMMENTARY_POOL: Array<{
  runs: number;
  wickets: number;
  badge: string;
  badgeTone: CommentaryItem['badgeTone'];
  text: string;
}> = [
  {
    runs: 1,
    wickets: 0,
    badge: '1',
    badgeTone: 'normal',
    text: 'Pushed gently into the cover gap for a quick single.',
  },
  {
    runs: 4,
    wickets: 0,
    badge: '4',
    badgeTone: 'four',
    text: 'FOUR! Crisp drive through extra cover races away to the boundary.',
  },
  {
    runs: 2,
    wickets: 0,
    badge: '2',
    badgeTone: 'normal',
    text: 'Worked off the pads into deep square leg, easy brace.',
  },
  {
    runs: 6,
    wickets: 0,
    badge: '6',
    badgeTone: 'six',
    text: 'SIX! Clean swing over long-on, sails high into the stands!',
  },
  {
    runs: 0,
    wickets: 1,
    badge: 'W',
    badgeTone: 'wicket',
    text: 'OUT! Leading edge straight up, safely taken inside the circle.',
  },
  {
    runs: 0,
    wickets: 0,
    badge: '0',
    badgeTone: 'normal',
    text: 'Good length delivery outside off, dot ball.',
  },
];

function readLocalBoolean(key: string, fallback: boolean): boolean {
  try {
    const val = window.localStorage.getItem(key);
    if (val === null) return fallback;
    return val === 'true';
  } catch {
    return fallback;
  }
}

function readLocalNumber(key: string, fallback: number): number {
  try {
    const val = window.localStorage.getItem(key);
    if (val === null) return fallback;
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : fallback;
  } catch {
    return fallback;
  }
}

function readLocalString(key: string, fallback: string): string {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function readLocalJSON<T>(key: string, fallback: T): T {
  try {
    const val = window.localStorage.getItem(key);
    if (!val) return fallback;
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

function formatNowShort(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function makeSelectionKey(sel: Pick<BetSlipSelection, 'matchId' | 'selectionId'>): string {
  return `${sel.matchId}:${sel.selectionId}`;
}

function getOrCreateRefCode(): string {
  const existing = readLocalString(STORAGE_KEYS.refCode, '');
  if (existing) return existing;
  const created = `CB${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  try {
    window.localStorage.setItem(STORAGE_KEYS.refCode, created);
  } catch {
    // Ignore
  }
  return created;
}

function CricketBetApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [selectedSport, setSelectedSport] = useState<SportId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'upcoming' | 'favorites'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllMatches, setShowAllMatches] = useState(false);

  const [betSelections, setBetSelections] = useState<BetSlipSelection[]>([]);
  const [slipOpen, setSlipOpen] = useState(false);
  const [detailMatchId, setDetailMatchId] = useState<string | null>(null);
  const [walletModal, setWalletModal] = useState<{
    open: boolean;
    tab: 'deposit' | 'withdraw' | 'kyc' | 'refer';
  }>({ open: false, tab: 'deposit' });
  const [notifOpen, setNotifOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [infoKey, setInfoKey] = useState<InfoKey | null>(null);

  // Security Gates
  const [ageVerified, setAgeVerified] = useState<boolean>(() =>
    readLocalBoolean(STORAGE_KEYS.ageOk, false)
  );
  const [appPin, setAppPin] = useState<string>(() => readLocalString(STORAGE_KEYS.appPin, ''));
  const [pinLocked, setPinLocked] = useState<boolean>(
    () => Boolean(readLocalString(STORAGE_KEYS.appPin, ''))
  );

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [cloudBets, setCloudBets] = useState<Bet[]>([]);
  const [cloudTransactions, setCloudTransactions] = useState<WalletTransaction[]>([]);

  // Guest fallback state
  const [guestName, setGuestName] = useState('Cricket Fan');
  const [guestBalance, setGuestBalance] = useState(INITIAL_VIRTUAL_BALANCE);
  const [guestDefaultStake, setGuestDefaultStake] = useState(100);
  const [guestLiveUpdates, setGuestLiveUpdates] = useState(true);
  const [guestBets, setGuestBets] = useState<Bet[]>([]);
  const [guestTransactions, setGuestTransactions] = useState<WalletTransaction[]>([
    {
      id: 'tx_welcome',
      userId: 'guest',
      type: 'deposit',
      amount: INITIAL_VIRTUAL_BALANCE,
      label: 'Opening wallet balance',
      balanceAfter: INITIAL_VIRTUAL_BALANCE,
      createdAt: new Date(),
    },
  ]);

  // Preferences & Feature State
  const [language, setLanguage] = useState<Language>(() =>
    readLocalString(STORAGE_KEYS.lang, 'en') === 'hi' ? 'hi' : 'en'
  );
  const [oddsFormat, setOddsFormat] = useState<OddsFormat>(() =>
    readLocalString(STORAGE_KEYS.oddsFormat, 'decimal') === 'fractional'
      ? 'fractional'
      : 'decimal'
  );
  const [matchAlerts, setMatchAlerts] = useState<boolean>(() =>
    readLocalBoolean(STORAGE_KEYS.matchAlerts, true)
  );
  const [autoSettle, setAutoSettle] = useState<boolean>(() =>
    readLocalBoolean(STORAGE_KEYS.autoSettle, true)
  );
  const [dailyLimit, setDailyLimit] = useState<number>(() =>
    readLocalNumber(STORAGE_KEYS.dailyLimit, 0)
  );
  const [depositLimit, setDepositLimit] = useState<number>(() =>
    readLocalNumber(STORAGE_KEYS.depositLimit, 0)
  );
  const [sessionReminder, setSessionReminder] = useState<boolean>(() =>
    readLocalBoolean(STORAGE_KEYS.sessionReminder, false)
  );
  const [kycVerified, setKycVerified] = useState<boolean>(() =>
    readLocalBoolean(STORAGE_KEYS.kycVerified, false)
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readLocalJSON<string[]>(STORAGE_KEYS.favorites, ['ind-vs-aus-t20'])
  );
  const [reminders, setReminders] = useState<string[]>(() =>
    readLocalJSON<string[]>(STORAGE_KEYS.reminders, [])
  );
  const [usedPromos, setUsedPromos] = useState<string[]>(() =>
    readLocalJSON<string[]>(STORAGE_KEYS.usedPromos, [])
  );
  const [referralCode] = useState<string>(getOrCreateRefCode);
  const [referralCount, setReferralCount] = useState<number>(() =>
    readLocalNumber(STORAGE_KEYS.refCount, 0)
  );
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() =>
    readLocalJSON<SupportTicket[]>(STORAGE_KEYS.supportTickets, [])
  );
  const [withdrawQueue, setWithdrawQueue] = useState<PendingWithdrawal[]>(() =>
    readLocalJSON<PendingWithdrawal[]>(STORAGE_KEYS.withdrawQueue, [])
  );

  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'n_ind_aus_live',
      title: 'IND vs AUS is Live',
      message: 'India 148/3 (18.2 ov). Tap the card for scorecard, H2H & win probability.',
      time: formatNowShort(),
      read: false,
      tone: 'info',
    },
    {
      id: 'n_promo_tip',
      title: 'Promo Codes Active',
      message: 'Use WELCOME100, BONUS50, or IPL20 when depositing to unlock bonus credit.',
      time: formatNowShort(),
      read: false,
      tone: 'win',
    },
  ]);

  const [isPlacingBet, setIsPlacingBet] = useState(false);
  const [busyBetId, setBusyBetId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const matchesSectionRef = useRef<HTMLElement>(null);
  const settledMatchIdsRef = useRef<Set<string>>(new Set());

  const t = TRANSLATIONS[language];

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const pushNotification = useCallback(
    (title: string, message: string, tone: AppNotification['tone'] = 'info') => {
      const item: AppNotification = {
        id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        message,
        time: formatNowShort(),
        read: false,
        tone,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 25));

      if (
        matchAlerts &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        try {
          new window.Notification(title, { body: message });
        } catch {
          // Ignore inside sandboxed iframe
        }
      }
    },
    [matchAlerts]
  );

  const activeBalance = user ? profile?.walletBalance ?? INITIAL_VIRTUAL_BALANCE : guestBalance;
  const activeDisplayName = user ? profile?.displayName ?? user.displayName ?? 'Player' : guestName;
  const activeDefaultStake = user ? profile?.defaultStake ?? 100 : guestDefaultStake;
  const activeLiveUpdates = user ? profile?.liveUpdates ?? true : guestLiveUpdates;
  const activeBets = user ? cloudBets : guestBets;
  const activeTransactions = user ? cloudTransactions : guestTransactions;

  const openBetsCount = useMemo(
    () => activeBets.filter((b) => b.status === 'open').length,
    [activeBets]
  );

  const todayStaked = useMemo(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    return activeBets.reduce((sum, bet) => {
      if (!bet.createdAt || bet.createdAt.getTime() >= startOfDay.getTime()) {
        return sum + bet.stake;
      }
      return sum + 0;
    }, 0);
  }, [activeBets]);

  const todayDeposited = useMemo(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    return activeTransactions.reduce((sum, tx) => {
      if (
        tx.type === 'deposit' &&
        tx.amount > 0 &&
        (!tx.createdAt || tx.createdAt.getTime() >= startOfDay.getTime()) &&
        tx.id !== 'tx_welcome'
      ) {
        return sum + tx.amount;
      }
      return sum;
    }, 0);
  }, [activeTransactions]);

  const unreadAlerts = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const selectedKeys = useMemo(
    () => new Set(betSelections.map((s) => makeSelectionKey(s))),
    [betSelections]
  );

  const combinedOdds = useMemo(
    () => Math.round(betSelections.reduce((acc, s) => acc * s.odds, 1) * 100) / 100,
    [betSelections]
  );

  const detailMatch = useMemo(
    () => matches.find((m) => m.id === detailMatchId) ?? null,
    [matches, detailMatchId]
  );

  const betsRef = useRef<Bet[]>(activeBets);
  const balanceRef = useRef<number>(activeBalance);
  const userRef = useRef<FirebaseUser | null>(user);
  const autoSettleRef = useRef<boolean>(autoSettle);

  useEffect(() => {
    betsRef.current = activeBets;
  }, [activeBets]);

  useEffect(() => {
    balanceRef.current = activeBalance;
  }, [activeBalance]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    autoSettleRef.current = autoSettle;
  }, [autoSettle]);

  // Verify Firestore connection once
  useEffect(() => {
    void testConnection();
  }, []);

  // Session break reminder every 20 minutes when enabled
  useEffect(() => {
    if (!sessionReminder) return;
    const timer = window.setInterval(() => {
      showToast('Session reminder: consider taking a quick break.');
      pushNotification(
        'Take a Short Break',
        'You have been playing for 20 minutes. Play responsibly.',
        'info'
      );
    }, 20 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [sessionReminder, pushNotification, showToast]);

  // Auth listener + real-time Firestore subscriptions
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubBets: (() => void) | null = null;
    let unsubTxs: (() => void) | null = null;

    const cleanupSubs = () => {
      unsubProfile?.();
      unsubBets?.();
      unsubTxs?.();
      unsubProfile = null;
      unsubBets = null;
      unsubTxs = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      cleanupSubs();
      setUser(currentUser);
      if (!currentUser) {
        setProfile(null);
        setCloudBets([]);
        setCloudTransactions([]);
        return;
      }

      try {
        const ensured = await ensureUserProfile(
          currentUser.uid,
          currentUser.displayName || 'Cricket Fan'
        );
        setProfile(ensured);
        unsubProfile = subscribeUserProfile(currentUser.uid, setProfile);
        unsubBets = subscribeUserBets(currentUser.uid, setCloudBets);
        unsubTxs = subscribeUserTransactions(currentUser.uid, setCloudTransactions);
      } catch (err) {
        console.error('Failed to sync user profile:', err);
      }
    });

    return () => {
      unsubAuth();
      cleanupSubs();
    };
  }, []);

  const settleSingleBet = useCallback(
    async (
      bet: Bet,
      outcome: 'won' | 'lost' | 'cashed_out',
      payoutAmount: number,
      notifyMsg?: string
    ) => {
      const currentUser = userRef.current;
      const currentBal = balanceRef.current;

      if (currentUser) {
        await settleBetAtomic(currentUser.uid, currentBal, bet, outcome, payoutAmount);
      } else {
        const cleanPayout = outcome === 'lost' ? 0 : Math.round(payoutAmount * 100) / 100;
        const newBal = Math.round((currentBal + cleanPayout) * 100) / 100;
        balanceRef.current = newBal;
        setGuestBalance(newBal);
        setGuestBets((prev) =>
          prev.map((b) =>
            b.id === bet.id
              ? { ...b, status: outcome, settledPayout: cleanPayout, updatedAt: new Date() }
              : b
          )
        );
        if (cleanPayout > 0) {
          setGuestTransactions((prev) => [
            {
              id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              userId: 'guest',
              type: outcome === 'cashed_out' ? 'cash_out' : 'bet_won',
              amount: cleanPayout,
              label:
                outcome === 'cashed_out'
                  ? `Cash out: ${bet.matchTitle}`
                  : `Won: ${bet.selection} (${bet.matchTitle})`,
              balanceAfter: newBal,
              createdAt: new Date(),
            },
            ...prev,
          ]);
        }
      }

      if (notifyMsg) {
        pushNotification(
          outcome === 'won'
            ? 'Bet Won'
            : outcome === 'cashed_out'
            ? 'Cash Out Complete'
            : 'Bet Settled',
          notifyMsg,
          outcome === 'won' ? 'win' : 'info'
        );
      }
    },
    [pushNotification]
  );

  // Live ticker for score, odds, commentary, alerts, and optional auto-settle
  useEffect(() => {
    if (!activeLiveUpdates) return;

    const interval = window.setInterval(() => {
      let finishedMatchId: string | null = null;
      let finishedMatchTitle = '';
      let alertPayload: { title: string; message: string; tone: AppNotification['tone'] } | null =
        null;

      setMatches((prev) =>
        prev.map((m) => {
          if (m.id !== 'ind-vs-aus-t20' || !m.isLive) return m;

          const [runsStr, wktsStr] = m.score.split('/');
          let runs = Number(runsStr) || 148;
          let wkts = Number(wktsStr) || 3;

          const [ovMajorStr, ovMinorStr] = m.oversOrClock.replace(' ov', '').split('.');
          let ovMajor = Number(ovMajorStr) || 18;
          let ovMinor = Number(ovMinorStr) || 2;

          if (ovMajor >= 20) return m;

          const event =
            LIVE_COMMENTARY_POOL[Math.floor(Math.random() * LIVE_COMMENTARY_POOL.length)];
          ovMinor += 1;
          if (ovMinor >= 6) {
            ovMajor += 1;
            ovMinor = 0;
          }

          runs += event.runs;
          if (event.wickets > 0 && wkts < 9) {
            wkts += 1;
          }

          const newOverLabel = `${ovMajor}.${ovMinor}`;
          const newCommentary: CommentaryItem = {
            id: `c_${Date.now()}`,
            over: newOverLabel,
            badge: event.badge,
            badgeTone: event.badgeTone,
            text: event.text,
          };

          const updatedOdds = m.odds.map((opt) => {
            if (opt.id === 'draw') return opt;
            const nudge =
              event.wickets > 0
                ? opt.id === 'ind-win'
                  ? 0.06
                  : -0.06
                : (Math.random() - 0.5) * 0.05;
            return {
              ...opt,
              odds: Math.max(1.12, Math.min(8.5, Math.round((opt.odds + nudge) * 100) / 100)),
            };
          });

          if (event.wickets > 0) {
            alertPayload = {
              title: `Wicket! ${m.title}`,
              message: `Score is now ${runs}/${wkts} (${newOverLabel} ov).`,
              tone: 'alert',
            };
          } else if (event.runs === 6) {
            alertPayload = {
              title: `SIX! ${m.title}`,
              message: `Big hit! India moves to ${runs}/${wkts} (${newOverLabel} ov).`,
              tone: 'win',
            };
          }

          if (ovMajor >= 20) {
            finishedMatchId = m.id;
            finishedMatchTitle = m.title;
            return {
              ...m,
              isLive: false,
              statusLabel: 'Innings Complete',
              score: `${runs}/${wkts}`,
              oversOrClock: '20.0 ov',
              odds: updatedOdds,
              commentary: [newCommentary, ...(m.commentary || [])].slice(0, 20),
            };
          }

          return {
            ...m,
            score: `${runs}/${wkts}`,
            oversOrClock: `${newOverLabel} ov`,
            odds: updatedOdds,
            commentary: [newCommentary, ...(m.commentary || [])].slice(0, 20),
          };
        })
      );

      if (alertPayload) {
        const { title, message, tone } = alertPayload;
        pushNotification(title, message, tone);
      }

      if (
        finishedMatchId &&
        autoSettleRef.current &&
        !settledMatchIdsRef.current.has(finishedMatchId)
      ) {
        settledMatchIdsRef.current.add(finishedMatchId);
        const matchOpenBets = betsRef.current.filter(
          (b) => b.status === 'open' && b.matchId === finishedMatchId
        );
        if (matchOpenBets.length > 0) {
          void (async () => {
            for (const bet of matchOpenBets) {
              const won = Math.random() > 0.42;
              const payout = won ? bet.potentialPayout : 0;
              await settleSingleBet(
                bet,
                won ? 'won' : 'lost',
                payout,
                won
                  ? `${bet.selection} won ₹${payout.toFixed(0)} on ${finishedMatchTitle}!`
                  : `${bet.selection} settled as lost on ${finishedMatchTitle}.`
              );
            }
          })();
        } else {
          pushNotification(
            `${finishedMatchTitle} Innings Complete`,
            'Final over completed. Check the scorecard for full stats.',
            'info'
          );
        }
      }
    }, 6500);

    return () => window.clearInterval(interval);
  }, [activeLiveUpdates, pushNotification, settleSingleBet]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      showToast('Signed in successfully');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAuthModalOpen(false);
    showToast('Signed out');
  };

  const handleToggleFavorite = (matchId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(matchId);
      const next = exists ? prev.filter((id) => id !== matchId) : [...prev, matchId];
      writeLocalJSON(STORAGE_KEYS.favorites, next);
      showToast(exists ? 'Removed from favorites' : 'Added to favorites');
      return next;
    });
  };

  const handleToggleReminder = (match: Match) => {
    setReminders((prev) => {
      const exists = prev.includes(match.id);
      const next = exists ? prev.filter((id) => id !== match.id) : [...prev, match.id];
      writeLocalJSON(STORAGE_KEYS.reminders, next);
      if (!exists) {
        pushNotification(
          `Reminder Set: ${match.title}`,
          `We'll notify you before toss (${match.statusLabel}).`,
          'info'
        );
        showToast(`Reminder set for ${match.title}`);
      } else {
        showToast('Reminder removed');
      }
      return next;
    });
  };

  const handleToggleOdds = (selection: BetSlipSelection) => {
    const key = makeSelectionKey(selection);
    setBetSelections((prev) => {
      const exists = prev.some((s) => makeSelectionKey(s) === key);
      if (exists) {
        return prev.filter((s) => makeSelectionKey(s) !== key);
      }
      const withoutSameMarket = prev.filter(
        (s) => !(s.matchId === selection.matchId && s.marketLabel === selection.marketLabel)
      );
      return [...withoutSameMarket, selection].slice(0, 10);
    });
  };

  const handleRemoveSelection = (key: string) => {
    setBetSelections((prev) => prev.filter((s) => makeSelectionKey(s) !== key));
  };

  const handleClearSelections = () => {
    setBetSelections([]);
    setSlipOpen(false);
  };

  const handlePlaceBets = async (mode: 'single' | 'combo', stakePerBet: number) => {
    if (betSelections.length === 0) return;

    const isCombo = mode === 'combo' && betSelections.length >= 2;
    const comboLegs: ComboLeg[] | undefined = isCombo
      ? betSelections.map((s) => ({
          matchId: s.matchId,
          matchTitle: s.matchTitle,
          selection: s.selection,
          marketLabel: s.marketLabel,
          odds: s.odds,
          status: 'open',
        }))
      : undefined;

    const toPlace: Array<{ selection: BetSlipSelection; stake: number; legs?: ComboLeg[] }> =
      isCombo
        ? [
            {
              selection: {
                matchId: 'combo-multi',
                matchTitle: `Combo · ${betSelections.map((s) => s.matchTitle).join(' + ')}`.slice(
                  0,
                  76
                ),
                sport: betSelections[0].sport,
                marketLabel: `Combo (${betSelections.length} Picks)`,
                selectionId: 'combo',
                selection: betSelections.map((s) => s.selection).join(' / ').slice(0, 58),
                odds: combinedOdds,
              },
              stake: stakePerBet,
              legs: comboLegs,
            },
          ]
        : betSelections.map((sel) => ({ selection: sel, stake: stakePerBet }));

    setIsPlacingBet(true);
    try {
      let runningBalance = activeBalance;

      for (const item of toPlace) {
        if (user) {
          const res = await placeBetAtomic(
            user.uid,
            runningBalance,
            item.selection,
            item.stake,
            item.legs
          );
          runningBalance = res.newBalance;
        } else {
          if (item.stake > runningBalance) {
            throw new Error('Insufficient balance.');
          }
          const newBal = Math.round((runningBalance - item.stake) * 100) / 100;
          const potential = Math.round(item.stake * item.selection.odds * 100) / 100;
          runningBalance = newBal;
          const newBet: Bet = {
            id: `bet_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            userId: 'guest',
            matchId: item.selection.matchId,
            matchTitle: item.selection.matchTitle,
            sport: item.selection.sport,
            selection: item.selection.selection,
            marketLabel: item.selection.marketLabel,
            odds: item.selection.odds,
            stake: item.stake,
            potentialPayout: potential,
            status: 'open',
            settledPayout: 0,
            legs: item.legs,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          setGuestBets((prev) => [newBet, ...prev]);
          setGuestTransactions((prev) => [
            {
              id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              userId: 'guest',
              type: 'bet_placed',
              amount: -item.stake,
              label: `${item.selection.selection} (${item.selection.matchTitle})`,
              balanceAfter: newBal,
              createdAt: new Date(),
            },
            ...prev,
          ]);
        }
      }

      if (!user) {
        setGuestBalance(runningBalance);
      }

      const label = isCombo
        ? `Combo bet placed (${betSelections.length} legs)`
        : `${toPlace.length} bet${toPlace.length > 1 ? 's' : ''} placed`;
      showToast(label);
      pushNotification(
        'Bet Placed',
        `${label} · Total ₹${(isCombo ? stakePerBet : stakePerBet * betSelections.length).toFixed(
          0
        )}`,
        'info'
      );
      setBetSelections([]);
      setSlipOpen(false);
    } finally {
      setIsPlacingBet(false);
    }
  };

  const handleCashOut = async (bet: Bet, amount: number) => {
    setBusyBetId(bet.id);
    try {
      await settleSingleBet(
        bet,
        'cashed_out',
        amount,
        `Cashed out ₹${amount.toFixed(0)} from ${bet.matchTitle}.`
      );
      showToast(`Cashed out ₹${amount.toFixed(2)}`);
    } finally {
      setBusyBetId(null);
    }
  };

  const handleSimulateOutcome = async (bet: Bet, outcome: 'won' | 'lost') => {
    setBusyBetId(bet.id);
    try {
      const payout = outcome === 'won' ? bet.potentialPayout : 0;
      await settleSingleBet(
        bet,
        outcome,
        payout,
        outcome === 'won'
          ? `Won ₹${payout.toFixed(2)} on ${bet.matchTitle}!`
          : `Settled as lost on ${bet.matchTitle}.`
      );
      showToast(outcome === 'won' ? `Won ₹${payout.toFixed(2)}!` : 'Bet settled as lost');
    } finally {
      setBusyBetId(null);
    }
  };

  const handleDeposit = async (
    amount: number,
    method: string,
    bonus: number,
    promoCode?: string
  ) => {
    const totalCredit = amount + bonus;
    const target = Math.round((activeBalance + totalCredit) * 100) / 100;
    const label = promoCode
      ? `Deposit ₹${amount} via ${method} (+₹${bonus} ${promoCode})`
      : `Deposit via ${method}`;

    if (user) {
      await adjustWalletAtomic(user.uid, activeBalance, target, 'deposit', label);
    } else {
      setGuestBalance(target);
      setGuestTransactions((prev) => [
        {
          id: `tx_${Date.now()}`,
          userId: 'guest',
          type: 'deposit',
          amount: totalCredit,
          label,
          balanceAfter: target,
          createdAt: new Date(),
        },
        ...prev,
      ]);
    }

    if (promoCode) {
      setUsedPromos((prev) => {
        const next = [...prev, promoCode];
        writeLocalJSON(STORAGE_KEYS.usedPromos, next);
        return next;
      });
    }

    showToast(
      bonus > 0 ? `Added ₹${amount} + ₹${bonus} bonus!` : `Added ₹${amount.toFixed(0)} via ${method}`
    );
    pushNotification(
      'Deposit Successful',
      `₹${totalCredit.toFixed(0)} credited via ${method}${promoCode ? ` (${promoCode})` : ''}.`,
      'win'
    );
  };

  const handleWithdraw = async (amount: number, destination: string) => {
    const target = Math.round(Math.max(0, activeBalance - amount) * 100) / 100;
    const shortDest = destination.length > 22 ? `${destination.slice(0, 20)}..` : destination;
    const label = `Withdrawal to ${shortDest}`;
    if (user) {
      await adjustWalletAtomic(user.uid, activeBalance, target, 'withdraw', label);
    } else {
      setGuestBalance(target);
      setGuestTransactions((prev) => [
        {
          id: `tx_${Date.now()}`,
          userId: 'guest',
          type: 'withdraw',
          amount: -amount,
          label,
          balanceAfter: target,
          createdAt: new Date(),
        },
        ...prev,
      ]);
    }

    const req: PendingWithdrawal = {
      id: `wd_${Date.now()}`,
      amount,
      destination: shortDest,
      status: 'pending',
      createdAt: formatNowShort(),
    };
    setWithdrawQueue((prev) => {
      const next = [req, ...prev].slice(0, 30);
      writeLocalJSON(STORAGE_KEYS.withdrawQueue, next);
      return next;
    });

    showToast(`Withdrawal requested: ₹${amount.toFixed(0)}`);
    pushNotification(
      'Withdrawal Queued',
      `₹${amount.toFixed(0)} to ${shortDest} awaiting review.`,
      'info'
    );
  };

  const handleCompleteKyc = () => {
    setKycVerified(true);
    try {
      window.localStorage.setItem(STORAGE_KEYS.kycVerified, 'true');
    } catch {
      // Ignore
    }
    showToast('KYC verified');
    pushNotification('KYC Verified', 'Your account is now verified for faster withdrawals.', 'win');
  };

  const handleCopyReferral = () => {
    setReferralCount((prev) => {
      const next = prev;
      writeLocalJSON(STORAGE_KEYS.refCount, next);
      return next;
    });
    showToast('Referral link copied');
  };

  const handleSubmitTicket = (topic: SupportTicket['topic'], message: string) => {
    const ticket: SupportTicket = {
      id: `tk_${Date.now()}`,
      topic,
      message,
      status: 'Answered',
      reply: `Thanks for reaching out about ${topic}. Your ticket #${String(Date.now()).slice(
        -5
      )} has been logged.`,
      createdAt: formatNowShort(),
    };
    setSupportTickets((prev) => {
      const next = [ticket, ...prev].slice(0, 20);
      writeLocalJSON(STORAGE_KEYS.supportTickets, next);
      return next;
    });
    showToast('Support ticket submitted');
    pushNotification('Support Ticket Logged', `${topic} request received.`, 'info');
  };

  const handleToggleMatchLive = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, isLive: !m.isLive, statusLabel: !m.isLive ? 'Live' : 'Paused' }
          : m
      )
    );
  };

  const handleAdjustOdds = (matchId: string, optionId: string, delta: number) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              odds: m.odds.map((o) =>
                o.id === optionId
                  ? { ...o, odds: Math.max(1.05, Math.round((o.odds + delta) * 100) / 100) }
                  : o
              ),
            }
          : m
      )
    );
  };

  const handleAddMatch = (newMatch: Match) => {
    setMatches((prev) => [newMatch, ...prev]);
    setShowAllMatches(true);
    showToast(`${newMatch.title} published`);
  };

  const handleReviewWithdrawal = (id: string, status: 'approved' | 'rejected') => {
    setWithdrawQueue((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, status } : w));
      writeLocalJSON(STORAGE_KEYS.withdrawQueue, next);
      return next;
    });
    showToast(`Withdrawal ${status}`);
  };

  const handleSetAppPin = (pin: string) => {
    setAppPin(pin);
    try {
      if (pin) {
        window.localStorage.setItem(STORAGE_KEYS.appPin, pin);
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.appPin);
      }
    } catch {
      // Ignore
    }
    showToast(pin ? 'App Lock PIN enabled' : 'App Lock PIN disabled');
  };

  const handleClearLocalData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => {
      if (k !== STORAGE_KEYS.ageOk) {
        try {
          window.localStorage.removeItem(k);
        } catch {
          // Ignore
        }
      }
    });
    setFavorites([]);
    setReminders([]);
    setUsedPromos([]);
    setSupportTickets([]);
    setWithdrawQueue([]);
    setKycVerified(false);
    setAppPin('');
    setPinLocked(false);
    setDailyLimit(0);
    setDepositLimit(0);
    setSessionReminder(false);
    setOddsFormat('decimal');
    setLanguage('en');
    showToast('Local data cleared');
  };

  const handleToggleLanguage = (next: Language) => {
    setLanguage(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, next);
    } catch {
      // Ignore
    }
  };

  const handleSavePreferences = async (prefs: {
    displayName: string;
    defaultStake: number;
    liveUpdates: boolean;
    oddsFormat: OddsFormat;
    matchAlerts: boolean;
    autoSettle: boolean;
    dailyLimit: number;
    depositLimit: number;
    sessionReminder: boolean;
    language: Language;
  }) => {
    setLanguage(prefs.language);
    setOddsFormat(prefs.oddsFormat);
    setMatchAlerts(prefs.matchAlerts);
    setAutoSettle(prefs.autoSettle);
    setDailyLimit(prefs.dailyLimit);
    setDepositLimit(prefs.depositLimit);
    setSessionReminder(prefs.sessionReminder);

    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, prefs.language);
      window.localStorage.setItem(STORAGE_KEYS.oddsFormat, prefs.oddsFormat);
      window.localStorage.setItem(STORAGE_KEYS.matchAlerts, String(prefs.matchAlerts));
      window.localStorage.setItem(STORAGE_KEYS.autoSettle, String(prefs.autoSettle));
      window.localStorage.setItem(STORAGE_KEYS.dailyLimit, String(prefs.dailyLimit));
      window.localStorage.setItem(STORAGE_KEYS.depositLimit, String(prefs.depositLimit));
      window.localStorage.setItem(STORAGE_KEYS.sessionReminder, String(prefs.sessionReminder));
    } catch {
      // Ignore
    }

    if (
      prefs.matchAlerts &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'default'
    ) {
      try {
        await window.Notification.requestPermission();
      } catch {
        // Ignore
      }
    }

    if (user) {
      await updateUserPreferences(user.uid, {
        displayName: prefs.displayName,
        defaultStake: prefs.defaultStake,
        liveUpdates: prefs.liveUpdates,
      });
    } else {
      setGuestName(prefs.displayName);
      setGuestDefaultStake(prefs.defaultStake);
      setGuestLiveUpdates(prefs.liveUpdates);
    }

    showToast(TRANSLATIONS[prefs.language].saved);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleStartBetting = (targetMatchId: string) => {
    setActiveTab('home');
    if (targetMatchId === 'all-matches') {
      setSelectedSport('all');
      setStatusFilter('all');
      setShowAllMatches(true);
      window.setTimeout(() => {
        matchesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    const target = matches.find((m) => m.id === targetMatchId);
    if (target) {
      setDetailMatchId(target.id);
    }
  };

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return matches.filter((m) => {
      if (selectedSport !== 'all' && m.sport !== selectedSport) return false;
      if (statusFilter === 'live' && !m.isLive) return false;
      if (statusFilter === 'upcoming' && m.isLive) return false;
      if (statusFilter === 'favorites' && !favorites.includes(m.id)) return false;
      if (q) {
        const hay = `${m.title} ${m.teamA.name} ${m.teamB.name} ${m.tournament} ${m.venue}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, selectedSport, statusFilter, searchQuery, favorites]);

  const isFiltering =
    selectedSport !== 'all' || statusFilter !== 'all' || searchQuery.trim().length > 0;
  const visibleMatches =
    showAllMatches || isFiltering ? filteredMatches : filteredMatches.slice(0, 1);

  const navLabels: Record<NavTab, string> = {
    home: t.home,
    bets: t.myBets,
    history: t.history,
    settings: t.settings,
  };

  // Security Gates
  if (!ageVerified) {
    return (
      <AgeGateModal
        open
        onConfirm={() => {
          setAgeVerified(true);
          try {
            window.localStorage.setItem(STORAGE_KEYS.ageOk, 'true');
          } catch {
            // Ignore
          }
        }}
      />
    );
  }

  if (pinLocked && appPin) {
    return <PinLockScreen expectedPin={appPin} onUnlock={() => setPinLocked(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#dde5f2] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#edf2f9] relative shadow-[0_0_40px_rgba(10,24,51,0.12)] flex flex-col">
        <OfflineIndicator />

        <Header
          walletBalance={activeBalance}
          user={user}
          unreadAlerts={unreadAlerts}
          t={t}
          onSelectTab={setActiveTab}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenWallet={(tab) => setWalletModal({ open: true, tab })}
          onOpenNotifications={() => setNotifOpen(true)}
          onSignOut={() => void handleSignOut()}
        />

        <main className={`flex-1 ${betSelections.length > 0 ? 'pb-[118px]' : 'pb-[70px]'}`}>
          {activeTab === 'home' && (
            <>
              <HeroCarousel lang={language} t={t} onStartBetting={handleStartBetting} />

              <div className="px-2.5 space-y-2.5 mt-2">
                <FeatureStrip
                  t={t}
                  onSelectFeature={(key) => {
                    if (key === 'support') {
                      setSupportOpen(true);
                    } else {
                      setInfoKey(key);
                    }
                  }}
                />

                {/* Live Matches */}
                <section
                  ref={matchesSectionRef}
                  aria-label={t.liveMatches}
                  className="bg-[#f4f7fc] rounded-xl cb-card-shadow p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="cb-live-ring shrink-0" aria-hidden="true" />
                      <h2 className="font-display text-[15.5px] font-extrabold text-[#0a1833] tracking-tight truncate">
                        {t.liveMatches}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAllMatches((prev) => !prev)}
                      className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#0b57f5] hover:text-[#0847cc] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {showAllMatches ? t.showLess : t.viewAll}
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </button>
                  </div>

                  {/* Compact Search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchPlaceholder}
                      className="w-full h-8 pl-8 pr-7 rounded-lg bg-white border border-[#dce6f5] text-[11.5px] font-medium text-[#0a1833] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0a1833] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Status + Favorites Filter Chips */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['all', 'live', 'upcoming', 'favorites'] as const).map((st) => {
                      const active = statusFilter === st;
                      const label =
                        st === 'all'
                          ? t.all
                          : st === 'live'
                          ? t.live
                          : st === 'upcoming'
                          ? t.upcoming
                          : 'Saved';
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`h-6 px-2.5 rounded-md text-[10.5px] font-bold transition cursor-pointer inline-flex items-center gap-1 ${
                            active
                              ? 'bg-[#0b57f5] text-white'
                              : 'bg-white border border-[#dce6f5] text-slate-600 hover:border-[#0b57f5]'
                          }`}
                        >
                          {st === 'favorites' && (
                            <Star
                              className={`w-2.5 h-2.5 ${
                                active ? 'fill-white text-white' : 'fill-amber-400 text-amber-400'
                              }`}
                            />
                          )}
                          {label}
                        </button>
                      );
                    })}
                    {selectedSport !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setSelectedSport('all')}
                        className="h-6 px-2 rounded-md bg-[#e7eefb] text-[#0b57f5] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer capitalize"
                      >
                        {selectedSport}
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>

                  {visibleMatches.length === 0 ? (
                    <div className="bg-white rounded-xl border border-[#e6edf8] p-5 text-center text-xs text-slate-500">
                      {t.noMatchesFound}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {visibleMatches.map((match) => (
                        <LiveMatchCard
                          key={match.id}
                          match={match}
                          selectedKeys={selectedKeys}
                          oddsFormat={oddsFormat}
                          liveLabel={t.live}
                          scorecardLabel={t.scorecard}
                          isFavorite={favorites.includes(match.id)}
                          hasReminder={reminders.includes(match.id)}
                          onToggleFavorite={handleToggleFavorite}
                          onToggleReminder={handleToggleReminder}
                          onSelectOdds={handleToggleOdds}
                          onOpenDetail={(m) => setDetailMatchId(m.id)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                <PopularSports
                  selectedSport={selectedSport}
                  lang={language}
                  heading={t.popularSports}
                  viewAllLabel={t.viewAll}
                  onSelectSport={(sport) => {
                    setSelectedSport(sport);
                    setShowAllMatches(true);
                  }}
                  onViewAll={() => {
                    setSelectedSport('all');
                    setStatusFilter('all');
                    setSearchQuery('');
                    setShowAllMatches(true);
                  }}
                />
              </div>
            </>
          )}

          {activeTab === 'bets' && (
            <div className="px-2.5 pt-3">
              <MyBetsView
                bets={activeBets}
                matches={matches}
                busyBetId={busyBetId}
                oddsFormat={oddsFormat}
                t={t}
                onCashOut={(bet, amt) => void handleCashOut(bet, amt)}
                onSimulateOutcome={(bet, outcome) => void handleSimulateOutcome(bet, outcome)}
                onBrowseMatches={() => setActiveTab('home')}
              />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="px-2.5 pt-3">
              <HistoryView
                bets={activeBets}
                transactions={activeTransactions}
                oddsFormat={oddsFormat}
                t={t}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="px-2.5 pt-3">
              <SettingsView
                user={user}
                displayName={activeDisplayName}
                defaultStake={activeDefaultStake}
                liveUpdates={activeLiveUpdates}
                oddsFormat={oddsFormat}
                matchAlerts={matchAlerts}
                autoSettle={autoSettle}
                dailyLimit={dailyLimit}
                depositLimit={depositLimit}
                sessionReminder={sessionReminder}
                language={language}
                kycVerified={kycVerified}
                appPin={appPin}
                t={t}
                onSavePreferences={handleSavePreferences}
                onSetAppPin={handleSetAppPin}
                onOpenAuth={() => setAuthModalOpen(true)}
                onSignOut={() => void handleSignOut()}
                onOpenKyc={() => setWalletModal({ open: true, tab: 'kyc' })}
                onOpenSupport={() => setSupportOpen(true)}
                onOpenAdmin={() => setAdminOpen(true)}
                onClearLocalData={handleClearLocalData}
                onOpenInfo={(key) => setInfoKey(key)}
              />
            </div>
          )}
        </main>

        {/* Floating Sticky Multi-Bet Slip Bar */}
        {betSelections.length > 0 && !slipOpen && (
          <div className="fixed bottom-[62px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-3 z-30 pointer-events-none">
            <button
              type="button"
              onClick={() => setSlipOpen(true)}
              className="pointer-events-auto w-full h-11 rounded-xl bg-[#0b57f5] hover:bg-[#0847cc] text-white shadow-[0_8px_22px_rgba(11,87,245,0.4)] px-3.5 flex items-center justify-between gap-2 cursor-pointer transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-full bg-white/20 text-white text-xs font-extrabold flex items-center justify-center tabular-nums shrink-0">
                  {betSelections.length}
                </span>
                <div className="text-left min-w-0">
                  <p className="text-xs font-extrabold leading-tight truncate">
                    {betSelections.length === 1
                      ? betSelections[0].selection
                      : `${betSelections.length} ${t.picks} · ${t.combo}`}
                  </p>
                  <p className="text-[10px] text-blue-100 leading-tight tabular-nums">
                    {t.combinedOdds}: {formatOdds(combinedOdds, oddsFormat)}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold shrink-0">
                <Receipt className="w-3.5 h-3.5" />
                {t.betSlip}
              </span>
            </button>
          </div>
        )}

        <BottomNav
          activeTab={activeTab}
          openBetsCount={openBetsCount}
          labels={navLabels}
          onSelectTab={setActiveTab}
        />

        {/* Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-[60px] left-1/2 -translate-x-1/2 z-[60] bg-[#0a1833] text-white text-[11px] font-bold px-3.5 py-2 rounded-full shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}

        {/* Modals & Sheets */}
        <MatchDetailModal
          match={detailMatch}
          selectedKeys={selectedKeys}
          oddsFormat={oddsFormat}
          t={t}
          onClose={() => setDetailMatchId(null)}
          onToggleOdds={handleToggleOdds}
        />

        <BetSlip
          selections={betSelections}
          walletBalance={activeBalance}
          defaultStake={activeDefaultStake}
          oddsFormat={oddsFormat}
          dailyLimit={dailyLimit}
          todayStaked={todayStaked}
          isSubmitting={isPlacingBet}
          isSignedIn={Boolean(user)}
          open={slipOpen}
          t={t}
          onClose={() => setSlipOpen(false)}
          onRemoveSelection={handleRemoveSelection}
          onClearAll={handleClearSelections}
          onPlaceBets={handlePlaceBets}
          onOpenAuth={() => {
            setSlipOpen(false);
            setAuthModalOpen(true);
          }}
        />

        <WalletModal
          key={`${walletModal.open}-${walletModal.tab}`}
          open={walletModal.open}
          initialTab={walletModal.tab}
          walletBalance={activeBalance}
          kycVerified={kycVerified}
          referralCode={referralCode}
          referralCount={referralCount}
          usedPromos={usedPromos}
          depositLimit={depositLimit}
          todayDeposited={todayDeposited}
          t={t}
          onClose={() => setWalletModal((prev) => ({ ...prev, open: false }))}
          onDeposit={handleDeposit}
          onWithdraw={handleWithdraw}
          onCompleteKyc={handleCompleteKyc}
          onCopyReferral={handleCopyReferral}
        />

        <NotificationSheet
          open={notifOpen}
          notifications={notifications}
          t={t}
          onClose={() => setNotifOpen(false)}
          onMarkAllRead={handleMarkAllRead}
        />

        <SupportModal
          open={supportOpen}
          tickets={supportTickets}
          onClose={() => setSupportOpen(false)}
          onSubmitTicket={handleSubmitTicket}
        />

        <AdminConsoleModal
          open={adminOpen}
          matches={matches}
          withdrawals={withdrawQueue}
          kycVerified={kycVerified}
          onClose={() => setAdminOpen(false)}
          onToggleMatchLive={handleToggleMatchLive}
          onAdjustOdds={handleAdjustOdds}
          onAddMatch={handleAddMatch}
          onReviewWithdrawal={handleReviewWithdrawal}
          onToggleKyc={() => {
            setKycVerified((prev) => {
              const next = !prev;
              try {
                window.localStorage.setItem(STORAGE_KEYS.kycVerified, String(next));
              } catch {
                // Ignore
              }
              return next;
            });
          }}
        />

        <MenuDrawer
          open={menuOpen}
          activeTab={activeTab}
          user={user}
          language={language}
          t={t}
          onClose={() => setMenuOpen(false)}
          onSelectTab={setActiveTab}
          onToggleLanguage={handleToggleLanguage}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <AuthModal
          open={authModalOpen}
          user={user}
          walletBalance={activeBalance}
          loading={authLoading}
          error={authError}
          onClose={() => setAuthModalOpen(false)}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
        />

        <InfoModal featureKey={infoKey} onClose={() => setInfoKey(null)} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CricketBetApp />
    </ErrorBoundary>
  );
}
