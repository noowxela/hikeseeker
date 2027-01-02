# Share today's draw

After today's 3 cards are revealed, Today shows **Share today's draw** and **Save image**. Share opens the native share sheet with a generated 1200×630 PNG when the browser can share files; otherwise it copies a text summary (cards, district, rarity, link) and shows a toast. Save image downloads the PNG. Both guests and signed-in users can share.

## Sub-features

- `share-hidden-before-draw` keeps the share actions off Today until a draw is complete.
- `share-after-reveal` shows `Share today's draw` and `Save image` after the ritual (or on reload when today is already drawn).
- `share-clipboard-fallback` copies the text summary and toasts `Copied today's draw to clipboard` when `navigator.share` is unavailable.
- `share-save-png` downloads `hikeseeker-YYYY-MM-DD.png` at 1200×630.

## How to get to it (user POV)

- Open the app on `Today`, draw today's 3 cards, finish the ritual, then use the share actions in the action row.

## Driving it with verify-web

Preconditions:

- The verification instance is healthy (`doctor` ok) and signed out (guest mode).
- Complete the daily draw recipe in [daily-draw.md](./daily-draw.md) so `.hs-card-row` shows 3 cards.

- **Before draw.** `$V browser goto /` on a fresh guest. `$V browser text main` must not include `Share today's draw`.
- **After reveal.** Finish the ritual. `$V browser aria main` lists `Share today's draw` and `Save image`. `$V browser screenshot share-draw-01-actions`.
- **Clipboard fallback.** Headless Chrome typically has no share sheet. Click `[data-testid=share-today]`. `$V browser text .hs-toast` should read `Copied today's draw to clipboard`. Confirm the clipboard with `$V browser eval "navigator.clipboard.readText()"` (grant clipboard permission if needed) and check it contains the three card names, districts, rarities, and `https://hikeseeker.vercel.app/`.
- **Save PNG.** Click `[data-testid=save-share-image]`. `$V browser downloads` lists `hikeseeker-YYYY-MM-DD.png`. Copy that file into the evidence dir and confirm 1200×630 with `file`.
- **Reload.** Reload the page. The same 3 cards stay, and both share actions are still present.

## Gotchas

- Share and Save image are hidden during the flip ritual (`inRitual`).
- Canvas image generation can take a few seconds while trail photos load.
- Native `navigator.share` with files is usually unavailable in headless Chrome; the clipboard fallback is the path this stand-in can prove.
- Signed-in Firestore draws are not reachable without Firebase credentials; guest mode is enough to prove the share UI.
