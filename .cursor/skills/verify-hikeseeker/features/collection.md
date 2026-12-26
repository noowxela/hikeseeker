# Collection (signed out)

Collection shows the cards a user has unlocked through daily draws. Signed-out visitors see a locked state asking them to sign in with Google.

## Sub-features

- `collection-locked` shows "Collection locked" and a disabled `Sign in with Google` when Firebase is not configured.
- `collection-owned` (signed in, or guest mode if merged) shows "N/26 cards owned" and the owned cards.

## How to get to it (user POV)

- Choose `Collection` in the header.

## Driving it with verify-web

Preconditions:

- The instance is healthy and signed out (no Firebase config).

- **Open.** Run `$V browser goto /` then `$V browser click 'nav[aria-label=Main] button:nth-of-type(2)'`. The heading is `Your collection`.
- **Locked state.** Run `$V browser text main` and `$V browser screenshot collection-signed-out`. On `main` the text includes `Collection locked`.
- **Owned state.** Needs Google sign-in and Firebase, or guest mode. Not reachable in the signed-out stand-in; report it as unverified.

## Gotchas

- If guest mode (open PR "Guest mode, share today's draw") is merged, signed-out visitors see their local guest collection instead of the locked state; update this file then.
- The sign-in button is disabled while "Firebase not configured" is shown; a disabled button is expected, not a bug.
