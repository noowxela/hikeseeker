# Collection (guest)

Collection shows the cards a visitor has unlocked through daily draws. In guest mode those cards live in this browser; the page is open without sign-in and invites Google sign-in to back up the collection.

## Sub-features

- `collection-empty` shows `Trail bag is empty` when the guest has not drawn yet.
- `collection-owned` shows `N/26 cards owned · guest, saved on this device` and the owned cards after a guest draw.
- `collection-signin-prompt` shows the guest banner with `Sign in with Google` (disabled when Firebase is not configured).

## How to get to it (user POV)

- Choose `Collection` in the header.

## Driving it with verify-web

Preconditions:

- The instance is healthy and signed out (no Firebase config).

- **Open empty.** Clear guest storage if needed (`$V browser eval "localStorage.removeItem('hikeseeker.guest.v1')"`), then `$V browser goto /` and `$V browser click 'nav[aria-label=Main] button:nth-of-type(2)'`. The heading is `Your collection`. Run `$V browser text main` and `$V browser screenshot collection-guest-empty`. The text includes `Trail bag is empty` and `Guest mode`.
- **Owned after draw.** Finish today's guest draw (see `daily-draw.md`), then open Collection. Run `$V browser text main` and `$V browser screenshot collection-guest-owned`. The progress reads `3/26` and three owned cards are shown.
- **Cloud collection.** Needs Google sign-in and Firebase. Not reachable in the signed-out stand-in; report it as unverified.

## Gotchas

- Guest owned cards come from `localStorage` key `hikeseeker.guest.v1`. A previous draw in the same browser profile will make Collection non-empty.
- The sign-in button is disabled while "Firebase not configured" is shown; a disabled button is expected, not a bug.
