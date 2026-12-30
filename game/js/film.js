/* Plays the short films in game/media over the current screen. Film.play(module, { sound, done }) */
(function (root) {
  // What the voice says, for anyone who reads along. The films are made from the same words in video/.
  function play(m, { sound, done }) {
    const back = document.activeElement, box = document.createElement('div'), tall = innerHeight > innerWidth;
    const src = m === 0 ? `media/welcome-${tall ? 'tall' : 'wide'}.mp4` : `media/module-${m + 1}.mp4`, name = root.Academy.MODULES[m].name;
    box.id = 'film'; box.tabIndex = -1;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', `Short film: ${name}`);
    box.innerHTML = `<video src="${src}" playsinline preload="auto"></video><div class="film-bar"><button class="plain" id="f-pause">Pause</button><button class="go" id="f-skip">Skip</button></div>`;
    const v = box.querySelector('video'), pause = box.querySelector('#f-pause');
    let over = false;
    const end = () => {
      if (over) return;
      over = true; removeEventListener('keydown', key); v.pause(); box.remove();
      document.body.classList.remove('watching');
      if (back?.isConnected) back.focus({ preventScroll: true });
      done();
    };
    const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
    function key(e) { if (e.key === 'Escape') end(); else if (e.key === ' ' && e.target === box) { e.preventDefault(); toggle(); } }
    v.muted = !sound;
    v.onended = end; v.onerror = end; v.onclick = toggle;
    v.onplay = v.onpause = () => { pause.textContent = v.paused ? 'Play' : 'Pause'; };
    pause.onclick = toggle; box.querySelector('#f-skip').onclick = end;
    document.body.append(box); document.body.classList.add('watching');
    addEventListener('keydown', key); box.focus({ preventScroll: true });
    // Some phones refuse sound at first. A silent film still has its captions.
    v.play().catch(() => { v.muted = true; v.play().catch(() => { pause.textContent = 'Play'; }); });
  }
  root.Film = { play };
})(window);
