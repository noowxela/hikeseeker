import type { HikeCard } from '../types';
import { resolveCardImageUrl } from './cardImage';

export const SITE_URL = 'https://hikeseeker.vercel.app/';

const RARITY_LABEL: Record<string, string> = {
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

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    const timer = window.setTimeout(() => resolve(null), 6000);
    img.addEventListener('load', () => window.clearTimeout(timer));
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) {
    t = t.slice(0, -1);
  }
  return t + '…';
}

const RARITY_COLOR: Record<string, string> = {
  common: '#8fa898',
  uncommon: '#6bb888',
  rare: '#6aa9e0',
  epic: '#b58be0',
  legendary: '#e0a83a',
};

/** Render a 1200×630 PNG of the day's draw. Returns null if canvas fails. */
export async function renderShareImage(
  date: string,
  cards: HikeCard[],
): Promise<Blob | null> {
  try {
    const W = 1200;
    const H = 630;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    try {
      await Promise.all([
        document.fonts?.load('700 56px Outfit'),
        document.fonts?.load('600 30px Outfit'),
        document.fonts?.load('400 22px Outfit'),
      ]);
    } catch {
      // fall back to system fonts
    }

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#12281c');
    bg.addColorStop(1, '#07100c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(150, 0, 0, 150, 0, 600);
    glow.addColorStop(0, 'rgba(201, 146, 42, 0.18)');
    glow.addColorStop(1, 'rgba(201, 146, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#e0a83a';
    ctx.font = '600 24px Outfit, system-ui, sans-serif';
    ctx.fillText('HIKESEEKER · SELANGOR DAILY DRAWS', 64, 78);
    ctx.fillStyle = '#eef5f0';
    ctx.font = '700 56px Outfit, system-ui, sans-serif';
    ctx.fillText("Today's trail cards", 64, 142);
    ctx.fillStyle = '#b7cfc0';
    ctx.font = '400 24px Outfit, system-ui, sans-serif';
    ctx.fillText(date, 64, 180);

    const images = await Promise.all(
      cards.map((c) => {
        const url = resolveCardImageUrl(c);
        return url ? loadImage(url) : Promise.resolve(null);
      }),
    );

    const n = Math.max(cards.length, 1);
    const gap = 32;
    const cardW = (W - 128 - gap * (n - 1)) / n;
    const cardH = 360;
    const top = 210;

    cards.forEach((c, i) => {
      const x = 64 + i * (cardW + gap);
      ctx.save();
      roundRect(ctx, x, top, cardW, cardH, 22);
      ctx.clip();
      const img = images[i];
      if (img) {
        drawCover(ctx, img, x, top, cardW, cardH);
      } else {
        const ph = ctx.createLinearGradient(x, top, x, top + cardH);
        ph.addColorStop(0, '#1c3026');
        ph.addColorStop(1, '#122018');
        ctx.fillStyle = ph;
        ctx.fillRect(x, top, cardW, cardH);
      }
      const shade = ctx.createLinearGradient(x, top + cardH * 0.4, x, top + cardH);
      shade.addColorStop(0, 'rgba(7, 16, 12, 0)');
      shade.addColorStop(1, 'rgba(7, 16, 12, 0.92)');
      ctx.fillStyle = shade;
      ctx.fillRect(x, top, cardW, cardH);

      ctx.fillStyle = RARITY_COLOR[c.rarity] ?? '#b7cfc0';
      ctx.font = '600 20px Outfit, system-ui, sans-serif';
      ctx.fillText((RARITY_LABEL[c.rarity] ?? c.rarity).toUpperCase(), x + 24, top + cardH - 78);
      ctx.fillStyle = '#eef5f0';
      ctx.font = '700 32px Outfit, system-ui, sans-serif';
      ctx.fillText(fitText(ctx, c.name, cardW - 48), x + 24, top + cardH - 40);
      ctx.fillStyle = '#b7cfc0';
      ctx.font = '400 20px Outfit, system-ui, sans-serif';
      ctx.fillText(
        fitText(ctx, `${c.district} · ${c.distanceKm} km`, cardW - 48),
        x + 24,
        top + cardH - 14,
      );
      ctx.restore();

      ctx.save();
      roundRect(ctx, x, top, cardW, cardH, 22);
      ctx.lineWidth = 3;
      ctx.strokeStyle = RARITY_COLOR[c.rarity] ?? '#b7cfc0';
      ctx.globalAlpha = 0.7;
      ctx.stroke();
      ctx.restore();
    });

    ctx.fillStyle = '#8fa898';
    ctx.font = '400 22px Outfit, system-ui, sans-serif';
    ctx.fillText('hikeseeker.vercel.app', 64, H - 26);

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
  } catch {
    return null;
  }
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy copy
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Share via the native share sheet (with the PNG when the browser supports
 * sharing files), otherwise copy the text summary to the clipboard.
 */
export async function shareDraw(
  date: string,
  cards: HikeCard[],
): Promise<ShareOutcome> {
  const text = buildShareText(date, cards);
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };

  if (typeof nav.share === 'function') {
    let payload: ShareData = { title: 'HikeSeeker', text };
    const blob = await renderShareImage(date, cards);
    if (blob) {
      const file = new File([blob], `hikeseeker-${date}.png`, {
        type: 'image/png',
      });
      if (nav.canShare?.({ files: [file] })) {
        payload = { title: 'HikeSeeker', text, files: [file] };
      }
    }
    try {
      await nav.share(payload);
      return 'shared';
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
      // fall back to clipboard
    }
  }

  return (await copyText(text)) ? 'copied' : 'failed';
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
