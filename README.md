# sciencecommitter.info

Personal website of **Nina Selezneva** — Research, Engineering, Art Projects, and About.

Hosted via GitHub Pages (`linduine/linduine.github.io`) with custom domain `sciencecommitter.info`. Because this is the root user Pages repository, existing GitHub Pages project sites (`c_floor`, `nsd-color-methods`, `living-planets`, etc.) automatically inherit clean subpaths under `https://sciencecommitter.info/<project>/`.

## Structure

- `index.html` — Single-page editorial homepage (`#research`, `#engineering`, `#art`, `#about`)
- `css/styles.css` — Dark-first theme (with light toggle)
- `data/gallery.js` — Data manifest for **Art Projects**, **Interactive Sculptures**, and **Sketches**
- `js/main.js` — Gallery filtering, accessible lightbox viewer, scrollspy, and ambient hero field
- `assets/img/` & `assets/art/` — Web-optimised research figures and artwork plates
- `cv/` — Downloadable EN and FR CV PDFs
- `CNAME` — Custom domain binding (`sciencecommitter.info`)

## Adding an Interactive Sculpture or Sketch

1. Add a web-optimised image (`~1400px` wide JPG/PNG/WebP) to `assets/art/` (and optionally an interactive HTML/WebGL page in `art/<slug>/index.html`).
2. Append an entry to `window.SC_ART_GALLERY` in `data/gallery.js`:

```js
{
  id: "my-sculpture-01",
  title: "Kinetic Sculpture I",
  category: "sculptures", // "sculptures" | "sketches" | "sci-art"
  categoryLabel: "Interactive Sculptures",
  year: "2026",
  medium: "Mixed media / interactive WebGL study",
  summary: "Short note on materials, interaction, or idea.",
  image: "./assets/art/my-sculpture-01.jpg",
  imageAlt: "Description of the piece",
  links: [
    { label: "Launch Interactive Piece ↗", href: "./art/my-sculpture-01/", primary: true }
  ]
}
```

## DNS Records for `sciencecommitter.info` (GitHub Pages)

Configure these at your domain registrar:

| Type | Host / Name | Value |
|---|---|---|
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `linduine.github.io` |

After DNS propagates, enable **Enforce HTTPS** in GitHub repo Settings → Pages.
