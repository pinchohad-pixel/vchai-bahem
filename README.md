# V'Chai BaHem — Site

A Hebrew-first response center for the Haredi public on matters of
marital intimacy (אישות ואינטימיות): a halakhic-psychological reading
library and an anonymous personal-conversation channel. Five locales:
Hebrew, English, French, Spanish, Yiddish.

## Architecture

Static site, no build step:

- React 18 UMD + Babel Standalone (in-browser JSX) from unpkg CDN
- `index.html` loads: config → analytics → i18n core → 5 locale
  dictionaries → `articles.js` (91 library items) → JSX components
- `styles.css` — design tokens (parchment/ink/editorial-blue), RTL-first
- `config.js` — service keys (GoatCounter, Web3Forms); empty = dormant
- `analytics.js` — cookie-less visit counting (see `SETUP-ANALYTICS.md`
  in the parent project folder)

## Local development

Any static server works:

    python -m http.server 8124

then open http://localhost:8124/. (Opening `index.html` via `file://`
works too, minus the WebM hero video in some browsers.)

## Deployment

GitHub Pages from `main` branch root. The site is unlisted by design:
`<meta name="robots" content="noindex">` keeps it out of search engines —
access is via direct link only.

## Editing content

- Articles: `articles.js` (per-locale arrays; `bodyKey` points into the
  locale dictionary's `article` scope)
- UI copy: `i18n-<locale>.js`
- Sensitive-content rule: any change to identity-related wording requires
  explicit approval from the project owner before commit.
