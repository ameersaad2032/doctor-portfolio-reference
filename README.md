# Doctor Portfolio Reference — faithful front-end reconstruction

This repository is a static front-end reconstruction based on the HTML source supplied for the original Doctor Portfolio demo.

## What is included

- The original Arabic RTL and English LTR page structure and copy.
- The original inline CSS, colour tokens, typography rules, responsive breakpoints, spacing and layout.
- The original interaction code: language switch, mobile menu, smooth scrolling, sticky header and booking bar, counters, reveal effects, scroll-driven FRCP moment, journey timeline and footer animation.
- Locally vendored images, font files, font stylesheet and animation libraries. The Pages workflow downloads and validates these assets, then commits them into this repository.
- A generated `assets/manifest.json` with each downloaded asset's source URL, size and SHA-256 hash.

## Local preview

Open `index.html` through a local static server (for example, VS Code Live Server). The project has no build framework or server-side application.

## Asset maintenance

The source assets are fetched from:
`https://mohammedaliweb.com/demo/doctor/`

Run:
`python scripts/sync_assets.py`

The script downloads all HTML-linked assets, follows CSS `url()` and `@import` dependencies, rewrites references to local paths, and fails if a local resource is missing or a remote asset reference remains.

The GitHub Pages workflow runs this script on each push to `main`, commits the vendored assets, and deploys the self-contained static site.

## Original demo placeholders retained intentionally

The supplied source contains placeholder contact and destination links (including `0770 000 0000` and `#demo`). They are preserved to avoid inventing the doctor's real phone, WhatsApp, map, or social profile. Replace them with verified details before using the site for actual patient bookings.

## Scope

This is a front-end copy of the supplied static page. It does not include any private server code, database, booking backend, or private integrations from the original host.

## Deployment

GitHub Pages deploys automatically through `.github/workflows/pages.yml`.
