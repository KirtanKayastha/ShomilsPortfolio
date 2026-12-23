import { wrapIndex } from './site-utils.js';

// Deliberately manual: every photograph gets as much time as the visitor wants.
export function initHeroHighlights() {
  const hero = document.querySelector('.hero');
  const slides = [...document.querySelectorAll('[data-hero-slide]')];
  const controls = hero?.querySelector('.hero-controls');
  if (!controls || slides.length < 2) return;

  const count = controls.querySelector('[data-hero-count]');
  let selected = 0;
  let request = 0;

  async function show(index) {
    selected = wrapIndex(index, slides.length);
    const target = selected;
    const currentRequest = ++request;
    const image = slides[target].querySelector('img');
    image.loading = 'eager';
    try {
      await image.decode();
    } catch {
      // Leave the previous photograph visible if the next asset cannot load.
      return;
    }
    if (currentRequest !== request) return;
    slides.forEach((slide, number) => {
      const active = number === target;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.inert = !active;
    });
    count.textContent = `${String(target + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }

  controls.querySelector('[data-hero-prev]').addEventListener('click', () => show(selected - 1));
  controls.querySelector('[data-hero-next]').addEventListener('click', () => show(selected + 1));
  controls.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : selected + (event.key === 'ArrowRight' ? 1 : -1));
  });
  controls.hidden = false;
}
