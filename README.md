# House of Mahima

*Works by Mahima*: a walk-through 3D online exhibition.

Visitors arrive in a dim courtyard facing the gallery doors and step inside a sunlit hall. They can
walk freely among the framed paintings. Clicking a painting walks them up to it and opens a
full-screen detail view, where they can zoom in to see brushwork and read the story behind the piece.

## Tech stack

| Part | Tool |
|---|---|
| 3D gallery | [Three.js](https://threejs.org) (WebGL) |
| Build / dev server | [Vite](https://vite.dev) |
| Fonts | Cormorant Garamond + Inter (self-hosted via Fontsource) |
| Language | Plain JavaScript + CSS, no framework needed |
| Hosting | Any static host: Netlify, Vercel, Cloudflare Pages or GitHub Pages |

## Run it locally

```bash
npm install
npm run dev        # opens http://localhost:5173
npm run build      # production build → dist/
npm run preview    # preview the production build
```

## Adding or changing artwork ✏️

1. Put the image in `public/artworks/` (JPG or WebP; about 2000px on the long side is ideal).
2. Open `src/artworks.js` and add or edit an entry:

```js
{
  image: '/artworks/my-new-painting.jpg',
  title: 'My New Painting',
  year: 2026,
  medium: 'Oil on canvas',
  size: '60 × 80 cm',
  description: 'A sentence or two about the piece.',
  available: true,   // false shows "In a private collection"
},
```

The hall grows automatically to fit the number of works. Paintings alternate between the left and
right walls in the order they appear in the list. Edit the `artist` block at the bottom of the same
file to set the real email and Instagram.

> The images in `public/artworks/` now are generated placeholders (see
> `scripts/make_placeholders.py`). Replace them with real artwork.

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
index.html            page shell: entrance, top bar, detail view, panels
src/main.js           app wiring: loading, entering, picking, tour, panels
src/scene.js          builds the gallery: hall, doorway, lights, frames, labels
src/walker.js         first-person movement + smooth camera "walks"
src/viewer.js         zoomable artwork detail view
src/textures.js       generated textures (wood floor, plaster, wall labels, lettering)
src/artworks.js       ← the collection: edit this
src/style.css         all styling
public/artworks/      artwork images
```

## Deploy

**Netlify / Vercel / Cloudflare Pages:** import this GitHub repo. Use build command `npm run build`
and output folder `dist`.
