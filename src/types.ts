export type SportId = 'cricket' | 'football' | 'tennis' | 'basketball';

export type NavTab = 'home' | 'bets' | 'history' | 'settings';

export type BetStatus = 'open' | 'won' | 'lost' | 'cashed_out';

export type TransactionType = 'deposit' | 'withdraw' | 'reset' | 'bet_placed' | 'bet_won' | 'cash_out';

export interface OddsOption {
  id: string;
  label: string;
  odds: number;
}

export interface ExtraMarket {
  id: string;
  title: string;
  options: OddsOption[];
}

export interface BattingRow {
  name: string;
  status: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
}

export interface BowlingRow {
  name: string;
  overs: string;
  runs: number;
  wickets: number;
}

export interface CommentaryItem {
  id: string;
  over: string;
  badge: string;
  badgeTone: 'four' | 'six' | 'wicket' | 'normal';
  text: string;
}

export interface TeamInfo {
  name: string;
  shortName: string;
  code: string;
}

export interface HeadToHeadStats {
  totalPlayed: number;
  teamAWins: number;
  teamBWins: number;
  draws: number;
  formA: Array<'W' | 'L' | 'D'>;
  formB: Array<'W' | 'L' | 'D'>;
}

export interface ComboLeg {
  matchId: string;
  matchTitle: string;
  selection: string;
  marketLabel: string;
  odds: number;
  status?: 'open' | 'won' | 'lost';
}

export interface SquadMember {
  name: string;
  role: string;
  isCaptain?: boolean;
}

export interface FallOfWicket {
  wicket: string;
  score: string;
  batter: string;
  over: string;
}

export interface PointsRow {
  team: string;
  played: number;
  won: number;
  lost: number;
  pts: number;
  nrr: string;
}

export interface TopScorer {
  name: string;
  team: string;
  runs: number;
  wickets?: number;
}

export interface OverSummary {
  over: number;
  runs: number;
  wickets: number;
}

export interface Match {
  id: string;
  sport: SportId;
  tournament: string;
  title: string;
  teamA: TeamInfo;
  teamB: TeamInfo;
  isLive: boolean;
  statusLabel: string;
  score: string;
  oversOrClock: string;
  venue: string;
  odds: OddsOption[];
  marketLabel: string;
  featured?: boolean;
  pitchNote?: string;
  h2h?: HeadToHeadStats;
  extraMarkets?: ExtraMarket[];
  batting?: BattingRow[];
  bowling?: BowlingRow[];
  commentary?: CommentaryItem[];
  squadA?: SquadMember[];
  squadB?: SquadMember[];
  fallOfWickets?: FallOfWicket[];
  pointsTable?: PointsRow[];
  topScorers?: TopScorer[];
  overSummary?: OverSummary[];
  targetRuns?: number;
  totalOvers?: number;
}

export interface BetSlipSelection {
  matchId: string;
  matchTitle: string;
  sport: SportId;
  marketLabel: string;
  selectionId: string;
  selection: string;
  odds: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  walletBalance: number;
  currency: 'INR';
  defaultStake: number;
  liveUpdates: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface Bet {
  id: string;
  userId: string;
  matchId: string;
  matchTitle: string;
  sport: SportId;
  selection: string;
  marketLabel: string;
  odds: number;
  stake: number;
  potentialPayout: number;
  status: BetStatus;
  settledPayout: number;
  legs?: ComboLeg[];
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  label: string;
  balanceAfter: number;
  createdAt: Date | null;
}

export interface SavedBanner {
  id: string;
  userId: string;
  title: string;
  svgContent: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  tone: 'info' | 'win' | 'alert';
}

export interface SupportTicket {
  id: string;
  topic: 'Wallet' | 'Bet' | 'KYC' | 'Other';
  message: string;
  reply?: string;
  status: 'Open' | 'Answered';
  createdAt: string;
}

export interface PendingWithdrawal {
  id: string;
  amount: number;
  destination: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export const INITIAL_VIRTUAL_BALANCE = 1250;
