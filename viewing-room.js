// Swiper's MIT-licensed gesture/3D engine is vendored locally at 11.2.10.
// The gallery has a scrollable, linked HTML fallback if it cannot initialize.
export function initViewingRoom() {
  const room = document.querySelector('[data-viewing-room]');
  if (!room || !window.Swiper) return;

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = room.querySelector('.room-stage');
  const slides = [...stage.querySelectorAll('.swiper-slide')];
  const links = slides.map((slide) => slide.querySelector('a'));
  const tabs = [...room.querySelectorAll('[data-room-slide]')];
  const modeButtons = [...room.querySelectorAll('[data-room-mode]')];
  let swiper;
  let indexMode = false;

  function updateSelection() {
    const index = swiper?.activeIndex ?? 2;
    const slide = slides[index];
    room.querySelector('[data-room-title]').textContent = slide.dataset.title;
    room.querySelector('[data-room-description]').textContent = slide.dataset.description;
    room.querySelector('[data-room-count]').textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    const enter = room.querySelector('[data-room-enter]');
    enter.href = links[index].href;
    enter.setAttribute('aria-label', `Explore collection: ${slide.dataset.title}`);
    tabs.forEach((tab, tabIndex) => tab.setAttribute('aria-pressed', String(tabIndex === index)));
    links.forEach((link, linkIndex) => { link.tabIndex = indexMode || linkIndex === index ? 0 : -1; });
    room.style.setProperty('--room-accent', slide.dataset.color);
  }

  function createCarousel(initialSlide = 2) {
    swiper = new window.Swiper(stage, {
      effect: preference.matches ? 'slide' : 'coverflow',
      initialSlide,
      centeredSlides: true,
      slidesPerView: 'auto',
      spaceBetween: 18,
      speed: preference.matches ? 0 : 650,
      rewind: true,
      grabCursor: true,
      watchSlidesProgress: true,
      preventClicks: true,
      preventClicksPropagation: true,
      touchAngle: 35,
      threshold: 8,
      mousewheel: { forceToAxis: true, releaseOnEdges: true, sensitivity: 0.5 },
      coverflowEffect: { rotate: 26, stretch: 12, depth: 150, modifier: 1.1, slideShadows: true },
      a11y: {
        containerMessage: 'Photography collections. Drag horizontally, or use the previous and next collection buttons.',
        itemRoleDescriptionMessage: 'collection',
        slideLabelMessage: '{{index}} of {{slidesLength}}',
        scrollOnFocus: false,
      },
      on: { slideChange: updateSelection },
    });
    updateSelection();
  }

  createCarousel();
  room.classList.add('room-ready');
  room.querySelectorAll('[data-room-controls]').forEach((element) => { element.hidden = false; });

  room.querySelector('[data-room-prev]').addEventListener('click', () => swiper.slidePrev());
  room.querySelector('[data-room-next]').addEventListener('click', () => swiper.slideNext());
  tabs.forEach((tab) => tab.addEventListener('click', () => swiper.slideTo(Number(tab.dataset.roomSlide))));
  stage.addEventListener('keydown', (event) => {
    if (indexMode || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') swiper.slidePrev();
    if (event.key === 'ArrowRight') swiper.slideNext();
    if (event.key === 'Home') swiper.slideTo(0);
    if (event.key === 'End') swiper.slideTo(slides.length - 1);
  });

  modeButtons.forEach((button) => button.addEventListener('click', () => {
    indexMode = button.dataset.roomMode === 'index';
    modeButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    room.classList.toggle('room-index', indexMode);
    stage.setAttribute('aria-roledescription', indexMode ? 'collection list' : 'carousel');
    stage.tabIndex = indexMode ? -1 : 0;
    if (indexMode) swiper.disable();
    else { swiper.enable(); swiper.update(); }
    updateSelection();
  }));

  preference.addEventListener('change', () => {
    const index = swiper.activeIndex;
    swiper.destroy(true, true);
    createCarousel(index);
    if (indexMode) swiper.disable();
  });
}
