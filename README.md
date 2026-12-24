# Rabibullah Rakib — Portfolio Website

Business Developer, Meta Ads Expert, and Shopify / E-commerce Developer based in Bangladesh.

## About

Animated personal portfolio website covering business development, Meta Ads, Shopify development, e-commerce growth, SEO, product sourcing, and order & billing operations. Sections: Home, About, Services, Work, Python Lab, Experience, FAQ, and Contact. Features: animated preloader, particle constellation hero, custom cursor, dark/light mode (saved), scroll animations, animated counters, work filtering, FAQ accordion, live Dhaka clock, copy-email/share, SEO structured data (JSON-LD), and PWA offline support. Round 2 added an AI chat assistant (English/Banglish, voice input), Ctrl/⌘+K command palette, accessibility toolbar (text size, contrast, motion, text-to-speech), project planner with calendar (.ics) download, confetti, GSAP + Lenis smooth scrolling, and a live Python Lab (Pyodide/WebAssembly) with editable business examples.

## Structure

- `index.html` — page content and structure
- `styles.css` — design, responsive layout, and animations
- `script.js` — scroll reveal, counters, rotating roles, mobile menu, contact form, particle canvas, theme toggle, work filter, FAQ accordion, live Dhaka clock, copy/share, and PWA install
- `manifest.webmanifest` + `sw.js` + `icon.svg` — installable PWA with offline support
- `tools/seo_audit.py` — Python SEO audit tool (`python3 tools/seo_audit.py`)
- Portrait photo is embedded in `index.html`, so the site works as-is on GitHub Pages.

## Run / publish

Open `index.html` in a browser, or enable GitHub Pages (Settings → Pages → Deploy from branch → `main` / root) to publish it as a live website.

## Contact

- Email: rabibullah01@gmail.com
- Facebook: https://www.facebook.com/rabibullahrakib.1

## Backend (Supabase / Firebase)

Contact-form leads and the visitor counter can run on Supabase
(Postgres) directly from this static site — no server needed.
Setup: run `supabase/schema.sql` in the Supabase SQL Editor, then put
your Project URL + anon/public key in `config.js`. Full explanation,
security rules, and the Firebase alternative: see `BACKEND.md`.
