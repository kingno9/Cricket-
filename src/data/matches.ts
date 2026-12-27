import type { Match, SportId } from '../types';

export interface SportCategory {
  id: SportId;
  name: string;
  nameHi: string;
  image: string;
  fallbackBg: string;
}

export const SPORT_CATEGORIES: SportCategory[] = [
  {
    id: 'cricket',
    name: 'Cricket',
    nameHi: 'क्रिकेट',
    image: '/src/assets/images/sport_cricket_1798370209533.jpg',
    fallbackBg: 'from-amber-50 to-red-50',
  },
  {
    id: 'football',
    name: 'Football',
    nameHi: 'फुटबॉल',
    image: '/src/assets/images/sport_football_1798370209213.jpg',
    fallbackBg: 'from-slate-50 to-slate-100',
  },
  {
    id: 'tennis',
    name: 'Tennis',
    nameHi: 'टेनिस',
    image: '/src/assets/images/sport_tennis_1798370208761.jpg',
    fallbackBg: 'from-lime-50 to-yellow-50',
  },
  {
    id: 'basketball',
    name: 'Basketball',
    nameHi: 'बास्केटबॉल',
    image: '/src/assets/images/sport_basketball_1798370209955.jpg',
    fallbackBg: 'from-orange-50 to-amber-50',
  },
];

