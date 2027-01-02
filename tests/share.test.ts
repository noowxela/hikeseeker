import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { HikeCard } from '../src/types.ts';
import { SITE_URL, buildShareText } from '../src/lib/shareText.ts';

const cards: HikeCard[] = [
  {
    id: 'broga-hill',
    name: 'Broga Hill',
    district: 'Semenyih',
    difficulty: 'Easy–Moderate',
    distanceKm: 2.5,
    mapsUrl: 'https://example.test/broga',
    rarity: 'common',
    blurb: 'Sunrise favourite.',
  },
  {
    id: 'bukit-tabur',
    name: 'Bukit Tabur (West)',
    district: 'Gombak',
    difficulty: 'Hard',
    distanceKm: 3.5,
    mapsUrl: 'https://example.test/tabur',
    rarity: 'rare',
    blurb: 'Knife-edge ridge.',
  },
  {
    id: 'gunung-nuang',
    name: 'Gunung Nuang',
    district: 'Hulu Langat',
    difficulty: 'Hard',
    distanceKm: 12,
    mapsUrl: 'https://example.test/nuang',
    rarity: 'legendary',
    blurb: 'Selangor high point.',
  },
];

test('buildShareText lists date, cards, district, rarity, and site link', () => {
  const text = buildShareText('2027-01-02', cards);
  assert.equal(
    text,
    [
      "HikeSeeker · Today's trail cards (2027-01-02)",
      '1. Broga Hill · Semenyih · Common',
      '2. Bukit Tabur (West) · Gombak · Rare',
      '3. Gunung Nuang · Hulu Langat · Legendary',
      '',
      `Draw yours: ${SITE_URL}`,
    ].join('\n'),
  );
});

test('buildShareText keeps an unknown rarity label as-is', () => {
  const odd = { ...cards[0], rarity: 'mythic' as HikeCard['rarity'] };
  const text = buildShareText('2027-01-02', [odd]);
  assert.match(text, /1\. Broga Hill · Semenyih · mythic/);
  assert.match(text, new RegExp(`Draw yours: ${SITE_URL.replaceAll('/', '\\/')}`));
});

test('SITE_URL is the public HikeSeeker origin', () => {
  assert.equal(SITE_URL, 'https://hikeseeker.vercel.app/');
});
