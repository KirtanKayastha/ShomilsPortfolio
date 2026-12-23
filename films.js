// Native media controls, local files and no third-party player/tracking.
// The MP4 links remain playable even if this enhancement cannot initialize.
export function initFilms() {
  const dialog = document.querySelector('#film-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const player = dialog.querySelector('video');
  const status = dialog.querySelector('[data-film-error]');
  const sound = dialog.querySelector('[data-film-sound]');
  let trigger;

  function updateSoundState() {
    const audible = !player.muted && player.volume > 0;
    sound.setAttribute('aria-pressed', String(audible));
    sound.querySelector('[data-film-sound-state]').textContent = audible ? 'on' : 'off';
  }

  function close() {
    stop();
    dialog.close();
    document.body.classList.toggle('modal-open', Boolean(document.querySelector('dialog[open]')));
    trigger?.focus({ preventScroll: true });
  }
  function stop() {
    player.pause();
    if (player.hasAttribute('src')) {
      player.removeAttribute('src');
      player.querySelector('track').removeAttribute('src');
      player.load();
    }
  }

  document.querySelectorAll('[data-film]').forEach((link) => {
    link.addEventListener('click', (event) => {
      // Preserve new-tab and other standard link interactions.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      trigger = link;
      status.textContent = '';
      dialog.querySelector('#film-dialog-title').textContent = link.dataset.filmTitle;
      dialog.querySelector('[data-film-transcript]').textContent = link.dataset.filmDescription;
      dialog.querySelector('[data-film-credits]').replaceChildren(link.closest('.film-card').querySelector('.film-credit').cloneNode(true));
      dialog.querySelector('[data-film-direct]').href = link.href;
      dialog.querySelector('details').open = false;
      player.poster = link.querySelector('img').src;
      player.setAttribute('aria-label', `${link.dataset.filmTitle} Sample film`);
      player.muted = true;
      player.volume = 0.7;
      player.src = link.href;
      // Changing source can cancel queued volumechange events. Keep the button
      // accurate immediately, including when reopening after an unmuted film.
      updateSoundState();
      player.querySelector('track').src = link.href.replace(/\.mp4$/, '.vtt');
      dialog.showModal();
      document.body.classList.add('modal-open');
      // Opening the film is an explicit play action; audio stays opt-in.
      player.play()?.catch((error) => {
        if (dialog.open && error.name !== 'AbortError') status.textContent = 'Press play in the player to begin, or open the film directly below.';
      });
    });
  });
  dialog.querySelector('[data-close-film]').addEventListener('click', close);
  sound.addEventListener('click', () => {
    const audible = !player.muted && player.volume > 0;
    player.muted = audible;
    if (!player.muted && player.volume === 0) player.volume = 0.7;
    updateSoundState();
  });
  player.addEventListener('volumechange', updateSoundState);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    stop();
    document.body.classList.toggle('modal-open', Boolean(document.querySelector('dialog[open]')));
    trigger?.focus({ preventScroll: true });
  });
  player.addEventListener('error', () => {
    if (dialog.open && player.hasAttribute('src')) status.textContent = 'This film could not be loaded. Try the direct film link below.';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) player.pause();
  });
  window.addEventListener('pagehide', () => player.pause());
}
