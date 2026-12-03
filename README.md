# Doctor Portfolio Reference

A responsive Arabic-first doctor portfolio website, built with plain HTML, CSS, and JavaScript.

## Included
- Arabic RTL layout with an English LTR language toggle
- Responsive desktop, tablet, and mobile navigation
- Doctor introduction, credentials, professional milestones, specialties, and contact sections
- Subtle scroll-reveal motion and active section navigation
- Accessible semantic structure and reduced-motion support

## Run locally
Open \`index.html\` in a browser. No build step or package installation is required.

## Before publishing
Please review and confirm all professional details, qualifications, dates, clinic address, opening days, and contact information. The phone number currently appears as a placeholder (0770 000 0000). Replace it and update the \`tel:\` links before launch.

The portrait image URLs currently point to the supplied reference demo. Replace them with photographs that you own or are authorized to publish, ideally stored locally in an \`assets/\` directory.

## GitHub Pages
A deployment workflow is included in \`.github/workflows/pages.yml\`. In the repository settings, set Pages to use **GitHub Actions** as the build and deployment source. Pushes to \`main\` will then trigger deployment.

## Project structure
- \`index.html\` — page content and semantic structure
- \`styles.css\` — layout, typography, responsive behavior, and motion
- \`script.js\` — language toggle, navigation, and scroll interactions
- \`.github/workflows/pages.yml\` — GitHub Pages deployment
