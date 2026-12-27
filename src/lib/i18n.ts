export type Language = 'en' | 'hi';

export interface Translations {
  home: string;
  myBets: string;
  history: string;
  settings: string;
  liveMatches: string;
  popularSports: string;
  viewAll: string;
  showLess: string;
  startBetting: string;
  viewMatches: string;
  live: string;
  upcoming: string;
  all: string;
  savedFilter: string;
  searchPlaceholder: string;
  noMatchesFound: string;
  betSlip: string;
  single: string;
  combo: string;
  combinedOdds: string;
  stake: string;
  totalStake: string;
  potentialReturn: string;
  placeBet: string;
  placeComboBet: string;
  picks: string;
  openBets: string;
  activeStake: string;
  noOpenBets: string;
  exploreMatches: string;
  settledBets: string;
  transactions: string;
  pnlStats: string;
  ledger: string;
  noSettledBets: string;
  noTransactions: string;
  deposit: string;
  withdraw: string;
  refer: string;
  walletBalance: string;
  signIn: string;
  signOut: string;
  account: string;
  preferences: string;
  displayName: string;
  language: string;
  darkMode: string;
  oddsFormat: string;
  defaultStake: string;
  liveScoreUpdates: string;
  matchAlerts: string;
  autoSettle: string;
  sessionReminder: string;
  dailyStakeLimit: string;
  dailyDepositLimit: string;
  responsibleLimits: string;
  savePreferences: string;
  saved: string;
  kycStatus: string;
  verifyNow: string;
  verified: string;
  notifications: string;
  markAllRead: string;
  noNotifications: string;
  scorecard: string;
  markets: string;
  commentary: string;
  squads: string;
  pointsTable: string;
  liveOdds: string;
  liveOddsSub: string;
  secureFair: string;
  secureFairSub: string;
  instantPayout: string;
  instantPayoutSub: string;
  support247: string;
  support247Sub: string;
  heroTitle1: string;
  heroAccent1: string;
  heroSub1: string;
  won: string;
  lost: string;
  cashedOut: string;
  open: string;
  helpFaq: string;
  contactSupport: string;
  supportDesk: string;
  opsConsole: string;
  termsRules: string;
  privacyPolicy: string;
  leaderboard: string;
  exportCsv: string;
  shareReceipt: string;
  partialCashOut: string;
  autoCashOut: string;
  fallOfWickets: string;
  topScorers: string;
  installApp: string;
  appLockPin: string;
  deleteAccount: string;
  clearLocalData: string;
  betBuilder: string;
  rewards: string;
  soundEffects: string;
  hapticFeedback: string;
  appTour: string;
  backupRestore: string;
  pullToRefresh: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    home: 'Home',
    myBets: 'My Bets',
    history: 'History',
    settings: 'Settings',
    liveMatches: 'Live Matches',
    popularSports: 'Popular Sports',
    viewAll: 'View All',
    showLess: 'Show Less',
    startBetting: 'Start Betting',
    viewMatches: 'View Matches',
    live: 'Live',
    upcoming: 'Upcoming',
    all: 'All',
    savedFilter: 'Saved',
    searchPlaceholder: 'Search team or league...',
    noMatchesFound: 'No matches found for this filter.',
    betSlip: 'Bet Slip',
    single: 'Single',
    combo: 'Combo',
    combinedOdds: 'Combined Odds',
    stake: 'Stake (INR)',
    totalStake: 'Total Stake',
    potentialReturn: 'Potential Return',
    placeBet: 'Place Bet',
    placeComboBet: 'Place Combo Bet',
    picks: 'Picks',
    openBets: 'Open',
    activeStake: 'Active Stake',
    noOpenBets: 'No open bets',
    exploreMatches: 'Explore Matches',
    settledBets: 'Settled Bets',
    transactions: 'Transactions',
    pnlStats: 'P&L Stats',
    ledger: 'Ledger',
    noSettledBets: 'No settled bets yet',
    noTransactions: 'No transactions yet',
    deposit: 'Deposit',
    withdraw: 'Withdraw',
    refer: 'Refer',
    walletBalance: 'Wallet Balance',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    account: 'Account',
    preferences: 'Betting Preferences',
    displayName: 'Display Name',
    language: 'Language',
    darkMode: 'Dark Mode',
    oddsFormat: 'Odds Format',
    defaultStake: 'Default Quick Stake',
    liveScoreUpdates: 'Live Score Updates',
    matchAlerts: 'Match Alerts',
    autoSettle: 'Auto-Settle Matches',
    sessionReminder: 'Session Reminder',
    dailyStakeLimit: 'Daily Stake Limit',
    dailyDepositLimit: 'Daily Deposit Limit',
    responsibleLimits: 'Responsible Play Limits',
    savePreferences: 'Save Preferences',
    saved: 'Settings Saved',
    kycStatus: 'KYC Verification',
    verifyNow: 'Verify Now',
    verified: 'Verified',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No new alerts',
    scorecard: 'Scorecard',
    markets: 'Markets',
    commentary: 'Commentary',
    squads: 'Squads',
    pointsTable: 'Table',
    liveOdds: 'Live Odds',
    liveOddsSub: 'Real-Time',
    secureFair: 'Secure & Fair',
    secureFairSub: 'Play Confidently',
    instantPayout: 'Instant Payout',
    instantPayoutSub: 'Fast Withdrawal',
    support247: '24/7 Support',
    support247Sub: "We're Here",
    heroTitle1: 'Play • Bet •',
    heroAccent1: 'Win',
    heroSub1: 'Your Cricket Betting\nDestination',
    won: 'Won',
    lost: 'Lost',
    cashedOut: 'Cashed Out',
    open: 'Open',
    helpFaq: 'Help Center & FAQ',
    contactSupport: 'Contact Support',
    supportDesk: 'Support Ticket Desk',
    opsConsole: 'Operations Console',
    termsRules: 'Terms & Rules',
    privacyPolicy: 'Privacy Policy',
    leaderboard: 'Leaderboard',
    exportCsv: 'Export CSV',
    shareReceipt: 'Share',
    partialCashOut: '50% Partial',
    autoCashOut: 'Auto CO',
    fallOfWickets: 'Fall of Wickets',
    topScorers: 'Top Scorers',
    installApp: 'Install App',
    appLockPin: 'App Lock PIN',
    deleteAccount: 'Delete Account',
    clearLocalData: 'Clear Local Data & Preferences',
    betBuilder: 'Bet Builder',
    rewards: 'Daily Rewards & Badges',
    soundEffects: 'Sound Effects',
    hapticFeedback: 'Haptic Feedback',
    appTour: 'App Tour Guide',
    backupRestore: 'Backup / Restore Data',
    pullToRefresh: 'Pull to refresh live scores',
  },
  hi: {
    home: 'होम',
    myBets: 'मेरी बेट्स',
    history: 'इतिहास',
    settings: 'सेटिंग्स',
    liveMatches: 'लाइव मैच',
    popularSports: 'पॉपुलर स्पोर्ट्स',
    viewAll: 'सभी देखें',
    showLess: 'कम देखें',
    startBetting: 'बेटिंग शुरू करें',
    viewMatches: 'मैच देखें',
    live: 'लाइव',
    upcoming: 'आने वाले',
    all: 'सभी',
    savedFilter: 'पसंदीदा',
    searchPlaceholder: 'टीम या लीग खोजें...',
    noMatchesFound: 'इस फ़िल्टर के लिए कोई मैच नहीं मिला।',
    betSlip: 'बेट स्लिप',
    single: 'सिंगल',
    combo: 'कॉम्बो',
    combinedOdds: 'कुल ऑड्स',
    stake: 'राशि (INR)',
    totalStake: 'कुल राशि',
    potentialReturn: 'संभावित वापसी',
    placeBet: 'बेट लगाएं',
    placeComboBet: 'कॉम्बो बेट लगाएं',
    picks: 'चयन',
    openBets: 'चालू',
    activeStake: 'लगी राशि',
    noOpenBets: 'कोई चालू बेट नहीं',
    exploreMatches: 'मैच देखें',
    settledBets: 'पूर्ण बेट्स',
    transactions: 'लेन-देन',
    pnlStats: 'लाभ/हानि',
    ledger: 'लेजर',
    noSettledBets: 'अभी कोई पूर्ण बेट नहीं',
    noTransactions: 'अभी कोई लेन-देन नहीं',
    deposit: 'जमा करें',
    withdraw: 'निकासी',
    refer: 'रेफर',
    walletBalance: 'वॉलेट बैलेंस',
    signIn: 'साइन इन',
    signOut: 'साइन आउट',
    account: 'खाता',
    preferences: 'बेटिंग पसंद',
    displayName: 'आपका नाम',
    language: 'भाषा (Language)',
    darkMode: 'डार्क मोड',
    oddsFormat: 'ऑड्स फॉर्मेट',
    defaultStake: 'डिफ़ॉल्ट राशि',
    liveScoreUpdates: 'लाइव स्कोर अपडेट',
    matchAlerts: 'मैच अलर्ट',
    autoSettle: 'ऑटो-सेटल मैच',
    sessionReminder: 'ब्रेक रिमाइंडर',
    dailyStakeLimit: 'दैनिक बेट सीमा',
    dailyDepositLimit: 'दैनिक जमा सीमा',
    responsibleLimits: 'सुरक्षित गेमिंग सीमा',
    savePreferences: 'सेटिंग सेव करें',
    saved: 'सेटिंग सेव हुई',
    kycStatus: 'KYC सत्यापन',
    verifyNow: 'सत्यापित करें',
    verified: 'सत्यापित',
    notifications: 'सूचनाएं',
    markAllRead: 'सभी पढ़ें',
    noNotifications: 'कोई नई सूचना नहीं',
    scorecard: 'स्कोरकार्ड',
    markets: 'मार्केट्स',
    commentary: 'कमेंट्री',
    squads: 'प्लेइंग XI',
    pointsTable: 'टेबल',
    liveOdds: 'लाइव ऑड्स',
    liveOddsSub: 'रियल-टाइम',
    secureFair: 'सुरक्षित',
    secureFairSub: 'भरोसेमंद',
    instantPayout: 'तुरंत भुगतान',
    instantPayoutSub: 'तेज़ निकासी',
    support247: '24/7 सहायता',
    support247Sub: 'हम साथ हैं',
    heroTitle1: 'खेलें • लगाएं •',
    heroAccent1: 'जीतें',
    heroSub1: 'आपका क्रिकेट बेटिंग\nमंच',
    won: 'जीत',
    lost: 'हार',
    cashedOut: 'कैश आउट',
    open: 'चालू',
    helpFaq: 'सहायता और FAQ',
    contactSupport: 'सपोर्ट संपर्क',
    supportDesk: 'सपोर्ट टिकट डेस्क',
    opsConsole: 'ऑपरेशंस कंसोल',
    termsRules: 'नियम व शर्तें',
    privacyPolicy: 'गोपनीयता नीति',
    leaderboard: 'लीडरबोर्ड',
    exportCsv: 'CSV डाउनलोड',
    shareReceipt: 'शेयर',
    partialCashOut: '50% कैश आउट',
    autoCashOut: 'ऑटो CO',
    fallOfWickets: 'विकेट पतन',
    topScorers: 'शीर्ष स्कोरर',
    installApp: 'ऐप इंस्टॉल करें',
    appLockPin: 'ऐप लॉक PIN',
    deleteAccount: 'खाता हटाएं',
    clearLocalData: 'लोकल डेटा साफ करें',
    betBuilder: 'बेट बिल्डर',
    rewards: 'डेली रिवार्ड्स और बैज',
    soundEffects: 'साउंड इफेक्ट्स',
    hapticFeedback: 'वाइब्रेशन फीडबैक',
    appTour: 'ऐप गाइड टूर',
    backupRestore: 'बैकअप / रिस्टोर डेटा',
    pullToRefresh: 'लाइव स्कोर रिफ्रेश करें',
  },
};
