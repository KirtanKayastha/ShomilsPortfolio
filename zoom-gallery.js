import PhotoSwipeLightbox from './assets/vendor/photoswipe/photoswipe-lightbox.esm.min.js';

export function initZoomGallery(gallery, selector = '[data-photo]') {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lightbox = new PhotoSwipeLightbox({
    gallery,
    children: selector,
    pswpModule: () => import('./assets/vendor/photoswipe/photoswipe.esm.min.js'),
    bgOpacity: 0.98,
    showHideAnimationType: motion.matches ? 'none' : 'fade',
    showAnimationDuration: motion.matches ? 0 : 250,
    hideAnimationDuration: motion.matches ? 0 : 200,
    zoomAnimationDuration: motion.matches ? 0 : 250,
    padding: { top: 65, bottom: 100, left: 20, right: 20 },
    closeTitle: 'Close photograph',
    zoomTitle: 'Zoom photograph',
    arrowPrevTitle: 'Previous photograph',
    arrowNextTitle: 'Next photograph',
    errorMsg: 'This photograph could not be loaded. Close the viewer and try the image link again.',
    returnFocus: true,
  });

  lightbox.on('uiRegister', () => {
    lightbox.pswp.ui.registerElement({
      name: 'wg-caption', order: 9, isButton: false, appendTo: 'root',
      onInit: (element, pswp) => {
        const update = () => {
          const photo = pswp.currSlide?.data.element;
          const title = document.createElement('p');
          title.textContent = photo?.dataset.caption || photo?.querySelector('img')?.alt || '';
          const note = document.createElement('span');
          note.textContent = 'WEDDINGGAMA · A feeling, forever.';
          element.replaceChildren(title, note);
        };
        pswp.on('change', update);
        update();
      },
    });
  });
  // A preference changed while browsing also applies to the next opened image.
  motion.addEventListener('change', () => {
    lightbox.options.showHideAnimationType = motion.matches ? 'none' : 'fade';
    lightbox.options.showAnimationDuration = motion.matches ? 0 : 250;
    lightbox.options.hideAnimationDuration = motion.matches ? 0 : 200;
    lightbox.options.zoomAnimationDuration = motion.matches ? 0 : 250;
  });
  lightbox.init();
  return lightbox;
}
