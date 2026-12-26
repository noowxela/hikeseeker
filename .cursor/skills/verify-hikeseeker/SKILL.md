---
name: verify-hikeseeker
description: Launch HikeSeeker (noowxela/hikeseeker, Vite + React daily Selangor trail-card app) on an isolated port and drive it like a user in headless Chrome to prove a change works. Use after editing src/, index.html or the catalog JSON, before claiming a HikeSeeker change is done, or when asked to verify the daily draw, catalog, collection or card details.
---

# Verify hikeseeker

HikeSeeker is a static Vite + React + TypeScript single-page app. Pages are **in-app state, not routes**: the header nav `Main` has three buttons, `Today`, `Collection`, `Catalog`. Signed-in users save draws to Firestore through Firebase Auth (Google). Without `VITE_FIREBASE_*` the app runs signed-out **guest mode**: the nav shows "Guest" and "Firebase not configured", sign-in buttons are disabled, and guests can draw today's 3 cards, keep them in `localStorage` (`hikeseeker.guest.v1`), and see them on Collection. A reload keeps the same day's guest draw.

All commands run from the repo root. The driver is `.cursor/skills/verify-hikeseeker/scripts/verify-web.cjs` (Node 22+, no npm install beyond the repo's own `npm ci`; browser commands need Chrome, override with `CHROME=/path/to/chrome`). Run it with no arguments to list its commands. Settings (port, build, serve command, base path) are in `.cursor/skills/verify-hikeseeker/verify.config.json`.

```bash
V=.cursor/skills/verify-hikeseeker/scripts/verify-web.cjs
```

Read `features/README.md` first, then the feature file for the behaviour you are proving.

## Launch

```bash
$V launch --port 4611 --evidence /tmp/verify-hikeseeker-evidence
```

- Runs `npm run build` (`tsc -b && vite build`), then starts `vite preview` on `127.0.0.1:<port>` detached. Ready means `GET /` returns 200 and the HTML contains `HikeSeeker`.
- Do not create `.env.local`. With no Firebase config the app is in the signed-out stand-in mode, which is what this skill verifies. Never put real Firebase keys or a Maps key in the repo.
- Options: `--port` (default 4611), `--evidence` (default `/tmp/verify-hikeseeker-evidence`), `--no-build` (reuse `dist/`).
- State (pids, port, evidence dir, HEAD at launch) is written to `${VERIFY_STATE:-/tmp/verify-hikeseeker-state.json}`. For a parallel run give each run its own `VERIFY_STATE`, port and evidence dir.
- `launch` refuses a port that already answers HTTP and a second launch while the state file's instance is alive. Do not drive `npm run dev` servers someone else started.

## Doctor

```bash
$V doctor
```

Read-only. Prints JSON and exits non-zero when the instance is not worth driving. Checks: server pid alive; `GET /` is 200 with `HikeSeeker`; the port is owned by our server (`ss`); HEAD at launch vs HEAD now (preview serves the build made at launch, so relaunch after code changes). Run it first whenever something looks off.

## Drive

```bash
$V browser goto /                                   # open the app (waits for .hs-nav)
$V browser click 'nav[aria-label=Main] button:nth-of-type(3)'   # Catalog (1 Today, 2 Collection, 3 Catalog)
$V browser click 'button.hs-flip__back'             # flip the current ritual card
$V browser fill 'input[aria-label="Search catalog"]' 'broga'
$V browser select 'select[aria-label="Filter by rarity"]' 'rare'
$V browser press Escape
$V browser text [SELECTOR]                          # visible text (default body)
$V browser aria [SELECTOR]                          # roles/tags + accessible names, pressed/current/disabled state
$V browser eval "location.href"
$V browser screenshot NAME                          # -> <evidence>/NAME.png
$V browser console                                  # console errors / uncaught exceptions recorded so far
```

Stable handles: nav `nav[aria-label=Main] button` with `aria-current=page` on the active one; draw button `.hs-actions button.hs-btn--primary` (label `Draw today's 3 cards` in guest mode); guest CTA `Try as Guest` on Today before the first draw; ritual progress `.hs-ritual__progress` ("CARD 1 OF 3"); card back `button.hs-flip__back` (aria-label "Card back - tap to reveal …"); continue button `.hs-ritual__actions button.hs-btn--primary` (`Next card` / `Done`); any card `[role=button][aria-label$="Open details"]`; detail dialog `[role=dialog]` with close `button[aria-label=Close]`; catalog search `input[aria-label="Search catalog"]`, rarity `select[aria-label="Filter by rarity"]`, count `.hs-count`.

Prefer clicking real buttons over setting state. Use `aria` to find the accessible name before clicking.

## Evidence

```bash
$V evidence daily-draw-cards.txt "$($V browser text main)"
some-command | $V evidence transcript.txt
```

- Evidence goes to the `--evidence` directory (default `/tmp/verify-hikeseeker-evidence`), outside the run dir, so cleanup keeps it. `cleanup` also copies recorded console errors there as `console-errors.jsonl`.
- Proof standard: exercise the real user path (click the draw button, flip cards), capture the action and the resulting state (screenshot before + after, plus visible text), and name artifacts with the feature id, e.g. `daily-draw-01-before.png`, `daily-draw-05-done.png`.
- Today's draw is deterministic per Asia/Kuala_Lumpur date (`drawForDate`), so the three card names can be recomputed, but they change every KL day. Assert "3 unique cards from the catalog", not fixed names.
- **Stand-in:** signed-in flows (saving a draw to Firestore, merging a guest collection on Google sign-in, Collection backed by the cloud) need Firebase credentials and a Google account, which are not available on the verification machine. They stay unverified until run with real credentials; say so when reporting. Guest draw, guest Collection, catalog, card details, and OG tags in the built HTML are fully verifiable.
- The detail dialog embeds Google Maps; offline or blocked network leaves the map frame blank. The dialog text and stats still prove it opened.

## Cleanup

```bash
$V cleanup
```

Stops only the Chrome and preview-server processes recorded by this run's `launch` (plus their children), deletes the run dir under `/tmp`, removes the state file, and reports whether anything is still alive or listening. It never deletes the evidence directory and lists the evidence files that remain. Never kill processes by name (`pkill chrome`, `pkill vite`): other runs or agents share the machine.

## Helpers

- `.cursor/skills/verify-hikeseeker/scripts/verify-web.cjs` — executable Node script, the only helper. Commands: `launch`, `doctor`, `browser <goto|eval|click|click-at|fill|select|press|text|aria|screenshot|upload|downloads|console|viewport>`, `http`, `evidence`, `cleanup`, `status`.
- `.cursor/skills/verify-hikeseeker/verify.config.json` — app name, default port, build and serve commands, base path, ready check.
