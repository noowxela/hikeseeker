# Catalog search and filter

Catalog lists every Selangor hike and lets anyone, signed in or not, narrow it by name or district text and by rarity, with a count and an empty state.

## Sub-features

- `catalog-list` shows all hikes and "26 shown".
- `catalog-search` filters by name or district as the user types.
- `catalog-rarity` filters by rarity.
- `catalog-empty` shows "No matching trails" when nothing matches.
- `catalog-open` opens card details from a result.

## How to get to it (user POV)

- Choose `Catalog` in the header.

## Driving it with verify-web

Preconditions:

- The instance is healthy.

- **Open.** Run `$V browser goto /` then `$V browser click 'nav[aria-label=Main] button:nth-of-type(3)'`. The heading is `Catalog` and `.hs-count` reads `26 shown`.
- **Search.** Run `$V browser fill 'input[aria-label="Search catalog"]' 'broga'`. `.hs-count` reads `2 shown` and the results include `Broga Hill`. Run `$V browser screenshot catalog-search-broga`.
- **Rarity.** Clear the search (`$V browser fill 'input[aria-label="Search catalog"]' ''`), then `$V browser select 'select[aria-label="Filter by rarity"]' 'legendary'`. Every visible card is legendary.
- **Empty.** Run `$V browser fill 'input[aria-label="Search catalog"]' 'zzzz'`. The page shows `No matching trails`.

## Gotchas

- The count depends on the catalog size; if hikes are added, update "26".
- `fill` replaces the field content (it selects all first), so it also clears a previous query when given an empty string only if the field handles Backspace; otherwise reload the page.
- Search matches name or district, case-insensitively.
