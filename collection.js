import { initPageChrome } from './page-chrome.js';
import { initZoomGallery } from './zoom-gallery.js';

initPageChrome();
const gallery = document.querySelector('[data-collection-gallery]');
const lightbox = initZoomGallery(gallery);
const layoutButtons = [...document.querySelectorAll('[data-layout]')];
const layoutStatus = document.querySelector('[data-layout-status]');

layoutButtons.forEach((button) => button.addEventListener('click', () => {
  const contactSheet = button.dataset.layout === 'contact';
  gallery.classList.toggle('contact-sheet', contactSheet);
  layoutButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  layoutStatus.textContent = `${contactSheet ? 'Contact sheet' : 'Editorial'} view. ${gallery.querySelectorAll('[data-photo]').length} photographs.`;
}));
document.querySelector('[data-layout-controls]').hidden = false;

// Open from the start without forcing a visitor to hunt for the first image.
document.querySelector('[data-open-gallery]').addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  lightbox.loadAndOpen(0, { gallery });
});

// A thin reading indicator tracks the page; it never takes over scrolling.
const progress = document.querySelector('.reading-progress');
let frame;
const updateProgress = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${distance > 0 ? window.scrollY / distance : 0})`;
  });
};
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress, { passive: true });
new ResizeObserver(updateProgress).observe(document.body);
updateProgress();
