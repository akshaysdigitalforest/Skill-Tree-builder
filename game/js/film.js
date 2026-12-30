/* Plays the short films in game/media. Film.play(module, { sound, done }) covers the screen.
   Film.inline(box, module, lesson, { sound, done }) puts a lesson's teaching film inside a page. */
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
  // The whole file is loaded first, so that jumping back and forth works on every host and browser.
  function inline(box, m, l, { sound, done }) {
    const name = `media/teach-${m + 1}-${l + 1}`, v = document.createElement('video');
    v.playsInline = true; v.poster = name + '.jpg'; v.muted = !sound; v.setAttribute('aria-label', `Teaching film: ${root.Academy.MODULES[m].lessons[l].name}`);
    // The controls sit under the picture, so they never cover the captions.
    box.innerHTML = '<div class="v-bar"><button class="v-play">Play</button><input type="range" min="0" max="1000" value="0" aria-label="Move through the film"><button class="v-full">Full screen</button></div>'; box.prepend(v);
    const play = box.querySelector('.v-play'), bar = box.querySelector('input'), full = box.querySelector('.v-full'), label = () => { play.textContent = v.ended ? 'Again' : v.paused ? 'Play' : 'Pause'; };
    play.onclick = v.onclick = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); }; v.onplay = v.onpause = label; v.onended = () => { label(); done(); };
    v.ontimeupdate = () => { if (v.duration) bar.value = v.currentTime / v.duration * 1000; }; bar.oninput = () => { if (v.duration) { v.currentTime = bar.value / 1000 * v.duration; label(); } };
    if (v.requestFullscreen || v.webkitEnterFullscreen) full.onclick = () => v.requestFullscreen ? v.requestFullscreen().catch(() => {}) : v.webkitEnterFullscreen(); else full.remove();
    const go = src => { if (!v.isConnected) return; v.src = src; v.play().catch(() => { /* it waits for a tap on play */ }); };
    const direct = () => { v.onerror = () => { box.hidden = true; }; go(name + '.mp4'); };
    if (!/^http/.test(location.protocol)) return direct();
    fetch(name + '.mp4').then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => {
      if (!v.isConnected) return;
      const url = URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })), gone = new MutationObserver(() => { if (!v.isConnected) { URL.revokeObjectURL(url); gone.disconnect(); } });
      gone.observe(document.getElementById('app') || document.body, { childList: true });
      v.onerror = direct; go(url);
    }).catch(direct);
  }
  root.Film = { play, inline };
})(window);
