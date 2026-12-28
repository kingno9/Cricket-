# CricketBet

Mobile-first (`430px`) React + Vite + Tailwind CSS v4 + TypeScript PWA for live multi-sport odds, ball-by-ball scorecards, combo/bet-builder slips, wallet history, and P&L tracking backed by Firebase Auth and Firestore.

## Features
- **Live Sports & Scorecards**: Cricket, Football, Tennis, and Basketball with dynamic odds flashes, commentary ticker, Manhattan over-by-over chart, squads, and standings.
- **Bet Slip & Cash-Out**: Singles, multi-match combos, same-match Bet Builder (0.92 correlation factor), 50% Partial Cash-Out, Auto Cash-Out targets, and leg-by-leg combo settlement.
- **Account & Sync**: Google Sign-In via Firebase Auth, atomic Firestore wallet/bet transactions, re-authenticated account deletion, and JSON backup export/import.
- **Localization & UX**: English / Hindi (`en` / `hi`) across the app and modals, Dark Mode, sound/haptics toggles, daily check-in streaks, leaderboard, shareable bet receipts, CSV export, PIN lock, and age gate.
- **PWA**: Installable manifest and Workbox offline caching via `vite-plugin-pwa`.

## Local Development
```bash
npm install --legacy-peer-deps
npm run dev
```

## Tests & Verification
```bash
npx tsx --test tests/betMath.test.ts
npm run lint
npm run build
```

## Firebase Setup
1. Create or connect a Firebase project with **Authentication (Google provider)** and **Cloud Firestore**.
2. Add your hosted domain (e.g. `kingno9.github.io`) under **Firebase Console → Authentication → Settings → Authorized domains**.
3. Keep `firestore.rules` deployed so users can only access their own profile, bets, and wallet transactions.

## GitHub Pages Deployment
The repository includes `.github/workflows/deploy.yml`:
1. Open **Settings → Pages** in your GitHub repository and set **Source** to **GitHub Actions**.
2. Push changes to `main`. The workflow runs `npm install --legacy-peer-deps`, builds with `GITHUB_PAGES=true` (computing the repository subpath automatically in `vite.config.ts`), and deploys `dist/`.

## Notes on External Integrations
Real-money operations require external server-side services not bundled in this client app: live sports feed APIs, UPI/Razorpay payment webhooks, server-side admin RBAC, SMS OTP, automated KYC verification, and applicable regulatory licensing.
