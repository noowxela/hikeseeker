# Social preview

Shared links to HikeSeeker should unfurl with a title, description, and a 1200×630 trail-card image. The Vite SPA serves those tags from `index.html`; crawlers do not execute the React app.

## Sub-features

- `og-tags` includes `og:title`, `og:description`, `og:image`, `og:url`, `og:type`.
- `twitter-tags` includes `twitter:card=summary_large_image`, title, description, and image.
- `og-image` is a real PNG at `/og-image.png` sized 1200×630.

## How to get to it (user POV)

- Paste `https://hikeseeker.vercel.app/` into a chat or social composer and look at the link preview.

## Driving it with verify-web

Preconditions:

- The instance is healthy.

- **HTML tags.** Run `$V http /` (or `curl -s http://127.0.0.1:4611/`) and confirm the response includes `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `twitter:card`, `twitter:title`, `twitter:description`, and `twitter:image`.
- **Image.** Run `curl -sI http://127.0.0.1:4611/og-image.png`. Expect `200` and `content-type` containing `image/png`. Confirm dimensions with `file public/og-image.png` (`1200 x 630`).
- **Screenshot.** Open `/og-image.png` in the browser and `$V browser screenshot og-preview-image`.

## Gotchas

- Pages are in-app state, not routes, so there is one site-wide preview. Per-card Open Graph URLs are out of scope.
- `vercel.json` rewrites unknown paths to `index.html`. `/og-image.png` must exist as a real file in `public/` or crawlers receive HTML instead of the image.
