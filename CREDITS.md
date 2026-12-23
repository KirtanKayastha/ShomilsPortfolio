# Photography & font credits

All photographs currently displayed on the website were supplied by **WEDDINGGAMA** in `LocalGallery/`. The original JPEG files are untouched. Optimized WebP copies and thumbnails are in `assets/portfolio/`; EXIF/GPS metadata is omitted from those copies. The collections are thematic selections, with no invented client names, dates, locations, or wedding accounts.

## Supplied photographs

| Web image (in `assets/portfolio/`) | Original filename (in `LocalGallery/`) |
| --- | --- |
| courtyard-steps.webp | 039100da-f1dd-483f-a55a-2b89388ea4ae.jpg |
| heritage-courtyard.webp | 04da8abe-bca0-4608-a2d8-6e9e0eb425fd.jpg |
| veil-in-motion.webp | 21ec8e17-e21f-4655-a347-9b14986590d2.jpg |
| temple-steps.webp | 388ad719-a861-4bc7-8d49-070d5056af2f.jpg |
| hand-in-hand.webp | 48ec0bac-b2f2-48f8-93da-cca97a45cbc2.jpg |
| quiet-architecture.webp | 4e098f35-3160-4163-85e6-13bb487c2f95.jpg |
| carved-doorway.webp | 8874e2cc-4834-4bef-8cae-777cbe5e74d0.jpg |
| temple-portrait.webp | 9d292e5c-0132-49a7-9a94-f70d8021709d.jpg |
| orange-and-ivory.webp | a7b63687-469e-4b01-ba79-5f132e3dcedd.jpg |
| garden-vows.webp | abc7d4d6-6318-4b50-95f8-703481a20ce1.jpg |
| courtyard-walk.webp | c44caab3-c2cc-41b6-9d39-e034c41d2b4f.jpg |
| joy-in-color.webp | c47e73e2-736d-4923-9393-0e4337a12e8a.jpg |
| red-veil.webp | d21184a1-3024-4f7f-8717-90466913d305.jpg |
| forehead-kiss.webp | d27a6cc4-103c-4426-a5ca-fa5dc4f5086d.jpg |

`d21184a1-3024-4f7f-8717-90466913d305 (1).jpg` is an exact duplicate of the red-veil source. It is not shown twice; both source files remain in place. The `-small.webp` files are resized versions of the same supplied images. To regenerate, see `scripts/prepare-images.py` and `scripts/image-sources.json`.

## Legacy sample assets — not displayed

The following files from an earlier design remain in the root of `assets/` but are **not referenced by any live HTML page**. Their original source records are preserved here for provenance only.

Original images are hosted by Unsplash and subject to the [Unsplash License](https://unsplash.com/license). Photo identifiers are retained below so the originals and photographers can be located. Inclusion here does not imply any photographer's or subject's endorsement of WEDDINGGAMA.

| Local image | Original Unsplash source |
| --- | --- |
| together.webp | https://images.unsplash.com/photo-1754782915842-aa4fca6c203a |
| bride.webp | https://images.unsplash.com/photo-1617627143750-d86bc21e42bb |
| henna.webp | https://images.unsplash.com/photo-1621801306185-8c0ccf9c8eb8 |
| ceremony.webp | https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2 |
| ritual.webp | https://images.unsplash.com/photo-1654160670481-879a329ffba9 |
| garlands.webp | https://images.unsplash.com/photo-1587271636175-90d58cdad458 |
| sunset.webp | https://images.unsplash.com/photo-1537633552985-df8429e8048b |
| embrace.webp | https://images.unsplash.com/photo-1511285560929-80b456fea0bc |
| rings.webp | https://images.unsplash.com/photo-1606800052052-a08af7148866 |
| flowers.webp | https://images.unsplash.com/photo-1523438885200-e635ba2c371e |

Their `-small.webp` versions are likewise unused.

## Typefaces

- **Cormorant Garamond** by Christian Thalmann / Catharsis Fonts — SIL Open Font License, included at `assets/Cormorant-OFL.txt`.
- **Manrope** by Mikhail Sharanda and contributors — SIL Open Font License, included at `assets/Manrope-OFL.txt`.
- Fonts obtained through Google Fonts. Brand and decorative SVG artwork was made for this design. Viewer/navigation icons inside PhotoSwipe and Swiper are supplied by those MIT-licensed libraries.

## Open-source libraries

- [Swiper](https://github.com/nolimits4web/swiper), **11.2.10**, by Vladimir Kharlampidi — MIT license. Local files and license: `assets/vendor/swiper/`.
- [PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe), **5.4.4**, by Dmytro Semenov — MIT license. Local files and license: `assets/vendor/photoswipe/`.

The libraries are pinned and served locally. No third-party CDN is contacted by the website at runtime. Details and research references: [OPEN_SOURCE.md](OPEN_SOURCE.md).
