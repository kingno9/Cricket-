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
  noSettledBets: string;
  noTransactions: string;
  deposit: string;
  withdraw: string;
  walletBalance: string;
  signIn: string;
  signOut: string;
  account: string;
  preferences: string;
  displayName: string;
  language: string;
  oddsFormat: string;
  defaultStake: string;
  liveScoreUpdates: string;
  matchAlerts: string;
  autoSettle: string;
  dailyStakeLimit: string;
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
  termsRules: string;
  privacyPolicy: string;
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
    noSettledBets: 'No settled bets yet',
    noTransactions: 'No transactions yet',
    deposit: 'Deposit',
    withdraw: 'Withdraw',
    walletBalance: 'Wallet Balance',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    account: 'Account',
    preferences: 'Betting Preferences',
    displayName: 'Display Name',
    language: 'Language',
    oddsFormat: 'Odds Format',
    defaultStake: 'Default Quick Stake',
    liveScoreUpdates: 'Live Score Updates',
    matchAlerts: 'Match Alerts',
    autoSettle: 'Auto-Settle Matches',
    dailyStakeLimit: 'Daily Stake Limit',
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
    termsRules: 'Terms & Rules',
    privacyPolicy: 'Privacy Policy',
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
    noSettledBets: 'अभी कोई पूर्ण बेट नहीं',
    noTransactions: 'अभी कोई लेन-देन नहीं',
    deposit: 'जमा करें',
    withdraw: 'निकासी करें',
    walletBalance: 'वॉलेट बैलेंस',
    signIn: 'साइन इन',
    signOut: 'साइन आउट',
    account: 'खाता',
    preferences: 'बेटिंग पसंद',
    displayName: 'आपका नाम',
    language: 'भाषा (Language)',
    oddsFormat: 'ऑड्स फॉर्मेट',
    defaultStake: 'डिफ़ॉल्ट राशि',
    liveScoreUpdates: 'लाइव स्कोर अपडेट',
    matchAlerts: 'मैच अलर्ट',
    autoSettle: 'ऑटो-सेटल मैच',
    dailyStakeLimit: 'दैनिक सीमा',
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
    termsRules: 'नियम व शर्तें',
    privacyPolicy: 'गोपनीयता नीति',
  },
};
