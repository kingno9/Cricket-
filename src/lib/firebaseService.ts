import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  INITIAL_VIRTUAL_BALANCE,
  type Bet,
  type BetSlipSelection,
  type BetStatus,
  type ComboLeg,
  type SavedBanner,
  type TransactionType,
  type UserProfile,
  type WalletTransaction,
} from '../types';

const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  const raw = `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
  return raw.slice(0, 64);
}

function clampString(value: string, maxLen: number, fallback = 'Item'): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return null;
}

function roundMoney(value: number): number {
  return Math.max(0, Math.min(10000000, Math.round(value * 100) / 100));
}

export async function ensureUserProfile(
  uid: string,
  displayName: string
): Promise<UserProfile> {
  if (!ID_PATTERN.test(uid)) {
    throw new Error('Invalid user identifier.');
  }
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid),
        displayName: String(data.displayName || displayName || 'Player'),
        walletBalance: Number(data.walletBalance ?? INITIAL_VIRTUAL_BALANCE),
        currency: 'INR',
        defaultStake: Number(data.defaultStake ?? 100),
        liveUpdates: Boolean(data.liveUpdates ?? true),
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      };
    }

    const safeName = clampString(displayName || 'Cricket Fan', 100, 'Cricket Fan');
    const welcomeTxId = makeSafeId('tx');
    const batch = writeBatch(db);

    batch.set(userRef, {
      uid,
      displayName: safeName,
      walletBalance: INITIAL_VIRTUAL_BALANCE,
      currency: 'INR',
      defaultStake: 100,
      liveUpdates: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const txRef = doc(db, 'users', uid, 'transactions', welcomeTxId);
    batch.set(txRef, {
      id: welcomeTxId,
      userId: uid,
      type: 'deposit' as TransactionType,
      amount: INITIAL_VIRTUAL_BALANCE,
      label: 'Welcome virtual balance',
      balanceAfter: INITIAL_VIRTUAL_BALANCE,
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      uid,
      displayName: safeName,
      walletBalance: INITIAL_VIRTUAL_BALANCE,
      currency: 'INR',
      defaultStake: 100,
      liveUpdates: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void
): Unsubscribe {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      onData({
        uid: String(data.uid),
        displayName: String(data.displayName || 'Player'),
        walletBalance: Number(data.walletBalance ?? INITIAL_VIRTUAL_BALANCE),
        currency: 'INR',
        defaultStake: Number(data.defaultStake ?? 100),
        liveUpdates: Boolean(data.liveUpdates ?? true),
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      });
    },
    (error) => handleFirestoreError(error, OperationType.GET, userPath)
  );
}

export function subscribeUserBets(
  uid: string,
  onData: (bets: Bet[]) => void
): Unsubscribe {
  const path = `users/${uid}/bets`;
  const q = query(
    collection(db, 'users', uid, 'bets'),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: Bet[] = snap.docs
        .map((d) => {
          const data = d.data();
          let parsedLegs: ComboLeg[] | undefined;
          if (typeof data.legsJson === 'string' && data.legsJson.length > 0) {
            try {
              const raw = JSON.parse(data.legsJson);
              if (Array.isArray(raw)) {
                parsedLegs = raw.filter(
                  (x): x is ComboLeg =>
                    Boolean(x) &&
                    typeof x.matchId === 'string' &&
                    typeof x.matchTitle === 'string' &&
                    typeof x.selection === 'string' &&
                    typeof x.odds === 'number'
                );
              }
            } catch {
              parsedLegs = undefined;
            }
          }
          return {
            id: String(data.id),
            userId: String(data.userId),
            matchId: String(data.matchId),
            matchTitle: String(data.matchTitle),
            sport: data.sport as Bet['sport'],
            selection: String(data.selection),
            marketLabel: String(data.marketLabel),
            odds: Number(data.odds),
            stake: Number(data.stake),
            potentialPayout: Number(data.potentialPayout),
            status: data.status as BetStatus,
            settledPayout: Number(data.settledPayout ?? 0),
            legs: parsedLegs,
            createdAt: toDateOrNull(data.createdAt),
            updatedAt: toDateOrNull(data.updatedAt),
          };
        })
        .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeUserTransactions(
  uid: string,
  onData: (txs: WalletTransaction[]) => void
): Unsubscribe {
  const path = `users/${uid}/transactions`;
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: WalletTransaction[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.id),
            userId: String(data.userId),
            type: data.type as TransactionType,
            amount: Number(data.amount),
            label: String(data.label),
            balanceAfter: Number(data.balanceAfter),
            createdAt: toDateOrNull(data.createdAt),
          };
        })
        .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeUserBanners(
  uid: string,
  onData: (banners: SavedBanner[]) => void
): Unsubscribe {
  const path = `users/${uid}/banners`;
  const q = query(
    collection(db, 'users', uid, 'banners'),
    where('userId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: SavedBanner[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.id),
            userId: String(data.userId),
            title: String(data.title),
            svgContent: String(data.svgContent),
            createdAt: toDateOrNull(data.createdAt),
            updatedAt: toDateOrNull(data.updatedAt),
          };
        })
        .sort((a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function placeBetAtomic(
  uid: string,
  currentBalance: number,
  selection: BetSlipSelection,
  stake: number,
  legs?: ComboLeg[]
): Promise<{ betId: string; newBalance: number }> {
  const cleanStake = roundMoney(stake);
  if (cleanStake < 10) {
    throw new Error('Minimum virtual stake is ₹10.');
  }
  if (cleanStake > currentBalance) {
    throw new Error('Insufficient virtual balance.');
  }

  const newBalance = roundMoney(currentBalance - cleanStake);
  const potentialPayout = roundMoney(cleanStake * selection.odds);
  const betId = makeSafeId('bet');
  const txId = makeSafeId('tx');

  const safeMatchId = selection.matchId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  const path = `users/${uid}/bets/${betId}`;

  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);
    const betRef = doc(db, 'users', uid, 'bets', betId);
    const txRef = doc(db, 'users', uid, 'transactions', txId);

    batch.update(userRef, {
      walletBalance: newBalance,
      updatedAt: serverTimestamp(),
    });

    const legsJson =
      legs && legs.length > 0 ? JSON.stringify(legs).slice(0, 1990) : undefined;

    batch.set(betRef, {
      id: betId,
      userId: uid,
      matchId: safeMatchId,
      matchTitle: clampString(selection.matchTitle, 80, 'Match'),
      sport: selection.sport,
      selection: clampString(selection.selection, 60, 'Selection'),
      marketLabel: clampString(selection.marketLabel, 60, 'Match Winner'),
      odds: roundMoney(Math.max(1.01, Math.min(1000, selection.odds))),
      stake: cleanStake,
      potentialPayout,
      status: 'open' as BetStatus,
      settledPayout: 0,
      ...(legsJson ? { legsJson } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(txRef, {
      id: txId,
      userId: uid,
      type: 'bet_placed' as TransactionType,
      amount: -cleanStake,
      label: clampString(`${selection.selection} (${selection.matchTitle})`, 100),
      balanceAfter: newBalance,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return { betId, newBalance };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function settleBetAtomic(
  uid: string,
  currentBalance: number,
  bet: Bet,
  outcome: 'won' | 'lost' | 'cashed_out',
  payoutAmount: number
): Promise<number> {
  if (bet.status !== 'open') {
    throw new Error('This bet is already settled.');
  }
  const cleanPayout = outcome === 'lost' ? 0 : roundMoney(payoutAmount);
  const newBalance = roundMoney(currentBalance + cleanPayout);
  const path = `users/${uid}/bets/${bet.id}`;

  try {
    const batch = writeBatch(db);
    const betRef = doc(db, 'users', uid, 'bets', bet.id);
    const userRef = doc(db, 'users', uid);

    batch.update(betRef, {
      status: outcome,
      settledPayout: cleanPayout,
      updatedAt: serverTimestamp(),
    });

    if (cleanPayout > 0) {
      const txId = makeSafeId('tx');
      const txRef = doc(db, 'users', uid, 'transactions', txId);

      batch.update(userRef, {
        walletBalance: newBalance,
        updatedAt: serverTimestamp(),
      });

      batch.set(txRef, {
        id: txId,
        userId: uid,
        type: (outcome === 'cashed_out' ? 'cash_out' : 'bet_won') as TransactionType,
        amount: cleanPayout,
        label: clampString(
          outcome === 'cashed_out'
            ? `Cash out: ${bet.matchTitle}`
            : `Won: ${bet.selection} (${bet.matchTitle})`,
          100
        ),
        balanceAfter: newBalance,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return newBalance;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adjustWalletAtomic(
  uid: string,
  currentBalance: number,
  targetBalance: number,
  type: 'deposit' | 'withdraw' | 'reset',
  label: string
): Promise<number> {
  const newBalance = roundMoney(targetBalance);
  const signedDelta = Math.round((newBalance - currentBalance) * 100) / 100;
  const txId = makeSafeId('tx');
  const path = `users/${uid}`;

  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);
    const txRef = doc(db, 'users', uid, 'transactions', txId);

    batch.update(userRef, {
      walletBalance: newBalance,
      updatedAt: serverTimestamp(),
    });

    batch.set(txRef, {
      id: txId,
      userId: uid,
      type,
      amount: type === 'withdraw' ? -Math.abs(signedDelta) : signedDelta,
      label: clampString(label, 100),
      balanceAfter: newBalance,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return newBalance;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  prefs: { displayName: string; defaultStake: number; liveUpdates: boolean }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(prefs.displayName, 100, 'Cricket Fan'),
      defaultStake: Math.max(10, Math.min(50000, Math.round(prefs.defaultStake))),
      liveUpdates: Boolean(prefs.liveUpdates),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveBannerDoc(
  uid: string,
  title: string,
  svgContent: string
): Promise<string> {
  const safeSvg = svgContent.slice(0, 200000);
  if (safeSvg.length < 10) {
    throw new Error('SVG content is too short.');
  }
  const bannerId = makeSafeId('bn');
  const path = `users/${uid}/banners/${bannerId}`;
  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'users', uid, 'banners', bannerId);
    batch.set(ref, {
      id: bannerId,
      userId: uid,
      title: clampString(title, 80, 'CricketBet Banner'),
      svgContent: safeSvg,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return bannerId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteBannerDoc(uid: string, bannerId: string): Promise<void> {
  const path = `users/${uid}/banners/${bannerId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'banners', bannerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateBetLegsAtomic(
  uid: string,
  betId: string,
  legs: ComboLeg[]
): Promise<void> {
  const path = `users/${uid}/bets/${betId}`;
  try {
    const legsJson = JSON.stringify(legs).slice(0, 1990);
    await updateDoc(doc(db, 'users', uid, 'bets', betId), {
      legsJson,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function partialCashOutAtomic(
  uid: string,
  currentBalance: number,
  bet: Bet,
  cashOutAmount: number,
  remainingStake: number
): Promise<number> {
  if (bet.status !== 'open') {
    throw new Error('This bet is already settled.');
  }
  const cleanPayout = roundMoney(cashOutAmount);
  const cleanStake = roundMoney(Math.max(10, remainingStake));
  const newBalance = roundMoney(currentBalance + cleanPayout);
  const remainingPotential = roundMoney(cleanStake * bet.odds);
  const newBetId = makeSafeId('bet');
  const txId = makeSafeId('tx');
  const path = `users/${uid}/bets/${bet.id}`;

  try {
    const batch = writeBatch(db);
    const oldBetRef = doc(db, 'users', uid, 'bets', bet.id);
    const newBetRef = doc(db, 'users', uid, 'bets', newBetId);
    const userRef = doc(db, 'users', uid);
    const txRef = doc(db, 'users', uid, 'transactions', txId);

    batch.update(oldBetRef, {
      status: 'cashed_out' as BetStatus,
      settledPayout: cleanPayout,
      updatedAt: serverTimestamp(),
    });

    const legsJson =
      bet.legs && bet.legs.length > 0 ? JSON.stringify(bet.legs).slice(0, 1990) : undefined;

    batch.set(newBetRef, {
      id: newBetId,
      userId: uid,
      matchId: bet.matchId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64),
      matchTitle: clampString(bet.matchTitle, 80, 'Match'),
      sport: bet.sport,
      selection: clampString(bet.selection, 60, 'Selection'),
      marketLabel: clampString(bet.marketLabel, 60, 'Match Winner'),
      odds: roundMoney(Math.max(1.01, Math.min(1000, bet.odds))),
      stake: cleanStake,
      potentialPayout: remainingPotential,
      status: 'open' as BetStatus,
      settledPayout: 0,
      ...(legsJson ? { legsJson } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(userRef, {
      walletBalance: newBalance,
      updatedAt: serverTimestamp(),
    });

    batch.set(txRef, {
      id: txId,
      userId: uid,
      type: 'cash_out' as TransactionType,
      amount: cleanPayout,
      label: clampString(`50% Cash out: ${bet.matchTitle}`, 100),
      balanceAfter: newBalance,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return newBalance;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserProfileDoc(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
