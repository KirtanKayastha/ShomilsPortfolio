import { buildInquiry, localDate, CONTACT_EMAIL } from './site-utils.js';
import { initPageChrome } from './page-chrome.js';
import { initViewingRoom } from './viewing-room.js';
import { initZoomGallery } from './zoom-gallery.js';
import { photos, collections } from './portfolio-data.js';
import { initHeroHighlights } from './hero-highlights.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
initPageChrome();
initViewingRoom();
initHeroHighlights();
// The optional film notebook is excluded from the build while disabled.
if (document.querySelector('#films')) import('./films.js').then(({ initFilms }) => initFilms());

// No content is hidden until the observer is successfully connected.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
  document.documentElement.classList.add('motion-ready');
}

// Filtering and the full-screen viewer share the same visible photo sequence.
const cards = [...document.querySelectorAll('.story-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const galleryStatus = document.querySelector('.gallery-status');
cards.forEach((card) => {
  const id = card.getAttribute('href').split('/').pop().replace('.webp', '');
  card.dataset.pswpWidth = photos[id].width;
  card.dataset.pswpHeight = photos[id].height;
  card.dataset.caption = card.dataset.title;
  card.dataset.cropped = 'true';
});
const lightbox = initZoomGallery(document.querySelector('#story-grid'), '.story-card:not([hidden])');

filters.forEach((button) => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  document.querySelector('#story-grid').classList.toggle('is-filtered', filter !== 'all');
  filters.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  cards.forEach((card) => {
    card.hidden = filter !== 'all' && card.dataset.category !== filter;
    // Revealed cards must not disappear when a filter rearranges the layout.
    card.classList.add('is-visible');
  });
  const activeCards = cards.filter((card) => !card.hidden);
  const collection = collections.find((item) => item.slug === filter);
  document.querySelector('[data-filter-description]').textContent = collection?.focus || 'Big promises. Old-world places. The little in-between. Find your kind of feeling.';
  const collectionLink = document.querySelector('[data-filter-link]');
  collectionLink.href = collection ? `${collection.slug}.html` : 'collections.html';
  collectionLink.textContent = collection ? `Explore ${collection.name} ↗` : 'All five collections ↗';
  galleryStatus.textContent = `Showing ${activeCards.length} ${filter === 'all' ? '' : `${button.textContent.trim().toLowerCase()} `}photograph${activeCards.length === 1 ? '' : 's'}.`;
}));
document.querySelector('.filters').hidden = false;

// The real pointer remains visible; the small label is an enhancement only.
const cursor = document.querySelector('.cursor-label');
let cursorFrame = 0;

reducedMotion.addEventListener('change', () => {
  cancelAnimationFrame(cursorFrame);
  cursor.classList.remove('active');
  if (reducedMotion.matches) document.documentElement.classList.remove('motion-ready');
});

cards.forEach((card) => {
  const image = card.querySelector('.story-image');
  image.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || !finePointer.matches) return;
    cancelAnimationFrame(cursorFrame);
    cursorFrame = requestAnimationFrame(() => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.classList.add('active');
    });
  });
  image.addEventListener('pointerleave', () => {
    cancelAnimationFrame(cursorFrame);
    cursor.classList.remove('active');
  });
});
document.addEventListener('scroll', () => cursor.classList.remove('active'), { passive: true });
lightbox.on('beforeOpen', () => cursor.classList.remove('active'));

// This is intentionally an email handoff, not a pretend server submission.
const form = document.querySelector('.inquiry-form');
const dateInput = form.querySelector('[name="date"]');
dateInput.min = localDate();
dateInput.addEventListener('focus', () => { dateInput.min = localDate(); });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form));
  const emailURL = buildInquiry(values);
  const status = form.querySelector('.form-status');
  status.replaceChildren(document.createTextNode('Your inquiry is ready in your email app. Didn’t open? '));
  const retryLink = document.createElement('a');
  retryLink.href = emailURL;
  retryLink.textContent = 'Open your draft again';
  status.append(retryLink, document.createTextNode(` or email ${CONTACT_EMAIL} directly. Your details are still here.`));
  window.location.href = emailURL;
});
