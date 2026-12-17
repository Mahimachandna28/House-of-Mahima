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
  `about.html`, `shop.html` (originals and commissions), `contact.html`.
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
- `src/splash.js` and `src/styles/splash.css`: the opening animation (name, curtain, then the hero
  letters fade in).
- `src/gallery.js`, `lighting.js`, `entrance.js`, `crest.js`: the Three.js gallery. It is a curved hall,
  lit for night only, with a "Back to the home page" sign at the top left.
- `src/shortlist.js` and `src/partials/shortlist.html`: the ♡ shortlist. Visitors save paintings (shop cards, home grid, detail view, 3D gallery),
  see them in a drawer from the header heart, and send the list to Mahima on WhatsApp. Kept in the browser (localStorage).
- `?work=<id>` on any page opens that painting (e.g. `/shop?work=adiyogi`); the shortlist message uses these links.
- `events` in `src/artworks.js` and `src/events.js`: the home page "Workshops & events" section (photos and videos in `public/events/`,
  full-screen view). Hidden until an event is listed. Mahima removed the Instagram strip that used to be there.
- Shop: every painting is in one grid; sold ones say "Sold" with "Ask about prints" (Mahima didn't want a separate sold section).
- `public/og/`: link-preview images (1200×630) for WhatsApp, Instagram and others; every page has Open Graph tags pointing at them.
- `src/styles/site.css` and `src/styles/gallery.css`: styles.
- `public/images/`: photos of the paintings, with `hero-studio-crop.jpg` as the home page photo (the roof is cropped off).

## Contact details used on the site

- WhatsApp enquiries go to `https://wa.me/917489193158?text=...` (phone +91 74891 93158).
- Instagram: @mahima.chandna.

## Preferences learned so far

- Mahima's taste is calm and elegant. She turned down a heavier "luxury" redesign, and also the brushstroke reveal, paint specks and gold thread on the home page.
- Keep the beige and espresso palette, serif titles, and the light-brown and dark-brown alternating sections.
- Respect `prefers-reduced-motion`. Test on a laptop and a phone before pushing.
