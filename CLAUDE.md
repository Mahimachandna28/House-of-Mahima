# House of Mahima

Website for the artist Mahima Chandna. Live at https://house-of-mahima.vercel.app.
Vercel deploys automatically on every push to `main`.

## Git rules (always follow)

- Commit as the repository's configured user: `Mahimachandna28 <mahimachandna28@gmail.com>`.
- Never change the Git author or committer, and never use Claude or Anthropic as the author.
- Do not add `Co-Authored-By` or `Claude-Session` lines to commit messages.
- Push straight to `main` (that is how the site goes live).

## How the site is built

- Vite, plain JavaScript, no framework. Pages: `index.html` (home), `gallery.html` (3D walk-through),
  `about.html`, `shop.html` (originals and commissions), `contact.html`, `account.html`.
- Shared header/footer are partials in `src/partials/`, injected by a small plugin in `vite.config.js`
  (`<!-- partial:name -->`).
- `npm run dev` for a local preview, `npm run build` to check the build.

## Key files

- `src/artworks.js`: the 10 paintings, artist details, About text, commissions and FAQs.
  Titles, sizes (inches, written width × height so "See it on your wall" is true to size) and mediums come from Mahima's
  Instagram captions. Each painting has a short `story`, shown in the detail view. Still missing: prices, years, and the size
  and medium of Puffing Billy and the Mandala Plate. The Divine King is sold; Blooming Wings was a commission.
- `src/site.js`: page logic for the non-gallery pages.
- `src/deck.js`: the home page "From the collection" carousel. It moves continuously along a wide curve on laptops. Visitors can swipe it with the mouse, trackpad or touch, and it stops while the cursor rests on a painting. On phones, each painting rests still for 2 seconds.
- Home hero (`index.html`, styles under "Home hero: an editorial opening" in `site.css`, motion in `src/hero.js`):
  the name set in three lines (House / — *of* / *Mahima*) beside the real studio photo (`hero-studio-crop.jpg`) in a framed
  panel with a plate behind it and a caption. Entrance: `html.hero-intro` (set in the head unless reduced motion) hides it,
  `revealHero()` adds `.hero-in` once the photo is ready (the splash calls it when the curtain clears); the lines rise from
  a mask, text and buttons follow, the photo unveils from the bottom. `heroMotion()` adds pointer and scroll depth.
- Type: Cormorant Garamond (headings, 300–600) and Manrope (body, navigation) on every page (`src/fonts.js`).
- `src/splash.js` and `src/styles/splash.css`: the opening animation (name, curtain, then the hero entrance). It plays only when a visitor arrives from outside the site, once per visit; Home, the logo and
  the gallery's "Back to the website" go straight to the home page.
- `src/gallery.js`, `lighting.js`, `entrance.js`, `crest.js`: the Three.js gallery. It is a curved hall,
  lit for night only, with a "Back to the home page" sign at the top left.
- `src/shortlist.js` and `src/partials/shortlist.html`: the ♡ shortlist. Visitors save paintings (shop cards, home grid, detail view, 3D gallery),
  see them in a drawer from the header heart, and send the list to Mahima on WhatsApp. Kept in the browser (localStorage).
- `?work=<id>` on any page opens that painting (e.g. `/shop?work=adiyogi`); the shortlist message uses these links.
- `events` in `src/artworks.js` and `src/events.js`: the home page "Workshops & events" section (photos and videos in `public/events/`,
  full-screen view). Hidden until an event is listed. Mahima removed the Instagram strip that used to be there.
- Shop: every painting is in one grid; sold ones say "Sold" with "Ask about prints" (Mahima didn't want a separate sold section).
- Shop "Original paintings": the shop page opens on it (Mahima removed the "Bring a painting home" intro and the line under the heading); centred editorial heading (`.collection-head`, the page's h1). A "← Back to the collection" link at its top left goes to the home page's "From the collection" (`index.html#works`). Warmer cream background on this section (`.shop-top`). `src/unfold.js` makes the grid unfold: when the page opens the real
  painting cards gather into a 3D ring that turns 3 full rounds (about 9 s), then drifts slowly with a "Scroll to open the collection"
  hint. It opens only when the visitor scrolls down (wheel, swipe, keys, scrollbar) or taps the ring: that first scroll is held while the
  cards glide into the grid, then the page scrolls normally. Mahima asked for the rounds and for opening on scroll, not on its own.
  Once per page view, after all ten paintings have loaded (over 5 s: the grid just appears). Skipped for reduced motion, `?work=` links and other `#` targets.
  The grid uses lighter copies of the paintings (`public/artworks/grid/*.webp`, 800px, widths in `src/grid-images.js`;
  regenerate both when a painting is added or replaced); the detail view keeps the full images. The home page's
  "See what's available →" links to `shop.html#originals`. Mahima's reference was a ring-to-spread card animation, asked to be
  calmer: keep it elegant, with the paintings (not their backs) facing the visitor.
- Accounts: `src/auth.js` (popup, `requireLogin(reason)`, sign-up/log-in form) and `src/styles/auth.css`; `account.html` is the account page.
  The ♡ save, "Enquire to buy", commission buttons and the enquiry form ask visitors to sign up or log in first.
  Server side is Vercel functions in `api/` (`api/_lib/core.js` shared; each file does `export default methods({ POST })`):
  `auth/signup`, `auth/login`, `auth/logout`, `auth/me`, `shortlist`, `enquiries`. MongoDB database `house-of-mahima`
  (collections `users`, `enquiries`), passwords hashed with scrypt, signed HttpOnly session cookie.
  Needs `MONGODB_URI` in Vercel (optional `SESSION_SECRET`). Without it the API answers 503 and the site skips all login prompts.
  `npm run dev` also serves `api/` (plugin in `vite.config.js`); run it with `MONGODB_URI=mongodb://localhost:27017`.
- `public/og/`: link-preview images (1200×630) for WhatsApp, Instagram and others; every page has Open Graph tags pointing at them.
- `src/styles/site.css` and `src/styles/gallery.css`: styles.
- `public/images/`: photos of the paintings, with `hero-studio-crop.jpg` as the home page photo (the roof is cropped off).

## Contact details used on the site

- WhatsApp enquiries go to `https://wa.me/917489193158?text=...` (phone +91 74891 93158).
- Instagram: @mahima.chandna.

## Preferences learned so far

- Mahima's taste is calm and elegant. She turned down the brushstroke reveal, paint specks and gold thread on the home page. She later asked for a premium,
  editorial art-gallery look for the home hero (done): keep effects refined and subtle, never busy.
- Keep the beige and espresso palette, serif titles, and the light-brown and dark-brown alternating sections.
- Respect `prefers-reduced-motion`. Test on a laptop and a phone before pushing.

- Wordmark ("House of Mahima" in header/footer, `.logo`): Cinzel capitals, letter-spaced, with the "of" in Pinyon Script (the splash's script) in #8a5a36 (#d6a57c on dark). Fonts load in `src/fonts.js`.
