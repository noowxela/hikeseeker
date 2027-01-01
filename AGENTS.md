# HikeSeeker agent notes

Vite + React + TypeScript daily trail-card app. Firebase Auth/Firestore are optional: without `VITE_FIREBASE_*` the app runs signed-out.

Before claiming a UI change is done, prove it with `.cursor/skills/verify-hikeseeker/SKILL.md` (launch on port 4611, doctor, drive a mapped feature, keep evidence in `/tmp/verify-hikeseeker-evidence/`, cleanup).

| Rule | Enforced by |
| --- | --- |
| Never commit `.env*` (except `.env.example`) or API keys / private keys / tokens | `npm run check:repo` (`scripts/check-repo.mjs`), run in CI |
| Every catalog `imageUrl` in `src/data/selangor-hikes.json` points at an existing file in `public/`; ids are unique | `npm run check:repo`, run in CI |
| Types check and the production build succeeds | `npm run build` (`tsc -b && vite build`), run in CI |
| Lint passes | `npm run lint` (oxlint), run in CI |
| The "today" date is the Asia/Kuala_Lumpur calendar date | Use `klToday()` from `src/lib/klDate.ts` (review only; not machine-checked) |
| Signed-in Firebase flows are not verified by the local verification stand-in | Say so in the PR when a change touches them (review only) |
| Guest storage parse/merge stays covered by unit tests | `npm test` (`tests/guestStore.test.ts`) |
