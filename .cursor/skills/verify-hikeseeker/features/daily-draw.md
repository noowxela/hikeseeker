# Daily draw

The Today page lets a visitor reveal today's 3 unique Selangor trail cards one by one (flip, mosaic clears, next card) and see the three cards together afterwards. Signed-in users save the draw; signed-out visitors get a preview that is not saved.

## Sub-features

- `draw-start` starts the ritual from `Preview today's draw` (signed out) or `Draw today's 3 cards` (signed in).
- `draw-flip` flips the face-down card and shows the trail after the mosaic clears.
- `draw-next` moves to the next card with `Next card`, and finishes with `Done` on card 3.
- `draw-result` shows the 3 revealed cards in a row with `Replay reveal`.
- `draw-replay` replays the ritual for the same 3 cards.
- `draw-reload` (signed out, `main`): reloading clears the preview and shows "No cards yet" again.

## How to get to it (user POV)

- Open the app; it starts on `Today`.
- From Collection or Catalog, choose `Today` in the header.

## Driving it with verify-web

Preconditions:

- The verification instance is healthy (`doctor` ok) and signed out.
- `$V browser goto /` shows `Today's trail cards` and `No cards yet`.

- **Before.** Capture the empty state. Run `$V browser screenshot daily-draw-01-before`. The page shows `Preview today's draw`.
- **Start.** Choose `Preview today's draw`. Run `$V browser click '.hs-actions button.hs-btn--primary'`. `.hs-ritual__progress` reads `CARD 1 OF 3` and a face-down card shows `Tap to flip`.
- **Flip.** Tap the card back. Run `$V browser click 'button.hs-flip__back'`, wait about 3 s for the flip and mosaic. The card front shows a trail name and `.hs-ritual__actions` shows `Next card`. Run `$V browser screenshot daily-draw-02-card1-revealed`.
- **Next.** Choose `Next card`. Run `$V browser click '.hs-ritual__actions button.hs-btn--primary'`. Progress reads `CARD 2 OF 3`. Repeat flip + next; on card 3 the button reads `Done`. Screenshot each revealed card.
- **Finish.** Choose `Done`. Run `$V browser click '.hs-ritual__actions button.hs-btn--primary'`. The ritual closes and `.hs-card-row` shows 3 cards, with `Preview only - sign in to collect` and `Replay reveal`. Run `$V browser text main` and `$V browser screenshot daily-draw-05-done`. The 3 names are distinct and exist in the catalog.
- **Replay.** Choose `Replay reveal`. Run `$V browser click` on the button whose text is `Replay reveal` (find it with `$V browser aria main`). Progress reads `CARD 1 OF 3` again.
- **Reload (signed out).** Run `$V browser eval "location.reload()"`, wait 2 s, `$V browser text main`. On `main` the preview is gone (`No cards yet`). If guest mode (open PR "Guest mode, share today's draw") is merged, the same 3 cards stay and the button reads `Drawn for today`; update this step then.

## Gotchas

- The flip and mosaic take a few seconds; `Next card` only appears at phase `revealed`. Wait for it instead of a fixed short sleep.
- `button.hs-btn--primary` also matches the disabled `Sign in with Google`; scope to `.hs-actions`.
- Card names change every KL day. Assert count and uniqueness, not specific names.
- Some cards have no photo and show an emoji fallback (documented in `docs/photo-credits.md`); that is not a failure.
- Saving the draw, "Drawn for today" after reload, and Collection updates need Google sign-in + Firebase, which this stand-in cannot reach.
