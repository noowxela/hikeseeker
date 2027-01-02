import type { HikeCard } from '../types';

export const SITE_URL = 'https://hikeseeker.vercel.app/';

export const RARITY_LABEL: Record<string, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

/** Plain-text summary of a day's draw, suitable for WhatsApp / clipboard. */
export function buildShareText(date: string, cards: HikeCard[]): string {
  const lines = cards.map(
    (c, i) =>
      `${i + 1}. ${c.name} · ${c.district} · ${RARITY_LABEL[c.rarity] ?? c.rarity}`,
  );
  return [
    `HikeSeeker · Today's trail cards (${date})`,
    ...lines,
    '',
    `Draw yours: ${SITE_URL}`,
  ].join('\n');
}
