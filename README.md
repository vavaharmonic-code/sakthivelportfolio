# Sakthivel G — 3D Visual & App Showcase Portfolio

Static, zero-build-step portfolio website built for instant deployment on **Vercel** (`vercel.app`).

## Project Structure
- `index.html` — Profile, 3D App Showcase, Graphic Design Archive, CV Timeline, Contact & Modals
- `styles.css` — 3D perspective tilt styles, glassmorphism, ambient motion & print-ready CV styles
- `script.js` — 3D mouse-tilt physics, QR download modal, live preview modal, lightbox & particle canvas
- `vercel.json` — Clean URLs and static asset caching configuration
- `assets/screenshots/` — App screenshots (`sithirai-tamil-calendar.png`, `kathai-ulagam.png`, `tamil-isai-mazhai.svg`)

## Optional Asset Tips
1. **Profile Photo (Google Drive):** Ensure Google Drive file `15c2iDC_sGV_N2TOhoI9thnrax-JOt3el` is set to **Anyone with the link → Viewer**, or save a local copy as `assets/profile.jpg` (automatically used as fallback).
2. **Tamil Isai Mazhai Screenshot:** If you want to replace the stylized SVG preview with a PNG screenshot of `tamilisaimazhai.vercel.app`, save it as `assets/screenshots/tamil-isai-mazhai.png` and update the `src` / `data-lightbox-img` attributes in `index.html`.

## Deploy to Vercel
1. Push this folder to a GitHub repository and import it in [vercel.com/new](https://vercel.com/new) (Framework Preset: **Other**, Build Command: *empty*, Output Directory: `.`), **or**
2. Install Vercel CLI (`npm i -g vercel`) and run `vercel --prod` inside this directory.
