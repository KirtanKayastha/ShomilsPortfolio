# WEDDINGGAMA

A responsive, editorial wedding photography portfolio for founder **Shomil Raj Banshi**. Built with HTML, CSS and modern JavaScript, with locally vendored **Swiper** and **PhotoSwipe** (both MIT). No npm install or framework is needed.

## Run locally

Requires Node.js 20 or newer. No `npm install` needed.

```sh
npm run dev
```

Open **http://localhost:3000**. Set `PORT` to use a different port. Run `npm test` for the functional and asset checks.

Optional browser regression checks: with Python Playwright and Chromium installed and the local server running, run `python tests/browser-smoke.py`. This covers gallery filtering, keyboard navigation, focus restoration, the mobile menu, form validation, reduced motion, no-JavaScript content, and nine responsive widths. It does not send an inquiry.

Run `python tests/collections-smoke.py` for the 3D room, real pointer dragging, mobile touch swiping, collection-page layouts, zoom, no-JavaScript fallbacks, and seven responsive widths on all seven pages.

## Features

- Full-screen photographic highlights with manual previous/next controls, keyboard navigation, and subtle crossfades. No autoplay.
- A reference-led editorial direction: warm linen, olive, refined serif typography, monochrome image compositions, and generous space.
- Responsive navigation with native accessible modal dialogs.
- A dark **3D viewing room**: drag/swipe coverflow, chapter buttons, previous/next controls, keyboard navigation, and a flat collection-index alternative.
- A collection archive and five real HTML collection pages: weddings, heritage, portraits, celebrations, and quiet moments.
- **19 supplied photographs**, curated into thematic edits. The mobile highlights use `2bb6272a-…`, `c47e73e2-…`, then `d21184a1-…`; desktop retains its existing wider compositions.
- An optional **film notebook**, currently **disabled**. Its section, navigation, player, styles and media are omitted from live pages; the templates and licensed sample files remain available for later.
- All five categories are available as homepage filters, with distinct explanations and links to their collections. Heritage emphasizes tradition and architecture; Quiet Moments focuses on intimate embraces and the in-between.
- An **editorial / contact-sheet** layout switch on every collection page, sticky gallery controls, a reading-progress indicator, and next-collection navigation.
- Photo-category filtering and PhotoSwipe full-screen galleries with pinch/double-click zoom, arrow keys, swipe navigation, and Escape to close.
- Founder introduction, process, and keyboard-accessible FAQ.
- An inquiry form with native validation and an explicitly labeled **email-app handoff**. No form data is uploaded, stored or sent by the website itself.
- Reduced-motion support, skip link, visible focus, local fonts, optimized local WebP imagery, and lazy-loaded below-the-fold photographs.

## Business details

- Company: **WEDDINGGAMA**
- Founder: **Shomil Raj Banshi**
- Phone: **9768768184**
- Email: **weddinggamma@gmail.com** (the supplied email has two “m”s)
- Instagram: **[@weddinggamma.np](https://www.instagram.com/weddinggamma.np/)**

## Before publishing

1. Review the final selection and confirm publication permissions for everyone pictured. All displayed photographs come from the supplied **`LocalGallery/`** folder. The optional sample-film section is disabled. Originals remain untouched. See [CREDITS.md](CREDITS.md) for provenance and retained media credits.
2. Review the draft brand copy and service approach. No client testimonials, years in business, pricing, or locations have been invented.
3. Curate image dimensions, focal points, captions, collection order, and the homepage selection in **`portfolio-data.js`**, then run **`npm run build`**. This regenerates the homepage gallery, filters, viewing room, film cards, `collections.html`, and the five collection pages. Film copy and sources live in **`scripts/film-sources.json`**. Do not manually edit the marked generated regions in `index.html`. Update the homepage’s hero slides, responsive preloads, and introductory photographs outside those markers directly. The manual hero controller is in `hero-highlights.js`.
4. The form opens the visitor’s configured email application. To receive submissions directly on the site, connect a real form service or backend; never put an email-service secret in frontend code.
5. Add your final site URL and absolute social-preview image URL to the metadata when your domain is known.

## Preparing new photographs

The deployed images are local WebP files in **`assets/portfolio/`**. To regenerate them from the supplied originals, run `python scripts/prepare-images.py` with Python and Pillow installed. This maintenance step is optional; the prepared files are already included. It produces full images up to 2400px and thumbnails up to 720 × 900px, normalizes orientation and color profiles, and omits EXIF/GPS metadata. Source filenames are mapped in `scripts/image-sources.json`.

The two `d21184a1-…` JPEGs are identical; only one web copy is used, and both originals are preserved. The older sample images in the root of `assets/` are unused; their provenance is retained in `CREDITS.md`.

## Replacing the sample films

**Films are currently disabled.** `"enabled": false` in `scripts/film-sources.json` causes `npm run build` to omit the entire film section, player, stylesheet and navigation from all live pages. The player script is not loaded either. Templates are preserved at `scripts/templates/film-notebook.html` and `scripts/templates/film-dialog.html`; nothing is deleted. To restore the feature later, update the content as needed, set `"enabled": true`, then run `npm run build`. No CSS edits or manual navigation changes are needed.

The samples are ready-to-serve H.264/AAC MP4s in `assets/films/` (about 6.1 MiB total), with WebP posters and English music-caption files. No API keys, remote embeds or video service are required. To recreate them, install Python packages `requests`, `Pillow` and `imageio-ffmpeg`, then run `python scripts/prepare-films.py --cache <a-local-cache-directory>`. This is optional maintenance, not a Render build step; the script currently uses the Windows Arial font path for its sample label.

When real films are available, replace the source data, prepared MP4s, posters, captions, descriptions and sample disclosure together, retaining required credits for any music still used. Do not label sample footage as your own client work. `python tests/films-smoke.py` verifies complete omission while disabled; when enabled it checks playback, muting, seeking, closing, mobile layouts and fallbacks.

## Deploy

This is a static website. Deploy the root **`*.html`**, **`*.css`**, **`*.js`** files, **`assets/`**, **`CREDITS.md`**, and **`OPEN_SOURCE.md`** on any static host (Netlify, Cloudflare Pages, GitHub Pages, or similar). **Do not upload `LocalGallery/`**: the original JPEGs are not required at runtime. No build command is required for the included generated pages; optionally run `npm run build` after editing collection data. The publish directory is the project root. `server.mjs` is a local preview server, not required on a static host.

Open-source choices, pinned versions, source URLs, and included licenses are documented in [OPEN_SOURCE.md](OPEN_SOURCE.md). Viewer libraries and fonts are local, so the running website needs no third-party CDN.

Fonts are self-hosted and licensed under the SIL Open Font License. See the license files in `assets/`.
