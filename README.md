# ProoferGuide.com

Static site for prooferguide.com (GitHub Pages, custom domain via `CNAME`).

## Source of truth

| What | Where |
| --- | --- |
| Comparison matrix products | `src/data/products.json` |
| All 30 guides (content, FAQs, product cards, categories) | `src/data/guides.json` |
| Shared `<head>`, header, footer, consent banner | `scripts/templates.js` |
| Page generator | `scripts/build.js` |
| Homepage matrix + DDT calculator logic | `assets/home.js` |
| Mobile menu + analytics consent | `assets/site.js` |
| Tailwind theme | `tailwind.config.js`, `src/input.css` |

**Do not hand-edit the generated HTML** (`index.html`, `guides/*.html`, `privacy-policy.html`, `terms.html`, `404.html`, `sitemap.xml`, `robots.txt`). Edit the JSON/templates and rebuild.

## Build

```bash
npm install
npm run build        # regenerates all pages + assets/styles.css
```

Commit the generated HTML and `assets/styles.css` — GitHub Pages serves them as-is.

## Local preview

Links are root-relative (`/guides/...`), so serve the folder from its root rather than opening files directly:

```bash
npx serve .
```
