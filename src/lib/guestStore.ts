import type { UserDoc } from '../types';

/**
 * Guest (signed-out) progress lives in localStorage with the same shape as the
 * Firestore user doc, so it can be merged on Google sign-in.
 */
export const GUEST_STORAGE_KEY = 'hikeseeker.guest.v1';

export type GuestDoc = Pick<
  UserDoc,
  'ownedCardIds' | 'lastDrawDate' | 'lastDrawIds'
>;

export const emptyGuest = (): GuestDoc => ({
  ownedCardIds: [],
  lastDrawDate: null,
  lastDrawIds: [],
});

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function stringList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return Array.from(
    new Set(v.filter((x): x is string => typeof x === 'string' && x.length > 0)),
  );
}

/** Parse stored JSON defensively; returns null when missing or unusable. */
export function parseGuestDoc(raw: string | null): GuestDoc | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown> | null;
    if (!v || typeof v !== 'object') return null;
    const lastDrawDate =
      typeof v.lastDrawDate === 'string' && DATE_RE.test(v.lastDrawDate)
        ? v.lastDrawDate
        : null;
    return {
      ownedCardIds: stringList(v.ownedCardIds),
      lastDrawDate,
      lastDrawIds: lastDrawDate ? stringList(v.lastDrawIds) : [],
    };
  } catch {
    return null;
  }
}

export function isGuestEmpty(g: GuestDoc | null): boolean {
  return !g || (g.ownedCardIds.length === 0 && g.lastDrawIds.length === 0);
}

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadGuest(): GuestDoc | null {
  try {
    return parseGuestDoc(storage()?.getItem(GUEST_STORAGE_KEY) ?? null);
  } catch {
    return null;
  }
}

export function saveGuest(doc: GuestDoc): void {
  try {
    storage()?.setItem(GUEST_STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // Storage full / blocked (private mode): keep going with in-memory state.
  }
}

export function clearGuest(): void {
  try {
    storage()?.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Record today's guest draw: same rules as saveDailyDraw (union into owned). */
export function applyGuestDraw(
  current: GuestDoc | null,
  date: string,
  drawIds: string[],
): GuestDoc {
  const prev = current ?? emptyGuest();
  return {
    ownedCardIds: Array.from(new Set([...prev.ownedCardIds, ...drawIds])),
    lastDrawDate: date,
    lastDrawIds: [...drawIds],
  };
}

export interface MergeResult {
  /** Fields to write back to Firestore. */
  next: GuestDoc;
  /** True when the merge changes anything in the cloud doc. */
  changed: boolean;
}

/**
 * Merge a guest collection into a cloud doc without losing or double counting.
 *
 * - ownedCardIds: set union (cloud order first, then guest-only ids).
 * - Daily draw: the daily set is deterministic per KL date, so the most recent
 *   draw date wins. If both drew on the same date, keep the cloud draw when it
 *   exists, otherwise the guest draw. Every drawn id is also added to owned.
 */
export function mergeGuestIntoCloud(
  cloud: Pick<UserDoc, 'ownedCardIds' | 'lastDrawDate' | 'lastDrawIds'>,
  guest: GuestDoc,
): MergeResult {
  const cloudDrawDate =
    cloud.lastDrawDate && cloud.lastDrawIds.length > 0 ? cloud.lastDrawDate : null;
  const guestDrawDate =
    guest.lastDrawDate && guest.lastDrawIds.length > 0 ? guest.lastDrawDate : null;

  let lastDrawDate = cloud.lastDrawDate ?? null;
  let lastDrawIds = [...cloud.lastDrawIds];

  if (guestDrawDate && (!cloudDrawDate || guestDrawDate > cloudDrawDate)) {
    lastDrawDate = guestDrawDate;
    lastDrawIds = [...guest.lastDrawIds];
  }

  const ownedCardIds = Array.from(
    new Set([
      ...cloud.ownedCardIds,
      ...cloud.lastDrawIds,
      ...guest.ownedCardIds,
      ...guest.lastDrawIds,
      ...lastDrawIds,
    ]),
  );

  const sameList = (a: string[], b: string[]) =>
    a.length === b.length && a.every((x, i) => x === b[i]);

  const changed =
    !sameList(ownedCardIds, cloud.ownedCardIds) ||
    lastDrawDate !== (cloud.lastDrawDate ?? null) ||
    !sameList(lastDrawIds, cloud.lastDrawIds);

  return { next: { ownedCardIds, lastDrawDate, lastDrawIds }, changed };
}
