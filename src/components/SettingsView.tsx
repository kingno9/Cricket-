import { useEffect, useState } from 'react';
import {
  Bell,
  ChevronRight,
  Clock,
  Compass,
  Download,
  FileText,
  Gift,
  Globe,
  HelpCircle,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  Moon,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Trophy,
  Upload,
  User,
  Volume2,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { PWAInstallCard } from './PWAControls';
import type { Language, Translations } from '../lib/i18n';

export type OddsFormat = 'decimal' | 'fractional';

interface SettingsViewProps {
  user: FirebaseUser | null;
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
  darkMode: boolean;
  kycVerified: boolean;
  appPin: string;
  t: Translations;
  onSavePreferences: (prefs: {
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
  }) => Promise<void>;
  onToggleDarkMode: (enabled: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: (enabled: boolean) => void;
  hapticsEnabled: boolean;
  onToggleHaptics: (enabled: boolean) => void;
  onSetAppPin: (pin: string) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenKyc: () => void;
  onOpenRewards: () => void;
  onOpenTour: () => void;
  onOpenSupport: () => void;
  onOpenLeaderboard: () => void;
  onOpenAdmin: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onClearLocalData: () => void;
  onDeleteAccount: () => Promise<void>;
  onOpenInfo: (key: 'help' | 'terms' | 'privacy' | 'support') => void;
}

const DAILY_LIMIT_OPTIONS = [
  { label: 'No Limit', value: 0 },
  { label: '₹1,000', value: 1000 },
  { label: '₹2,500', value: 2500 },
  { label: '₹5,000', value: 5000 },
];

export function SettingsView({
  user,
  displayName,
  defaultStake,
  liveUpdates,
  oddsFormat,
  matchAlerts,
  autoSettle,
  dailyLimit,
  depositLimit,
  sessionReminder,
  language,
  darkMode,
  kycVerified,
  appPin,
  t,
  onSavePreferences,
  onToggleDarkMode,
  soundEnabled,
  onToggleSound,
  hapticsEnabled,
  onToggleHaptics,
  onSetAppPin,
  onOpenAuth,
  onSignOut,
  onOpenKyc,
  onOpenRewards,
  onOpenTour,
  onOpenSupport,
  onOpenLeaderboard,
  onOpenAdmin,
  onExportBackup,
  onImportBackup,
  onClearLocalData,
  onDeleteAccount,
  onOpenInfo,
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(displayName);
  const [stakeInput, setStakeInput] = useState(defaultStake);
  const [liveToggle, setLiveToggle] = useState(liveUpdates);
  const [formatInput, setFormatInput] = useState<OddsFormat>(oddsFormat);
  const [alertsToggle, setAlertsToggle] = useState(matchAlerts);
  const [autoSettleToggle, setAutoSettleToggle] = useState(autoSettle);
  const [limitInput, setLimitInput] = useState(dailyLimit);
  const [depositLimitInput, setDepositLimitInput] = useState(depositLimit);
  const [sessionToggle, setSessionToggle] = useState(sessionReminder);
  const [langInput, setLangInput] = useState<Language>(language);
  const [pinDraft, setPinDraft] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNameInput(displayName);
    setStakeInput(defaultStake);
    setLiveToggle(liveUpdates);
    setFormatInput(oddsFormat);
    setAlertsToggle(matchAlerts);
    setAutoSettleToggle(autoSettle);
    setLimitInput(dailyLimit);
    setDepositLimitInput(depositLimit);
    setSessionToggle(sessionReminder);
    setLangInput(language);
  }, [
    displayName,
    defaultStake,
    liveUpdates,
    oddsFormat,
    matchAlerts,
    autoSettle,
    dailyLimit,
    depositLimit,
    sessionReminder,
    language,
  ]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSavePreferences({
        displayName: nameInput.trim() || 'Cricket Fan',
        defaultStake: stakeInput,
        liveUpdates: liveToggle,
        oddsFormat: formatInput,
        matchAlerts: alertsToggle,
        autoSettle: autoSettleToggle,
        dailyLimit: limitInput,
        depositLimit: depositLimitInput,
        sessionReminder: sessionToggle,
        language: langInput,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-display text-lg font-extrabold text-[#0a1833]">{t.settings}</h2>
        <p className="text-[11px] text-slate-500">
          {t.darkMode}, {t.language}, {t.responsibleLimits}
        </p>
      </div>

      {/* PWA Install Card */}
      <PWAInstallCard label={t.installApp} />

      {/* Account */}
      <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#eff4ff] border border-[#dce6f7] flex items-center justify-center overflow-hidden shrink-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Player'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-[#0b57f5]" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-extrabold text-[#0a1833] truncate">
                {user ? displayName : 'Guest Account'}
              </p>
              <p className="text-[10.5px] text-slate-500 truncate">
                {user ? user.email : 'Sign in to sync your account'}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#f02835] bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#0b57f5] hover:bg-[#0847cc] px-3 py-1.5 rounded-full cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {t.signIn}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenKyc}
          className="w-full pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs cursor-pointer"
        >
          <span className="flex items-center gap-2 font-semibold text-[#0a1833]">
            <ShieldCheck className="w-4 h-4 text-[#0b57f5]" />
            {t.kycStatus}
          </span>
          <span
            className={`text-[11px] font-bold ${
              kycVerified ? 'text-emerald-700' : 'text-[#0b57f5]'
            }`}
          >
            {kycVerified ? t.verified : `${t.verifyNow} ›`}
          </span>
        </button>
      </section>

      {/* Preferences */}
      <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3.5 space-y-3.5">
        <h3 className="font-display text-sm font-extrabold text-[#0a1833]">{t.preferences}</h3>

        {/* Dark Mode Toggle */}
        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div className="flex items-center gap-2 min-w-0">
            <Moon className="w-4 h-4 text-[#0b57f5] shrink-0" />
            <div>
              <span className="text-xs font-bold text-[#0a1833] block">{t.darkMode}</span>
              <span className="text-[10.5px] text-slate-500">
                Night cricket theme for low light
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={darkMode}
            onChange={(e) => onToggleDarkMode(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>

        {/* Language Toggle */}
        <div>
          <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5 mb-1">
            <Globe className="w-3.5 h-3.5 text-[#0b57f5]" />
            {t.language}
          </span>
          <div className="grid grid-cols-2 gap-1.5 bg-[#edf2f9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLangInput('en')}
              className={`h-8 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                langInput === 'en' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLangInput('hi')}
              className={`h-8 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                langInput === 'hi' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              हिंदी (Hindi)
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="pref-display-name" className="text-[11px] font-bold text-slate-700 block mb-1">
            {t.displayName}
          </label>
          <input
            id="pref-display-name"
            type="text"
            maxLength={100}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="w-full h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-medium text-[#0a1833] focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
          />
        </div>

        <div>
          <span className="text-[11px] font-bold text-slate-700 block mb-1">{t.oddsFormat}</span>
          <div className="grid grid-cols-2 gap-1.5 bg-[#edf2f9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setFormatInput('decimal')}
              className={`h-8 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                formatInput === 'decimal' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              Decimal (1.72)
            </button>
            <button
              type="button"
              onClick={() => setFormatInput('fractional')}
              className={`h-8 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                formatInput === 'fractional' ? 'bg-white text-[#0b57f5] shadow-sm' : 'text-slate-600'
              }`}
            >
              Fractional (3/4)
            </button>
          </div>
        </div>

        <div>
          <span className="text-[11px] font-bold text-slate-700 block mb-1">{t.defaultStake}</span>
          <div className="grid grid-cols-4 gap-1.5">
            {[50, 100, 250, 500].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setStakeInput(val)}
                className={`h-8 rounded-lg text-[11px] font-bold tabular-nums transition cursor-pointer ${
                  stakeInput === val
                    ? 'bg-[#0b57f5] text-white'
                    : 'bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0a1833]'
                }`}
              >
                ₹{val}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div>
            <span className="text-xs font-bold text-[#0a1833] block">{t.liveScoreUpdates}</span>
            <span className="text-[10.5px] text-slate-500">
              Auto-update runs, wickets & commentary
            </span>
          </div>
          <input
            type="checkbox"
            checked={liveToggle}
            onChange={(e) => setLiveToggle(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div>
            <span className="text-xs font-bold text-[#0a1833] block">{t.autoSettle}</span>
            <span className="text-[10.5px] text-slate-500">
              Settle open bets when live matches finish
            </span>
          </div>
          <input
            type="checkbox"
            checked={autoSettleToggle}
            onChange={(e) => setAutoSettleToggle(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div className="flex items-center gap-2 min-w-0">
            <Bell className="w-4 h-4 text-[#0b57f5] shrink-0" />
            <div>
              <span className="text-xs font-bold text-[#0a1833] block">{t.matchAlerts}</span>
              <span className="text-[10.5px] text-slate-500">
                Wicket, reminder & settlement alerts
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={alertsToggle}
            onChange={(e) => setAlertsToggle(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 text-[#0b57f5] shrink-0" />
            <div>
              <span className="text-xs font-bold text-[#0a1833] block">{t.sessionReminder}</span>
              <span className="text-[10.5px] text-slate-500">
                Remind me to take a break every 20 mins
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={sessionToggle}
            onChange={(e) => setSessionToggle(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div className="flex items-center gap-2 min-w-0">
            <Volume2 className="w-4 h-4 text-[#0b57f5] shrink-0" />
            <div>
              <span className="text-xs font-bold text-[#0a1833] block">{t.soundEffects}</span>
              <span className="text-[10.5px] text-slate-500">
                Subtle chimes for wickets, sixes & wins
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => onToggleSound(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-2.5 cursor-pointer">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 text-[#0b57f5] shrink-0" />
            <div>
              <span className="text-xs font-bold text-[#0a1833] block">{t.hapticFeedback}</span>
              <span className="text-[10.5px] text-slate-500">
                Gentle vibration when placing bets
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={hapticsEnabled}
            onChange={(e) => onToggleHaptics(e.target.checked)}
            className="w-4 h-4 accent-[#0b57f5] rounded cursor-pointer"
          />
        </label>
      </section>

      {/* Responsible Limits */}
      <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3.5 space-y-3">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#0b57f5]" />
          <h3 className="font-display text-sm font-extrabold text-[#0a1833]">
            {t.responsibleLimits}
          </h3>
        </div>

        <div>
          <span className="text-[10.5px] font-bold text-slate-600 block mb-1">
            {t.dailyStakeLimit}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {DAILY_LIMIT_OPTIONS.map((opt) => (
              <button
                key={`s-${opt.value}`}
                type="button"
                onClick={() => setLimitInput(opt.value)}
                className={`h-8 rounded-lg text-[10.5px] font-bold tabular-nums transition cursor-pointer ${
                  limitInput === opt.value
                    ? 'bg-[#0b57f5] text-white'
                    : 'bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0a1833]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-[10.5px] font-bold text-slate-600 block mb-1">
            {t.dailyDepositLimit}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {DAILY_LIMIT_OPTIONS.map((opt) => (
              <button
                key={`d-${opt.value}`}
                type="button"
                onClick={() => setDepositLimitInput(opt.value)}
                className={`h-8 rounded-lg text-[10.5px] font-bold tabular-nums transition cursor-pointer ${
                  depositLimitInput === opt.value
                    ? 'bg-[#0b57f5] text-white'
                    : 'bg-[#e7eefb] hover:bg-[#d2e0fb] text-[#0a1833]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="w-full h-9 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          {saving ? '...' : savedNotice ? t.saved : t.savePreferences}
        </button>
      </section>

      {/* App Lock 4-Digit PIN */}
      <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#0b57f5]" />
            <h3 className="font-display text-sm font-extrabold text-[#0a1833]">
              {t.appLockPin}
            </h3>
          </div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              appPin ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {appPin ? 'Enabled' : 'Off'}
          </span>
        </div>

        {appPin ? (
          <button
            type="button"
            onClick={() => onSetAppPin('')}
            className="w-full h-9 rounded-full bg-red-50 hover:bg-red-100 text-[#f02835] text-xs font-bold cursor-pointer"
          >
            Disable PIN Lock
          </button>
        ) : (
          <div className="flex gap-1.5">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Set 4-digit PIN"
              className="flex-1 h-9 px-3 rounded-xl border border-[#cfdbe9] text-xs font-bold tracking-widest"
            />
            <button
              type="button"
              disabled={pinDraft.length !== 4}
              onClick={() => {
                onSetAppPin(pinDraft);
                setPinDraft('');
              }}
              className="h-9 px-4 rounded-xl bg-[#0b57f5] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              Enable
            </button>
          </div>
        )}
      </section>

      {/* Leaderboard, Support, Ops Console & Legal */}
      <section className="bg-white rounded-xl cb-card-shadow border border-[#e6edf8] divide-y divide-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={onOpenRewards}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Gift className="w-4 h-4 text-[#0b57f5]" />
            <span className="text-xs font-semibold text-[#0a1833]">{t.rewards}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-semibold text-[#0a1833]">{t.leaderboard}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenTour}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-[#0b57f5]" />
            <span className="text-xs font-semibold text-[#0a1833]">{t.appTour}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenSupport}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#0b57f5]" />
            <span className="text-xs font-semibold text-[#0a1833]">{t.supportDesk}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-[#0a1833]" />
            <span className="text-xs font-semibold text-[#0a1833]">{t.opsConsole}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        {(
          [
            { key: 'help', label: t.helpFaq, Icon: HelpCircle },
            { key: 'terms', label: t.termsRules, Icon: FileText },
            { key: 'privacy', label: t.privacyPolicy, Icon: Shield },
          ] as const
        ).map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onOpenInfo(key)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Icon className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-[#0a1833]">{label}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        ))}

        {/* Backup / Restore & Clear Local Data & Delete Account */}
        <div className="p-3 bg-slate-50/70 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="h-9 rounded-xl border border-[#dce6f5] bg-white text-[#0b57f5] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer hover:bg-[#eff4ff]"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <label className="h-9 rounded-xl border border-[#dce6f5] bg-white text-[#0a1833] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer hover:bg-slate-50">
              <Upload className="w-3.5 h-3.5" />
              Import JSON
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      onImportBackup(reader.result);
                    }
                  };
                  reader.readAsText(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="w-full h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.clearLocalData}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearLocalData();
                  setConfirmClear(false);
                }}
                className="flex-1 h-9 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {user &&
            (!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full h-9 rounded-xl border border-red-200 bg-white text-[#f02835] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.deleteAccount}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={async () => {
                    setDeleting(true);
                    try {
                      await onDeleteAccount();
                    } finally {
                      setDeleting(false);
                      setConfirmDelete(false);
                    }
                  }}
                  className="flex-1 h-9 rounded-xl bg-[#f02835] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete Permanently'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
