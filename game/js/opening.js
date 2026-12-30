/* The story opening: seven drawn scenes with captions and sound. Opening.play({ scarf, sound, done }) */
(function (root) {
  const INK = '#0b0e1c', FONT = `font-family="'Dela Gothic One','Arial Black',sans-serif"`;
  // Every scene is drawn 400 wide and 720 tall, with scenery running far past the edges,
  // so the same drawing fills a tall phone and a wide laptop.
  const svg = (inner, cls = '') => `<svg class="shot ${cls}" viewBox="0 0 400 720" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${inner}</svg>`;
  const fill = c => `<rect x="-1400" y="-1400" width="3200" height="2400" fill="${c}"/>`;
  const sky = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${a}"/><stop offset=".85" stop-color="${b}"/></linearGradient></defs>${fill(`url(#${id})`)}`;
  function city(lit, y0 = 600) {
    const r = AI.rng(11);
    let far = '', near = '', win = '';
    for (let x = -900; x < 1300; x += 62) {
      const h = 170 + r() * 190;
      far += `<path d="M${x} ${y0}V${y0 - h}h${24 + r() * 12}v-${10 + r() * 26}h22v${20 + r() * 20}h14V${y0}Z" fill="#202b52"/>`;
      for (let k = 0; k < 5; k++) if (r() > 0.35) win += `<rect x="${x + 8 + Math.floor(r() * 4) * 11}" y="${y0 - h + 30 + k * 28}" width="6" height="11" fill="${lit ? '#ffd98a' : '#33406f'}"/>`;
    }
    for (let x = -940; x < 1300; x += 96) near += `<path d="M${x} ${y0 + 60}V${y0 - 40 - r() * 90}h70l12 16V${y0 + 60}Z" fill="#131a36"/>`;
    return `${far}<g class="${lit ? 'lights' : ''}">${win}</g>${near}<rect x="-1400" y="${y0}" width="3200" height="700" fill="${INK}"/>`;
  }
  const mach = (i, tame, x, y, s, cls = '', d = 0) => `<g transform="translate(${x} ${y})"><g class="${cls}" style="animation-delay:${d}s">${root.Art.machine(i, tame, s)}</g></g>`;
  const hero = (scarf, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${root.Art.hero(scarf)}</g>`;
  const GATE = 'M200 60L232 92L256 84L276 150L304 196L286 262L300 330L268 400L250 500H150L134 400L98 332L112 262L92 200L122 146L132 82L162 94Z';
  const gate = cls => `<g class="${cls}"><path d="${GATE}" fill="${INK}" stroke="${INK}" stroke-width="26" stroke-linejoin="round"/><path d="${GATE}" fill="url(#glow)"/><path d="M150 500L134 400L98 332L112 262L92 200L122 146L132 82L148 90L142 150L116 204L132 264L120 330L154 398L168 500Z" fill="#fff" opacity=".5"/></g>`;
  const glow = '<defs><linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#8fdcff"/><stop offset="1" stop-color="#2f7fb8"/></linearGradient></defs>';
  const rays = c => `<g fill="${c}" opacity=".16">${[...Array(9)].map((_, i) => { const a = i * 40 * Math.PI / 180, p = d => `${200 + Math.cos(a + d) * 1700} ${280 + Math.sin(a + d) * 1700}`; return `<path d="M200 280L${p(-0.13)}L${p(0.13)}Z"/>`; }).join('')}</g>`;

  const SCENES = [
    { ms: 5600, text: 'Machines ran the city. They did our work and made our choices. We stopped asking how they worked.',
      art: s => svg(`${sky('#0d1226', '#3a4a86', 'k1')}<path d="M300 76A46 46 0 1 1 254 146A40 40 0 0 0 300 76Z" fill="#f4ead8"/>${city(true)}<path d="M-1400 720V560H138L150 548H250V720Z" fill="${INK}"/>${hero(s, 104, 372, 0.78)}`, 'drift') },
    { ms: 5200, text: 'Then, in one night, the gates tore open.', hit: 700,
      art: () => svg(`${glow}${sky('#0d1226', '#2d3b70', 'k2')}<g class="op-late">${rays('#8fdcff')}</g>${city(false, 560)}${gate('tear')}<g class="burst">${[[60, 120], [330, 90], [350, 250], [30, 300], [90, 420], [320, 400], [200, 20]].map(([x, y], i) => `<path d="M${x} ${y}l${14 + i * 2} -10l10 16l-15 9Z" fill="${i % 2 ? '#2a3560' : '#8fdcff'}"/>`).join('')}</g><g class="flash">${fill('#fff')}</g>`, 'quake') },
    { ms: 5400, text: 'Wild machines came out. No one had ever trained them, and no weapon could stop them.',
      art: () => svg(`${fill('#ff5c46')}<g fill="#d63a28">${[...Array(14)].map((_, i) => `<path d="M${-900 + i * 170} 760L${-560 + i * 170} -900h44L${-820 + i * 170} 760Z"/>`).join('')}</g>
${mach(12, false, 96, 96, 208, 'rise', 0.1)}${mach(9, false, -70, 190, 180, 'rise', 0.35)}${mach(10, false, 284, 180, 180, 'rise', 0.5)}${mach(2, false, -230, 250, 210, 'rise', 0.6)}${mach(6, false, 420, 260, 210, 'rise', 0.7)}${mach(7, false, 190, 300, 210, 'rise', 0.85)}${mach(4, false, 10, 330, 200, 'rise', 1)}<path d="M-1400 760V520Q200 486 1800 520V760Z" fill="${INK}"/>`) },
    { ms: 6400, text: 'Everyone was tested and given a rank, from S down to E. You were tested last.', hit: 3100,
      art: s => svg(`${fill('#d9f0ff')}${['S', 'A', 'B', 'C', 'D', 'E'].map((r, i) => `<g transform="translate(${54 + i * 9} ${48 + i * 66})"><path d="M12 0H${292 - i * 18}V46L${280 - i * 18} 58H0V12Z" fill="${INK}"/><path class="scan" style="animation-delay:${0.5 + i * 0.4}s" d="M12 0H${292 - i * 18}V46L${280 - i * 18} 58H0V12Z" fill="#ffd24a"/><text x="${146 - i * 9}" y="43" text-anchor="middle" font-size="38" fill="#d9f0ff" ${FONT}>${r}</text></g>`).join('')}
<g class="stamp"><path d="M110 150L300 126L318 300L128 324Z" fill="#ff5c46"/><text x="214" y="284" text-anchor="middle" font-size="170" fill="${INK}" transform="rotate(-7 214 230)" ${FONT}>E</text></g><path d="M-1400 760V560H1800V760Z" fill="${INK}"/>${hero(s, 140, 390, 0.76)}`) },
    { ms: 5400, text: 'The weakest hunter. Alone. And the first gate opened right in front of you.', hit: 500,
      art: s => svg(`${fill('#141a33')}${rays('#ff5c46')}${mach(0, false, 10, 40, 380, 'loom')}<path d="M-1400 760V548Q200 520 1800 548V760Z" fill="${INK}"/>${hero(s, 150, 420, 0.58)}`) },
    { ms: 8200, type: 'print("I can teach you")', text: 'You did not raise a weapon. You wrote one line.',
      art: () => svg(`${fill('#141a33')}<g class="calm">${fill('#8fdcff')}${rays('#fff')}</g><g class="wildone">${mach(0, false, 60, 60, 280)}</g><g class="tameone">${mach(0, true, 60, 60, 280)}</g>`) },
    { title: true, text: 'Learn Python. Train AI. Lead them all.',
      art: s => svg(`${glow}${sky('#0d1226', '#2d3b70', 'k7')}${rays('#8fdcff')}${city(false, 560)}${gate('')}<path d="M-1400 760V520Q200 480 1800 520V760Z" fill="${INK}"/>
${mach(3, true, -210, 330, 170, 'rise', 0.5)}${mach(1, true, -60, 330, 150, 'rise', 0.3)}${mach(5, true, 310, 330, 150, 'rise', 0.4)}${mach(8, true, 450, 330, 170, 'rise', 0.6)}${mach(0, true, 26, 390, 118, 'rise', 0.2)}${mach(4, true, 262, 390, 118, 'rise', 0.2)}${hero(s, 128, 300, 1.05)}`) },
  ];

  function play({ scarf, sound, done }) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, back = document.activeElement;
    const box = document.createElement('div');
    box.id = 'opening';
    box.tabIndex = -1;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Story opening');
    const rest = [...document.body.children].filter(e => e.tagName !== 'SCRIPT');
    rest.forEach(e => { e.inert = true; });
    document.body.append(box);
    document.documentElement.classList.add('watching');
    let at = -1, timers = [], audio;
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    /* Sound, made on the spot: a low hum under everything, a boom on each impact. */
    function tone(from, to, len, vol, type = 'sine', wait = 0) {
      if (!audio) return;
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + wait;
      o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.03, len / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
    }
    const boom = () => { tone(120, 32, 1.2, 0.5); tone(70, 28, 0.5, 0.18, 'sawtooth'); };
    const chord = (notes, len, gap = 0) => notes.forEach((n, i) => tone(n, n, len, 0.07, 'triangle', i * gap));
    const MUSIC = [[110, 164.8, 220], [98, 146.8, 233], [82.4, 123.5, 174.6], [87.3, 130.8, 207.7], [73.4, 110, 155.6], [98, 146.8, 196], [130.8, 196, 261.6, 329.6, 392, 523.3]];

    function end() {
      timers.forEach(clearTimeout);
      removeEventListener('keydown', key);
      audio?.close().catch(() => {});
      rest.forEach(e => { e.inert = false; });
      document.documentElement.classList.remove('watching');
      box.remove();
      if (back?.isConnected) back.focus({ preventScroll: true });
      done();
    }
    function next() {
      timers.forEach(clearTimeout); timers = [];
      if (++at >= SCENES.length) return end();
      const s = SCENES[at];
      box.innerHTML = `<div class="reel ${s.type ? 'typing' : ''}">${s.art(scarf)}</div>${s.title ? '<h1 class="slam">Rank E</h1>' : ''}
<div class="caption ${s.title ? 'last' : ''}">${s.type ? '<p class="line"><code></code><i></i></p>' : ''}<p aria-live="polite">${s.text}</p>${s.title ? '<button class="go" id="op-go">Begin</button>' : ''}</div>
${s.title ? '' : `<div class="opbar"><button id="op-skip">Skip</button><span aria-hidden="true">${SCENES.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</span><button id="op-next">Next</button></div>`}`;
      if (s.title) { box.querySelector('#op-go').onclick = e => { e.stopPropagation(); end(); }; }
      else { box.querySelector('#op-skip').onclick = e => { e.stopPropagation(); end(); }; }
      box.focus({ preventScroll: true });
      chord(MUSIC[at], s.title ? 4 : (s.ms / 1000) * 0.95, s.title ? 0.09 : 0);
      if (s.hit) later(boom, calm ? 0 : s.hit);
      if (s.title) boom();
      if (s.type) {
        const code = box.querySelector('.line code'), reel = box.querySelector('.reel');
        const tamed = () => { reel.classList.add('tamed'); [261.6, 329.6, 392, 523.3].forEach((n, i) => tone(n, n, 1, 0.12, 'triangle', i * 0.12)); };
        if (calm) { code.textContent = s.type; tamed(); }
        else {
          [...s.type].forEach((_, i) => later(() => { code.textContent = s.type.slice(0, i + 1); tone(700 + (i % 3) * 60, 600, 0.05, 0.05, 'square'); }, 900 + i * 95));
          later(tamed, 900 + s.type.length * 95 + 500);
        }
      }
      if (s.ms && !calm) later(next, s.ms);
    }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); end(); } else if ((e.key === 'Enter' || e.key === ' ') && e.target === box) { e.preventDefault(); box.querySelector('.go, #op-next').click(); } else if (e.key === 'ArrowRight' && at >= 0 && at < SCENES.length - 1) next();
    }
    addEventListener('keydown', key);

    // Browsers only allow sound after a tap, so the opening waits for one.
    box.innerHTML = `<div class="reel">${svg(`${glow}${fill('#0b0e1c')}<g opacity=".5">${rays('#8fdcff')}</g>${gate('breathe')}`)}</div><div class="caption last"><button class="go" id="op-play">Play the opening</button><button class="plain" id="op-skip">Skip to the game</button></div>`;
    box.querySelector('#op-play').onclick = e => {
      e.stopPropagation();
      if (sound) try { audio = new AudioContext(); } catch { /* no sound available */ }
      next();
    };
    box.querySelector('#op-skip').onclick = e => { e.stopPropagation(); end(); };
    box.focus({ preventScroll: true });
    box.onclick = () => { if (at >= 0 && at < SCENES.length - 1) next(); };
  }
  root.Opening = { play };
})(window);
