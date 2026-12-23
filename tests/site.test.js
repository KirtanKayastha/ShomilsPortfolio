import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInquiry, localDate, wrapIndex, CONTACT_EMAIL } from '../site-utils.js';
import { photos, collections, viewingRoomOrder, homeSelection } from '../portfolio-data.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');

test('inquiry uses the supplied email and safely encodes all fields', () => {
  const values = { names: 'Asha & Ram', email: 'hello+test@example.com', date: '2027-05-15', location: 'Kathmandu & Pokhara', message: 'First line\nLove, joy & 100% good vibes ✨' };
  const url = new URL(buildInquiry(values));
  assert.equal(url.pathname, CONTACT_EMAIL);
  assert.equal(url.searchParams.get('subject'), 'Wedding inquiry — Asha & Ram');
  for (const value of Object.values(values)) assert.ok(url.searchParams.get('body').includes(value));
});

test('inquiry provides useful defaults for optional fields', () => {
  const body = new URL(buildInquiry({ names: '  A couple  ', email: 'couple@example.com' })).searchParams.get('body');
  assert.ok(body.includes('Our names: A couple'));
  assert.ok(body.includes('Still finding the perfect date'));
  assert.ok(body.includes('Location: To be decided'));
});

test('subject cannot gain new mail headers from names', () => {
  const url = new URL(buildInquiry({ names: 'A\r\nBcc: elsewhere@example.com' }));
  assert.equal(url.searchParams.get('subject').includes('\n'), false);
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
});

test('gallery indexes wrap in both directions, including a one-image filter', () => {
  assert.equal(wrapIndex(-1, 6), 5);
  assert.equal(wrapIndex(6, 6), 0);
  assert.equal(wrapIndex(2, 1), 0);
  assert.equal(wrapIndex(-1, 0), 0);
});

test('date minimum uses the local calendar and zero pads correctly', () => {
  assert.equal(localDate(new Date(2027, 0, 3, 23, 59)), '2027-01-03');
});

test('all local image, script, font, stylesheet and credit references exist', () => {
  const css = readFileSync(resolve(root, 'style.css'), 'utf8');
  const paths = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((match) => match[1]);
  paths.push(...[...css.matchAll(/url\('([^']+)'\)/g)].map((match) => match[1]));
  for (const path of paths.filter((value) => !/^(?:https?:|mailto:|tel:)/.test(value))) assert.ok(existsSync(resolve(root, path)), `Missing asset: ${path}`);
});

test('every section anchor resolves and old placeholder branding is absent', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs');
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), `Missing anchor: ${id}`);
  assert.ok(html.includes('Shomil Raj Banshi'));
  assert.ok(html.includes('tel:9768768184'));
  assert.ok(html.includes(`mailto:${CONTACT_EMAIL}`));
  assert.ok(html.includes('https://www.instagram.com/weddinggama.np/'));
  assert.doesNotMatch(html, /Luma|New York|EST\. 2014|2024/);
});

test('all collections have unique slugs, valid covers and non-repeating photographs', () => {
  assert.equal(collections.length, 5);
  assert.equal(new Set(collections.map((collection) => collection.slug)).size, collections.length);
  for (const collection of collections) {
    assert.match(collection.slug, /^[a-z-]+$/);
    assert.ok(photos[collection.cover]);
    assert.ok(collection.photoIds.length > 1);
    assert.equal(new Set(collection.photoIds).size, collection.photoIds.length);
    for (const id of collection.photoIds) assert.ok(photos[id], `Unknown photo: ${id}`);
  }
  assert.deepEqual([...viewingRoomOrder].sort(), collections.map((item) => item.slug).sort());
});

test('every photograph has dimensions, accessible text and local full/small images', () => {
  for (const [id, photo] of Object.entries(photos)) {
    assert.ok(photo.width > 0 && photo.height > 0);
    assert.ok(photo.alt.length > 25 && photo.caption.length > 5);
    assert.ok(existsSync(resolve(root, `assets/portfolio/${id}.webp`)));
    assert.ok(existsSync(resolve(root, `assets/portfolio/${id}-small.webp`)));
  }
});

