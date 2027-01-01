import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import type { UserDoc } from '../types';
import { db } from '../lib/firebase';
import { loadUserDoc, mergeGuestDoc, saveDailyDraw } from '../lib/userData';
import { klToday } from '../lib/klDate';
import { drawForDate } from '../lib/draw';
import type { HikeCard } from '../types';
import {
  GUEST_STORAGE_KEY,
  applyGuestDraw,
  clearGuest,
  isGuestEmpty,
  loadGuest,
  saveGuest,
  mergeGuestIntoCloud,
  type GuestDoc,
} from '../lib/guestStore';

export type MergeStatus = 'idle' | 'merged' | 'failed';

const guestToUserDoc = (g: GuestDoc | null): UserDoc =>
  g
    ? {
        ownedCardIds: g.ownedCardIds,
        lastDrawDate: g.lastDrawDate,
        lastDrawIds: g.lastDrawIds,
      }
    : { ownedCardIds: [], lastDrawDate: null, lastDrawIds: [] };

/**
 * Signed-in users read/write Firestore. Signed-out visitors ("guests") use a
 * localStorage doc with the same shape. On sign-in the guest doc is merged
 * into Firestore in a transaction and cleared only after the write succeeds.
 */
export function useUserData(user: User | null, catalog: HikeCard[]) {
  const [data, setData] = useState<UserDoc | null>(() =>
    user ? null : guestToUserDoc(loadGuest()),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergeStatus, setMergeStatus] = useState<MergeStatus>('idle');

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setMergeStatus('idle');

    if (!user) {
      // Guest: localStorage only. Works even when Firebase is not configured.
      setData(guestToUserDoc(loadGuest()));
      setLoading(false);
      return;
    }

    if (!db) {
      setData(null);
      return;
    }
    const firestore = db;
    setLoading(true);
    (async () => {
      const guest = loadGuest();
      if (!isGuestEmpty(guest) && guest) {
        try {
          const merged = await mergeGuestDoc(firestore, user, guest);
          if (cancelled) return;
          clearGuest();
          setData(merged);
          setMergeStatus('merged');
          return;
        } catch {
          // Keep the guest data in localStorage so the next sign-in retries.
          // Show the union locally meanwhile so no guest cards look lost.
          if (!cancelled) setMergeStatus('failed');
          const doc = await loadUserDoc(firestore, user);
          if (!cancelled && guest) {
            const { next } = mergeGuestIntoCloud(doc, guest);
            setData({ ...doc, ...next });
          }
          return;
        }
      }
      const doc = await loadUserDoc(firestore, user);
      if (!cancelled) setData(doc);
    })()
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : 'Failed to load user data');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Keep guest tabs in sync when another tab draws or signs in.
  useEffect(() => {
    if (user) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === GUEST_STORAGE_KEY) {
        setData(guestToUserDoc(loadGuest()));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [user]);

  const ensureTodayDraw = useCallback(async (): Promise<string[]> => {
    const today = klToday();

    if (!user) {
      const current = loadGuest() ?? guestToUserDoc(data);
      if (current.lastDrawDate === today && current.lastDrawIds.length > 0) {
        setData(guestToUserDoc(current));
        return current.lastDrawIds;
      }
      const ids = drawForDate(catalog, today, 3).map((c) => c.id);
      const next = applyGuestDraw(current, today, ids);
      saveGuest(next);
      setData(guestToUserDoc(next));
      return ids;
    }

    if (!db) {
      throw new Error('Firebase is not configured.');
    }
    const current = data ?? (await loadUserDoc(db, user));
    if (current.lastDrawDate === today && current.lastDrawIds.length > 0) {
      setData(current);
      return current.lastDrawIds;
    }
    const drawn = drawForDate(catalog, today, 3);
    const ids = drawn.map((c) => c.id);
    const next = await saveDailyDraw(
      db,
      user.uid,
      today,
      ids,
      current.ownedCardIds,
    );
    setData(next);
    return ids;
  }, [user, data, catalog]);

  return { data, loading, error, ensureTodayDraw, setData, mergeStatus };
}
