import type { BetSlipSelection, CommentaryItem } from '../types';

export const STORAGE_KEYS = {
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
  darkMode: 'cb_dark_mode',
  autoCashOut: 'cb_auto_cashout',
  soundEnabled: 'cb_sound_enabled',
  hapticsEnabled: 'cb_haptics_enabled',
  streak: 'cb_daily_streak',
  tourSeen: 'cb_tour_seen',
} as const;

export const LIVE_COMMENTARY_POOL: Array<{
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

export function readLocalBoolean(key: string, fallback: boolean): boolean {
  try {
    const val = window.localStorage.getItem(key);
    if (val === null) return fallback;
    return val === 'true';
  } catch {
    return fallback;
  }
}

export function readLocalNumber(key: string, fallback: number): number {
  try {
    const val = window.localStorage.getItem(key);
    if (val === null) return fallback;
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : fallback;
  } catch {
    return fallback;
  }
}

export function readLocalString(key: string, fallback: string): string {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function readLocalJSON<T>(key: string, fallback: T): T {
  try {
    const val = window.localStorage.getItem(key);
    if (!val) return fallback;
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function formatNowShort(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function makeSelectionKey(sel: Pick<BetSlipSelection, 'matchId' | 'selectionId'>): string {
  return `${sel.matchId}:${sel.selectionId}`;
}

export function getOrCreateRefCode(): string {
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