test('generated collection pages contain every supplied photo, correct dimensions and next links', () => {
  for (const [index, collection] of collections.entries()) {
    const page = readFileSync(resolve(root, `${collection.slug}.html`), 'utf8');
    assert.ok(page.includes(collection.name));
    assert.ok(page.includes('Photographs by WEDDINGGAMA'));
    assert.equal([...page.matchAll(/\bdata-photo\b/g)].length, collection.photoIds.length);
    for (const id of collection.photoIds) {
      assert.ok(page.includes(`href="assets/portfolio/${id}.webp" data-photo`));
      assert.ok(page.includes(`data-pswp-width="${photos[id].width}" data-pswp-height="${photos[id].height}"`));
    }
    assert.ok(page.includes(`href="${collections[(index + 1) % collections.length].slug}.html"`));
  }
});

test('every internal HTML link and asset resolves across the multi-page site', () => {
  const pages = readdirSync(root).filter((file) => file.endsWith('.html'));
  assert.equal(pages.length, 7);
  const pageIDs = Object.fromEntries(pages.map((file) => [file, [...readFileSync(resolve(root, file), 'utf8').matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])]));
  for (const file of pages) {
    const page = readFileSync(resolve(root, file), 'utf8');
    assert.equal(new Set(pageIDs[file]).size, pageIDs[file].length, `Duplicate IDs: ${file}`);
    for (const [, reference] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|tel:)/.test(reference)) continue;
      const [path, anchor] = reference.split('#');
      const target = path || file;
      assert.ok(existsSync(resolve(root, target)), `${file}: missing ${target}`);
      if (anchor && pageIDs[target]) assert.ok(pageIDs[target].includes(anchor), `${file}: broken ${reference}`);
    }
  }
});

test('open-source engines retain their licenses and pinned version headers', () => {
  assert.match(readFileSync(resolve(root, 'assets/vendor/swiper/LICENSE.txt'), 'utf8'), /MIT/);
  assert.match(readFileSync(resolve(root, 'assets/vendor/photoswipe/LICENSE.txt'), 'utf8'), /MIT/);
  assert.match(readFileSync(resolve(root, 'assets/vendor/swiper/swiper-bundle.min.js'), 'utf8'), /Swiper 11\.2\.10/);
  assert.match(readFileSync(resolve(root, 'assets/vendor/photoswipe/photoswipe.esm.min.js'), 'utf8'), /PhotoSwipe 5\.4\.4/);
});

test('cinematic highlights have a static first frame and accessible manual controls', () => {
  assert.equal([...html.matchAll(/\bdata-hero-slide\b/g)].length, 3);
  assert.match(html, /class="hero-slide is-active" data-hero-slide/);
  assert.equal([...html.matchAll(/aria-hidden="true" inert/g)].length, 2);
  assert.match(html, /aria-label="Previous highlight"/);
  assert.match(html, /aria-label="Next highlight"/);
  assert.match(html, /data-hero-count aria-live="polite"/);
  const controller = readFileSync(resolve(root, 'hero-highlights.js'), 'utf8');
  assert.doesNotMatch(controller, /setInterval|setTimeout|autoplay/);
});

test('the reference is design inspiration, not a runtime or media dependency', () => {
  const pages = readdirSync(root).filter((file) => file.endsWith('.html'));
  for (const file of pages) {
    const page = readFileSync(resolve(root, file), 'utf8');
    assert.doesNotMatch(page, /houseontheclouds|squarespace-cdn|Award winning|Wedding Filmmaker of the year/i);
  }
});

