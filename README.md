# Doctor Portfolio Reference — faithful reconstruction

This repository now uses the HTML source supplied for the original Doctor Portfolio demo.

## What is preserved
- Original Arabic RTL layout and English LTR language toggle
- Original blue palette, typography, spacing, and section order
- Desktop and mobile layouts
- Original scroll and reveal motion using GSAP, ScrollTrigger, and Lenis
- Original section content, cards, timeline, navigation, and footer

## Run locally
Open `index.html` in a browser. No build step is required.

## Assets
The supplied source referenced images, fonts, and animation libraries in the original demo's `assets/` and `img/` folders. Those references are now absolute URLs to the original demo host so the page can use the same source assets:
`https://mohammedaliweb.com/demo/doctor/`

This means the visual copy currently depends on those files remaining publicly accessible at the original host. To make the repository fully self-contained, copy the authorized original image, font, and library files into this repository and change the URLs to local paths.

## Details to replace before production
The source contains demo placeholders, including phone number `0770 000 0000` and several `#demo` links. Replace these with verified contact details and destinations before publishing for real patients.

## GitHub Pages
The Pages workflow is active and deploys automatically on pushes to `main` (and can be run manually from Actions). In repository settings, ensure Pages uses **GitHub Actions** as its deployment source.

## Project structure
- `index.html` — original page markup, CSS, and JavaScript
- `.github/workflows/pages.yml` — automatic GitHub Pages deployment
