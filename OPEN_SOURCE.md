# Gallery engines & design research

## Included, free for commercial use

### Swiper 11.2.10

- Repository: https://github.com/nolimits4web/swiper
- Documentation: https://swiperjs.com/swiper-api
- License: MIT; preserved in `assets/vendor/swiper/LICENSE.txt` and file headers.
- Source distribution: https://unpkg.com/swiper@11.2.10/
- Used for: pointer/touch gestures, 3D coverflow, snapping, horizontal trackpad gestures, accessible announcements, and responsive sizing in the homepage viewing room.
- Not used: autoplay, premium effects, scroll takeover, or a paid theme.

### PhotoSwipe 5.4.4

- Repository: https://github.com/dimsemenov/PhotoSwipe
- Documentation: https://photoswipe.com/getting-started/
- License: MIT; preserved in `assets/vendor/photoswipe/LICENSE.txt` and file headers.
- Source distribution: https://unpkg.com/photoswipe@5.4.4/dist/
- Used for: full-screen viewing, pinch and double-click zoom, touch navigation, keyboard navigation, and focus restoration. Its core is imported on demand when a photograph is opened.
- Custom code adds plain-text captions, the WEDDINGGAMA palette, and reduced-motion preferences. No remote scripts execute on the site.

Both packages are deliberately pinned rather than using an unversioned “latest” URL. Files were obtained from the published packages; retained library source files are not modified.

## Reviewed alternatives

- [Embla Carousel](https://github.com/davidjerleke/embla-carousel), MIT: an excellent small gesture engine. Swiper was chosen here because it already offers a maintained 3D coverflow effect, avoiding custom transform physics based on internal APIs.
- Public [frontend-design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design): reviewed as design guidance, not installed as executable project code. The available built-in Browser skill is used for visual testing.

## Design decisions

The visual direction takes inspiration from [House On The Clouds](https://www.houseontheclouds.com/): edge-to-edge photographs, restrained navigation, warm neutral backgrounds, serif typography, and generous editorial spacing. The implementation, wordmark, copy, and layouts are WEDDINGGAMA's own. No reference-site photographs, videos, logos, awards, client names, or code are included.

- Warm linen: `#eeeadf`; deep olive: `#353c32`; ink: `#2f332c`; paper: `#f7f4ed`. Collection accents retain quiet pink, marigold, and sage tones.
- Self-hosted Cormorant for titles, navigation, and editorial text; Manrope for small labels and form details.
- A manually controlled, full-screen photo hero replaces the floating-print composition. No placeholder film player or unsupported filmmaking claims.
- Browse three ways: **3D carousel**, **collection index**, then **editorial/contact-sheet** layouts within a real linked page.
- No auto-rotation or mandatory motion; vertical scrolling remains normal. Reduced-motion users receive a flat, instant-switching carousel.
- The photographic portfolio uses 19 selected images supplied in `LocalGallery/`. Collections are thematic edits, not invented named wedding reports. Every original is preserved.
- The separate film notebook contains three explicitly labeled licensed stock-footage inspiration samples, not client films. Native HTML video is used without external embeds, trackers, autoplay or automatic audio. Film posters derive from the licensed clips. Kevin MacLeod's two piano tracks use CC BY 4.0 with visible credits, a retained license and source records in `CREDITS.md` and `scripts/film-sources.json`.
