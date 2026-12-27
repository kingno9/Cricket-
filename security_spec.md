# CricketBet Security Specification

## 1. Data Invariants
1. All documents live strictly beneath `/users/{userId}` and require `request.auth != null && request.auth.token.email_verified == true && request.auth.uid == userId`.
2. No PII (`email`, `phone`, `address`) is stored in Firestore documents; email comes solely from Firebase Auth tokens in client memory.
3. `UserProfile.walletBalance` is strictly numeric and bounded (`0 <= walletBalance <= 10000000`).
4. Subcollection records (`bets`, `transactions`, `banners`) enforce the Master Gate: the parent `/users/{userId}` document must exist (`exists(...)`), and `userId` in data must match both path `{userId}` and `request.auth.uid`.
5. Bets have strict terminal state locking: once `status` transitions from `'open'` to `'won'`, `'lost'`, or `'cashed_out'`, no further updates are permitted.
6. Transactions are strictly append-only (no updates or deletes).
7. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
8. Document IDs must satisfy `^[a-zA-Z0-9_\-]+$` and `size() <= 128`.
9. Every `create` verifies exact keys via `keys().hasAll(...) && keys().hasOnly(...)`; every `update` runs the entity validation helper AND limits mutations via `diff(existing()).affectedKeys().hasOnly(...)`.
10. Placing a bet (`bets` create) atomically checks the parent wallet exists after write via `existsAfter(...)`.

## 2. The Dirty Dozen Adversarial Payloads (all must return PERMISSION_DENIED)
1. **Cross-user profile read**: User B calls `get /users/userA`.
2. **Identity spoofing on bet create**: User A creates `/users/userA/bets/b1` with `{ userId: "userB", ... }`.
3. **Shadow field injection on profile create**: `{ uid: "userA", ..., isAdmin: true }`.
4. **Unverified email write**: Token has `email_verified: false` attempting `create /users/userA`.
5. **Poisoned document ID**: `create /users/userA/bets/bad$id!space`.
6. **Negative wallet balance**: `update /users/userA` with `{ walletBalance: -500, updatedAt: serverTimestamp() }`.
7. **Terminal state overwrite**: `update /users/userA/bets/b1` changing `status: "won"` to `status: "open"`.
8. **Transaction ledger tampering**: `update /users/userA/transactions/t1` altering `amount`.
9. **Transaction deletion**: `delete /users/userA/transactions/t1`.
10. **Client-forged timestamp**: `create /users/userA/bets/b2` with `createdAt: "2020-01-01T00:00:00Z"`.
11. **Oversized SVG banner poisoning**: `create /users/userA/banners/bn1` with `svgContent` length > 200,000 chars.
12. **Blanket list scraping**: User B calls `list /users/userA/bets`.
