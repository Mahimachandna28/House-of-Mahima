# House of Mahima

*Works by Mahima*: the website of artist Mahima Chandna, with a walk-through 3D exhibition.

| Page | What's there |
|---|---|
| **Home** (`index.html`) | Spotlit hero, artist statement, selected works, gallery invitation, commissions teaser |
| **The Gallery** (`gallery.html`) | 3D exhibition: step through the doors, walk a curved hall, click a painting to zoom in |
| **About** (`about.html`) | Bio, story, artist statement |
| **Shop & Commissions** (`shop.html`) | Originals with prices, sold works, prints, how commissions work, enquiry form |
| **Contact** (`contact.html`) | Contact form, email, Instagram, FAQs |
| **Your account** (`account.html`) | Sign up / log in, saved paintings and past enquiries |

Clicking any artwork, on any page, opens a zoomable detail view, with **See it on your wall**:
the painting shown at true size in its real frame in a living room, bedroom, study or entryway
(the wall colour can be changed), or on a photo of the visitor's own wall, which never leaves their device.

Visitors can tap ♡ on any painting to build a **shortlist**, then send it to Mahima on WhatsApp in one message.
Saving a painting, enquiring to buy one or commissioning one first asks the visitor to sign up or log in
(a small popup). Accounts, saved paintings and enquiries are stored in MongoDB through the functions in `api/`.
Accounts switch on once `MONGODB_URI` is set in Vercel; without it the site works as before, with no login.

Every page has a proper
link preview when shared (images in `public/og/`).

The 3D gallery opens on a sandstone facade with the House of Mahima crest. Carved doors swing open
into a curved hall with a polished floor, mouldings, velvet ropes and benches. The gallery is
always shown at night: a starry sky, glowing lanterns and jali windows, and spotlit paintings.

## Tech stack

| Part | Tool |
|---|---|
| 3D gallery | [Three.js](https://threejs.org) (WebGL) |
| Build / dev server | [Vite](https://vite.dev) |
| Fonts | Cormorant Garamond + Inter (self-hosted via Fontsource) |
| Language | Plain JavaScript + CSS, no framework needed |
| Pages | Vite multi-page build; shared header/footer in `src/partials/` |
| Accounts | Vercel functions in `api/` + MongoDB (`MONGODB_URI`, optional `SESSION_SECRET`) |
| Hosting | Vercel |

## Run it locally

```bash
npm install
npm run dev        # opens http://localhost:5173
MONGODB_URI=mongodb://localhost:27017 npm run dev   # with accounts, against a local MongoDB
npm run build      # production build → dist/
npm run preview    # preview the production build
```

## Adding or changing artwork ✏️

1. Put the image in `public/artworks/` (JPG or WebP; about 2000px on the long side is ideal).
2. Open `src/artworks.js` and add or edit an entry:

```js
{
  image: 'artworks/my-new-painting.jpg',
  title: 'My New Painting',
  year: 2026,
  medium: 'Oil on canvas',
  size: '60 × 80 cm',
  description: 'A sentence or two about the piece.',
  available: true,   // false shows "In a private collection"
},
```

The hall grows automatically to fit the number of works. Paintings alternate between the left and
right walls in the order they appear in the list. Add `price: '₹20,000'` to show a price in the shop,
and `featured: true` to show a work on the home page.

The same file holds the rest of the site's words: `artist` (email, Instagram, city), `about`
(bio and statement), `prints`, `commissions` and `faqs`. Put a photo of Mahima at
`public/images/mahima.jpg` and the About page uses it automatically.

### Where enquiries go: WhatsApp

The contact and shop enquiry forms open WhatsApp (the app on phones, WhatsApp Web or the desktop
app on computers) with the visitor's enquiry written out to `artist.whatsapp`. The visitor taps
send once and it arrives as a normal WhatsApp chat. To change the number, edit `whatsapp`
(country code + number, digits only) and `phone` (how it's shown) in `src/artworks.js`.

## Controls

| | Desktop | Phone / tablet |
|---|---|---|
| Look around | drag | drag |
| Walk | W A S D / ↑ ↓, scroll wheel, or click the floor | tap the floor |
| Turn | ← → | drag |
| View a painting | click it | tap it |
| Zoom in detail view | scroll, double-click, + / − | pinch, double-tap |
| Next / previous work | → / ← in the detail view, or the ‹ › tour buttons | ‹ › buttons |

## Project layout

```
index.html            home page
about.html, shop.html, contact.html
gallery.html          the 3D exhibition page
src/site.js           website pages: menu, artwork grids, shop, forms
src/forms.js          contact / enquiry form sending
src/partials/         header, footer and detail-view markup shared by all pages
src/styles/           base, site, gallery and viewer styles
src/gallery.js        3D gallery wiring: loading, entering, picking, tour
src/scene.js          builds the gallery: hall, doorway, lights, frames, labels
src/walker.js         first-person movement + smooth camera "walks"
src/viewer.js         zoomable artwork detail view
src/entrance.js       the facade, arched doorway, carved doors, lanterns and courtyard
src/lighting.js       the night lighting and the sky (other moods kept for later)
src/roomview.js       "See it on your wall"
src/crest.js          the House of Mahima crest (SVG for the site, canvas for 3D)
src/textures.js       generated textures (wood, plaster, sandstone, teak, jali, labels, lettering)
src/artworks.js       ← the collection and all site text: edit this
public/artworks/      artwork images
```

## Deploy

The site is set up for **Vercel** (`vercel.json`): import this GitHub repo at vercel.com/new and
click Deploy, with no settings to change. Every push to `main` then redeploys the live site
automatically. Pages get clean addresses such as `/about` and `/shop`.

Netlify or Cloudflare Pages work too: build command `npm run build`, output folder `dist`.
