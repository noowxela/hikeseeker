# HikeSeeker verification map

This directory is the maintained source for verifying the user-facing behaviour of HikeSeeker. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- Launch an isolated instance with `.cursor/skills/verify-hikeseeker/scripts/verify-web.cjs launch` (production build served by `vite preview`, default port 4611).
- Run `verify-web.cjs doctor` and require `"ok": true`.
- No `.env.local`: the app runs signed-out guest mode ("Firebase not configured", nav label `Guest`). This is the stand-in for signed-in Firebase flows.
- The catalog `src/data/selangor-hikes.json` has 26 hikes. Today's draw is 3 unique hikes, fixed per Asia/Kuala_Lumpur date.
- Never drive an instance that this verification run did not start.

## Driving conventions

- Start every recipe from a freshly opened page (`browser goto /`) unless its preconditions say otherwise.
- Prefer aria-labels and the handles listed in each file over DOM position.
- Treat every command as literal. `V` means `.cursor/skills/verify-hikeseeker/scripts/verify-web.cjs`.
- Pages are switched with the header nav, not URLs.
- Do not remove proof artifacts during cleanup.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- UI proof includes a screenshot with the HikeSeeker header visible, plus the visible text (`browser text`).
- Record the feature ID and entry point used with every artifact.
- Report an unreachable path with the attempted command and the unmet precondition. Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behaviour. It then uses exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify-web`, `Gotchas`.

## Features

- [Daily draw](./daily-draw.md) covers drawing today's 3 cards through the one-by-one flip ritual, replaying, and what a reload does in guest mode.
- [Card details](./card-details.md) covers opening a card's detail dialog with trail info and the map, and closing it.
- [Catalog search and filter](./catalog.md) covers browsing all hikes, searching by name or district, filtering by rarity, and the empty state.
- [Collection (guest)](./collection.md) covers the guest collection stored on this device.
- [Social preview](./og-preview.md) covers Open Graph / Twitter Card tags and the 1200×630 preview image.
- [Share today's draw](./share-draw.md) covers the share and save-image actions after a completed daily draw.