export const INITIAL_MATCHES: Match[] = [
  {
    id: 'ind-vs-aus-t20',
    sport: 'cricket',
    tournament: 'T20 International Series',
    title: 'IND vs AUS',
    teamA: { name: 'India', shortName: 'IND', code: 'IN' },
    teamB: { name: 'Australia', shortName: 'AUS', code: 'AU' },
    isLive: true,
    statusLabel: 'Live',
    score: '148/3',
    oversOrClock: '18.2 ov',
    venue: 'Narendra Modi Stadium, Ahmedabad',
    marketLabel: 'Match Winner',
    featured: true,
    pitchNote: 'Batting friendly deck · Dew expected in 2nd innings',
    h2h: {
      totalPlayed: 20,
      teamAWins: 12,
      teamBWins: 7,
      draws: 1,
      formA: ['W', 'W', 'L', 'W', 'W'],
      formB: ['L', 'W', 'W', 'L', 'W'],
    },
    odds: [
      { id: 'ind-win', label: 'India Win', odds: 1.72 },
      { id: 'aus-win', label: 'Australia Win', odds: 2.10 },
      { id: 'draw', label: 'Draw', odds: 51.00 },
    ],
    extraMarkets: [
      {
        id: 'total-runs',
        title: '1st Innings Total Runs',
        options: [
          { id: 'over-165', label: 'Over 165.5', odds: 1.88 },
          { id: 'under-165', label: 'Under 165.5', odds: 1.94 },
        ],
      },
      {
        id: 'top-batter',
        title: 'Top Batter (India)',
        options: [
          { id: 'sky', label: 'S. Yadav', odds: 2.40 },
          { id: 'pandya', label: 'H. Pandya', odds: 3.10 },
          { id: 'gill', label: 'S. Gill', odds: 2.85 },
        ],
      },
      {
        id: 'next-over',
        title: 'Over 19 Runs',
        options: [
          { id: 'ov19-over', label: 'Over 9.5', odds: 1.82 },
          { id: 'ov19-under', label: 'Under 9.5', odds: 1.98 },
        ],
      },
    ],
    batting: [
      { name: 'S. Yadav*', status: 'Batting', runs: 54, balls: 31, fours: 6, sixes: 3 },
      { name: 'H. Pandya*', status: 'Batting', runs: 22, balls: 13, fours: 2, sixes: 1 },
      { name: 'V. Kohli', status: 'c Maxwell b Starc', runs: 38, balls: 29, fours: 4, sixes: 0 },
      { name: 'R. Sharma', status: 'b Cummins', runs: 24, balls: 17, fours: 3, sixes: 1 },
    ],
    bowling: [
      { name: 'M. Starc', overs: '3.2', runs: 29, wickets: 1 },
      { name: 'P. Cummins', overs: '4.0', runs: 31, wickets: 1 },
      { name: 'J. Hazlewood', overs: '4.0', runs: 28, wickets: 1 },
      { name: 'A. Zampa', overs: '4.0', runs: 34, wickets: 0 },
    ],
    commentary: [
      {
        id: 'c1',
        over: '18.2',
        badge: '4',
        badgeTone: 'four',
        text: 'FOUR! Starc bowls full outside off, Yadav sweeps it cleanly behind square.',
      },
      {
        id: 'c2',
        over: '18.1',
        badge: '1',
        badgeTone: 'normal',
        text: 'Length delivery on pads, Pandya nudges to mid-wicket for a quick single.',
      },
      {
        id: 'c3',
        over: '17.6',
        badge: '6',
        badgeTone: 'six',
        text: 'SIX! Massive hit over deep mid-wicket off Hazlewood. Crowd erupts!',
      },
      {
        id: 'c4',
        over: '17.5',
        badge: 'W',
        badgeTone: 'wicket',
        text: 'OUT! Kohli tries to loft over extra cover and finds Maxwell on the ring.',
      },
    ],
  },
  {
    id: 'eng-vs-sa-odi',
    sport: 'cricket',
    tournament: 'ODI Champions Cup',
    title: 'ENG vs SA',
    teamA: { name: 'England', shortName: 'ENG', code: 'GB' },
    teamB: { name: 'South Africa', shortName: 'SA', code: 'ZA' },
    isLive: true,
    statusLabel: 'Live',
    score: '214/5',
    oversOrClock: '34.4 ov',
    venue: "Lord's, London",
    marketLabel: 'Match Winner',
    pitchNote: 'Slight seam movement · Good bounce for pace bowlers',
    h2h: {
      totalPlayed: 15,
      teamAWins: 7,
      teamBWins: 7,
      draws: 1,
      formA: ['L', 'W', 'W', 'L', 'W'],
      formB: ['W', 'L', 'W', 'W', 'L'],
    },
    odds: [
      { id: 'eng-win', label: 'England Win', odds: 1.94 },
      { id: 'sa-win', label: 'SA Win', odds: 1.88 },
      { id: 'tie', label: 'Tie', odds: 34.00 },
    ],
    extraMarkets: [
      {
        id: 'eng-total',
        title: 'England Total Runs',
        options: [
          { id: 'over-285', label: 'Over 285.5', odds: 1.90 },
          { id: 'under-285', label: 'Under 285.5', odds: 1.90 },
        ],
      },
      {
        id: 'next-wkt',
        title: 'Fall of 6th Wicket',
        options: [
          { id: 'over-238', label: 'Over 238.5', odds: 1.85 },
          { id: 'under-238', label: 'Under 238.5', odds: 1.95 },
        ],
      },
    ],
    batting: [
      { name: 'J. Buttler*', status: 'Batting', runs: 62, balls: 49, fours: 5, sixes: 2 },
      { name: 'L. Livingstone*', status: 'Batting', runs: 19, balls: 15, fours: 1, sixes: 1 },
      { name: 'J. Root', status: 'lbw b Rabada', runs: 48, balls: 55, fours: 4, sixes: 0 },
    ],
    bowling: [
      { name: 'K. Rabada', overs: '7.4', runs: 42, wickets: 2 },
      { name: 'M. Jansen', overs: '7.0', runs: 45, wickets: 1 },
      { name: 'K. Maharaj', overs: '8.0', runs: 39, wickets: 2 },
    ],
    commentary: [
      {
        id: 'ec1',
        over: '34.4',
        badge: '4',
        badgeTone: 'four',
        text: 'FOUR! Buttler steps down and drives Rabada past mid-off.',
      },
      {
        id: 'ec2',
        over: '34.3',
        badge: '0',
        badgeTone: 'normal',
        text: 'Sharp bouncer, well ducked by Buttler.',
      },
    ],
  },
  {
    id: 'pak-vs-nz-t20',
    sport: 'cricket',
    tournament: 'Asia Premier T20',
    title: 'PAK vs NZ',
    teamA: { name: 'Pakistan', shortName: 'PAK', code: 'PK' },
    teamB: { name: 'New Zealand', shortName: 'NZ', code: 'NZ' },
    isLive: false,
    statusLabel: 'Today 19:30',
    score: 'vs',
    oversOrClock: 'Starts soon',
    venue: 'Dubai International Stadium',
    marketLabel: 'Match Winner',
    pitchNote: 'Balanced T20 surface · Toss in 45 mins',
    h2h: {
      totalPlayed: 18,
      teamAWins: 10,
      teamBWins: 8,
      draws: 0,
      formA: ['W', 'L', 'W', 'L', 'W'],
      formB: ['L', 'W', 'L', 'W', 'W'],
    },
    odds: [
      { id: 'pak-win', label: 'Pakistan Win', odds: 1.85 },
      { id: 'nz-win', label: 'NZ Win', odds: 2.02 },
      { id: 'draw-pn', label: 'Draw', odds: 41.00 },
    ],
    extraMarkets: [
      {
        id: 'toss-pn',
        title: 'Toss Winner',
        options: [
          { id: 'pak-toss', label: 'Pakistan', odds: 1.92 },
          { id: 'nz-toss', label: 'New Zealand', odds: 1.92 },
        ],
      },
    ],
  },
  {
    id: 'mci-vs-ars-pl',
    sport: 'football',
    tournament: 'Premier League',
    title: 'MCI vs ARS',
    teamA: { name: 'Man City', shortName: 'MCI', code: 'MC' },
    teamB: { name: 'Arsenal', shortName: 'ARS', code: 'AR' },
    isLive: true,
    statusLabel: 'Live',
    score: '2 - 1',
    oversOrClock: "67'",
    venue: 'Etihad Stadium',
    marketLabel: 'Full Time Result',
    h2h: {
      totalPlayed: 12,
      teamAWins: 6,
      teamBWins: 3,
      draws: 3,
      formA: ['W', 'W', 'D', 'W', 'W'],
      formB: ['W', 'D', 'W', 'L', 'W'],
    },
    odds: [
      { id: 'mci-win', label: 'Man City', odds: 1.65 },
      { id: 'draw-ft', label: 'Draw', odds: 3.80 },
      { id: 'ars-win', label: 'Arsenal', odds: 4.50 },
    ],
    extraMarkets: [
      {
        id: 'ou-goals',
        title: 'Total Goals',
        options: [
          { id: 'over-35', label: 'Over 3.5', odds: 1.86 },
          { id: 'under-35', label: 'Under 3.5', odds: 1.94 },
        ],
      },
    ],
  },
  {
    id: 'rmd-vs-fcb-ll',
    sport: 'football',
    tournament: 'La Liga',
    title: 'RMD vs FCB',
    teamA: { name: 'Real Madrid', shortName: 'RMD', code: 'RM' },
    teamB: { name: 'Barcelona', shortName: 'FCB', code: 'FB' },
    isLive: false,
    statusLabel: 'Tomorrow 00:30',
    score: 'vs',
    oversOrClock: 'Upcoming',
    venue: 'Santiago Bernabéu',
    marketLabel: 'Full Time Result',
    h2h: {
      totalPlayed: 20,
      teamAWins: 9,
      teamBWins: 7,
      draws: 4,
      formA: ['W', 'W', 'L', 'W', 'D'],
      formB: ['W', 'W', 'W', 'L', 'W'],
    },
    odds: [
      { id: 'rmd-win', label: 'Real Madrid', odds: 2.05 },
      { id: 'draw-el', label: 'Draw', odds: 3.55 },
      { id: 'fcb-win', label: 'Barcelona', odds: 3.30 },
    ],
    extraMarkets: [
      {
        id: 'btts',
        title: 'Both Teams to Score',
        options: [
          { id: 'btts-yes', label: 'Yes', odds: 1.62 },
          { id: 'btts-no', label: 'No', odds: 2.25 },
        ],
      },
    ],
  },
  {
    id: 'alc-vs-sin-atp',
    sport: 'tennis',
    tournament: 'ATP Masters Final',
    title: 'ALC vs SIN',
    teamA: { name: 'Alcaraz', shortName: 'ALC', code: 'ES' },
    teamB: { name: 'Sinner', shortName: 'SIN', code: 'IT' },
    isLive: true,
    statusLabel: 'Live',
    score: '6-4, 3-2',
    oversOrClock: 'Set 2',
    venue: 'Centre Court',
    marketLabel: 'Match Winner',
    odds: [
      { id: 'alc-win', label: 'Alcaraz Win', odds: 1.78 },
      { id: 'sin-win', label: 'Sinner Win', odds: 2.05 },
    ],
    extraMarkets: [
      {
        id: 'set2-winner',
        title: 'Set 2 Winner',
        options: [
          { id: 'alc-s2', label: 'Alcaraz', odds: 1.55 },
          { id: 'sin-s2', label: 'Sinner', odds: 2.40 },
        ],
      },
    ],
  },
  {
    id: 'lal-vs-bos-nba',
    sport: 'basketball',
    tournament: 'Pro Basketball League',
    title: 'LAL vs BOS',
    teamA: { name: 'Lakers', shortName: 'LAL', code: 'LA' },
    teamB: { name: 'Celtics', shortName: 'BOS', code: 'BO' },
    isLive: true,
    statusLabel: 'Live',
    score: '82 - 79',
    oversOrClock: 'Q3 04:12',
    venue: 'Crypto.com Arena',
    marketLabel: 'Moneyline',
    odds: [
      { id: 'lal-win', label: 'Lakers Win', odds: 1.92 },
      { id: 'bos-win', label: 'Celtics Win', odds: 1.90 },
    ],
    extraMarkets: [
      {
        id: 'total-pts',
        title: 'Total Points',
        options: [
          { id: 'over-220', label: 'Over 220.5', odds: 1.90 },
          { id: 'under-220', label: 'Under 220.5', odds: 1.90 },
        ],
      },
    ],
  },
];

export const HERO_SLIDES = [
  {
    id: 'play-bet-win',
    headlinePrefix: 'Play • Bet •',
    headlineAccent: 'Win',
    subtitle: 'Your Cricket Betting\nDestination',
    cta: 'Start Betting',
    targetMatchId: 'ind-vs-aus-t20',
  },
  {
    id: 't20-live-action',
    headlinePrefix: 'IND vs AUS',
    headlineAccent: 'Live',
    subtitle: 'Track Every Ball With\nReal-Time Odds',
    cta: 'View Match',
    targetMatchId: 'ind-vs-aus-t20',
  },
  {
    id: 'all-sports-live',
    headlinePrefix: 'Fast • Safe •',
    headlineAccent: 'Live',
    subtitle: 'Instant Odds Across\nTop Global Matches',
    cta: 'View Matches',
    targetMatchId: 'all-matches',
  },
];
