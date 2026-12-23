export function initPageChrome() {
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  const menu = document.querySelector('#mobile-menu');
  const toggle = document.querySelector('.menu-toggle');
  const syncScrollLock = () => document.body.classList.toggle('modal-open', Boolean(document.querySelector('dialog[open]')));
  if (!menu || !toggle) return { syncScrollLock };

  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    syncScrollLock();
  });
  menu.querySelector('[data-close-menu]').addEventListener('click', () => menu.close());
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => menu.close()));
  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    syncScrollLock();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && menu.open) menu.close();
  }, { passive: true });
  return { syncScrollLock };
}