test('all 19 unique supplied photographs are curated; stock posters stay in the labeled film section', () => {
  const sources = JSON.parse(readFileSync(resolve(root, 'scripts/image-sources.json'), 'utf8'));
  assert.equal(Object.keys(photos).length, 19);
  assert.deepEqual(Object.keys(sources).sort(), Object.keys(photos).sort());
  const curated = new Set(collections.flatMap((collection) => collection.photoIds));
  assert.deepEqual([...curated].sort(), Object.keys(photos).sort());
  for (const filename of Object.values(sources)) assert.ok(existsSync(resolve(root, 'LocalGallery', filename)));
  assert.equal(homeSelection.length, 9);
  assert.deepEqual([...new Set(homeSelection.map((shot) => shot.category))].sort(), collections.map((collection) => collection.slug).sort());
  for (const shot of homeSelection) assert.ok(html.includes(`href="assets/portfolio/${shot.id}.webp"`));
  for (const file of readdirSync(root).filter((file) => file.endsWith('.html'))) {
    const page = readFileSync(resolve(root, file), 'utf8');
    assert.doesNotMatch(page, /sample photograph|sample imagery|moodboard|Unsplash/i);
    for (const [, imagePath] of page.matchAll(/(?:src|srcset)="(assets\/[^"]+\.webp)(?: [^"]*)?"/g)) {
      assert.ok(imagePath.startsWith('assets/portfolio/') || (file === 'index.html' && imagePath.startsWith('assets/films/')), `${file}: unexpected photograph ${imagePath}`);
    }
  }
});

test('mobile cover uses the requested photograph, with a matching responsive preload', () => {
  const sources = JSON.parse(readFileSync(resolve(root, 'scripts/image-sources.json'), 'utf8'));
  assert.equal(sources['stone-stairway'], '2bb6272a-bef7-4e73-a8e9-7dc2957b9090.jpg');
  assert.match(html, /rel="preload" href="assets\/portfolio\/stone-stairway.webp" as="image" media="\(max-width:600px\)"/);
  assert.match(html, /<source media="\(max-width:600px\)" srcset="assets\/portfolio\/stone-stairway.webp"/);
});

test('Heritage and Quiet moments have different subjects, covers and category explanations', () => {
  const heritage = collections.find((collection) => collection.slug === 'rituals');
  const quiet = collections.find((collection) => collection.slug === 'details');
  assert.notEqual(heritage.cover, quiet.cover);
  assert.match(heritage.focus, /Tradition/);
  assert.match(quiet.focus, /embraces/);
  assert.equal(heritage.photoIds.filter((id) => quiet.photoIds.includes(id)).length, 0);
  for (const collection of collections) assert.ok(html.includes(`data-filter="${collection.slug}"`));
});

test('three licensed sample films have local media, credits and deliberate playback', () => {
  const data = JSON.parse(readFileSync(resolve(root, 'scripts/film-sources.json'), 'utf8'));
  assert.equal(data.films.length, 3);
  assert.equal(Object.keys(data.music).length, 2);
  assert.equal([...html.matchAll(/\bdata-film /g)].length, data.films.length);
  assert.match(html, /not WEDDINGGAMA client work/);
  assert.match(html, /<video[^>]*controls[^>]*playsinline[^>]*preload="none"[^>]*muted/);
  assert.doesNotMatch(html, /<video[^>]*autoplay|<audio[^>]*autoplay|<iframe/);
  for (const film of data.films) {
    for (const extension of ['mp4', 'webp', 'vtt']) assert.ok(existsSync(resolve(root, `assets/films/${film.id}.${extension}`)));
    assert.ok(html.includes(`href="assets/films/${film.id}.mp4"`));
    assert.ok(html.includes(film.source));
    assert.ok(data.music[film.music].license.endsWith('/by/4.0/'));
    assert.ok(film.visualDescription.includes('no speech'));
  }
  assert.match(html, /Kevin MacLeod/);
  assert.ok(existsSync(resolve(root, 'assets/films/CC-BY-4.0.txt')));
});
