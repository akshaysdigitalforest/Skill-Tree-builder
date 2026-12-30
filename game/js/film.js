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
    let over = false, file = null, wait = 0;
    const end = () => {
      if (over) return;
      over = true; clearTimeout(wait); removeEventListener('keydown', key); v.pause(); box.remove(); if (file) URL.revokeObjectURL(file);
      document.body.classList.remove('watching');
      if (back?.isConnected) back.focus({ preventScroll: true });
      done();
    };
    const start = () => v.play().catch(e => {
      // Some phones refuse sound at first. A silent film still has its captions.
      if (e.name === 'NotAllowedError' && !v.muted) { v.muted = true; start(); } else if (e.name === 'NotAllowedError') pause.textContent = 'Play';
    });
    // Safari only streams from hosts that can send a video in parts. When that fails, load the whole film first.
    const whole = async () => {
      if (over || file === 'loading') return;
      if (file) return end();
      clearTimeout(wait); file = 'loading'; v.removeAttribute('src'); v.load();
      try {
        const res = await fetch(src); if (!res.ok) throw new Error(res.status);
        const data = await res.blob(); if (over) return;
        file = URL.createObjectURL(data); v.src = file; start();
      } catch { end(); }
    };
    const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
    function key(e) { if (e.key === 'Escape') end(); else if (e.key === ' ' && e.target === box) { e.preventDefault(); toggle(); } }
    v.muted = !sound;
    v.onended = end; v.onerror = whole; v.onclick = toggle; v.onloadedmetadata = () => clearTimeout(wait);
    wait = setTimeout(whole, 6000);
    v.onplay = v.onpause = () => { pause.textContent = v.paused ? 'Play' : 'Pause'; };
    pause.onclick = toggle; box.querySelector('#f-skip').onclick = end;
    document.body.append(box); document.body.classList.add('watching');
    addEventListener('keydown', key); box.focus({ preventScroll: true });
    start();
  }
  root.Film = { play };
})(window);
