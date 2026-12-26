# Card details

Tapping a revealed trail card opens a dialog with the hike's rarity, district, difficulty, distance, blurb, a Google Maps embed and an "Open in Google Maps" link.

## Sub-features

- `detail-open-result` opens details from a card in the finished draw row.
- `detail-open-ritual` opens details from the revealed card during the ritual.
- `detail-open-catalog` opens details from a catalog card.
- `detail-close` closes the dialog with `Close`, the header close button, or Escape/overlay click.

## How to get to it (user POV)

- After the draw, tap one of today's cards.
- During the ritual, tap the revealed card.
- On Catalog, tap any trail card.

## Driving it with verify-web

Preconditions:

- The instance is healthy. For the draw row, finish the daily draw first (see `daily-draw.md`).

- **Open from catalog.** Go to Catalog. Run `$V browser click 'nav[aria-label=Main] button:nth-of-type(3)'`, then `$V browser click '[role=button][aria-label^="Broga Hill"]'`. A `[role=dialog]` labelled by `#hs-modal-title` appears with `Broga Hill`.
- **Open from ritual.** During the ritual, after the card is revealed, run `$V browser click '.hs-flip__front [role=button]'`. The dialog shows that card's name.
- **Inspect.** Run `$V browser text '[role=dialog]'` and `$V browser screenshot card-details-open`. The text includes rarity, district, difficulty, distance, the blurb, `Open in Google Maps` and `Close`.
- **Close.** Run `$V browser click '[role=dialog] button[aria-label=Close]'`. `$V browser eval "!!document.querySelector('[role=dialog]')"` returns `false`.

## Gotchas

- A card is only clickable for details once revealed (`phase === 'revealed'`).
- The Maps iframe may be blank without network access; judge by the dialog text, not the map tiles.
- Clicking the card during the ritual can also be swallowed while the mosaic is still clearing.
