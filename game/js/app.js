/* Player progress, screens and rewards. Progress is saved on this device only. */
{
  const { PARTS, GATES, QUIZ } = Content, KEY = 'rank-e-v1';
  const NAMES = ['Kairo', 'Nyx', 'Sable', 'Juno', 'Orin', 'Astra', 'Riven', 'Tavi', 'Zephyr', 'Isha', 'Dex', 'Mira'];
  const SCARVES = ['#ff5c46', '#ffd24a', '#5fe0b7', '#ff8fc4'];
  const STATS = { vit: ['Vitality', 'One more heart on every floor'], ins: ['Insight', 'One more hint on every floor'], foc: ['Focus', '10% more XP'] };
  const MAX = 5;
  const app = document.getElementById('app'), hud = document.getElementById('hud'), nav = document.getElementById('nav');
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const fresh = () => ({ v: 2, name: '', scarf: 0, xp: 0, bonus: 0, stats: { vit: 0, ins: 0, foc: 0 }, stars: {}, learn: {}, aca: 2, badges: {}, films: {}, lab: '', sound: true, open: false, day: { d: today(), clear: 0, three: 0, quiz: 0, paid: 0 } });

  // Saved text can come from a pasted code, so every value is checked before use.
  function clean(o) {
    const s = fresh(), num = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
    if (!o || typeof o !== 'object') return s;
    if (NAMES.includes(o.name)) s.name = o.name;
    s.scarf = num(o.scarf, SCARVES.length - 1);
    s.xp = num(o.xp, 1e6); s.bonus = num(o.bonus, 1e4);
    for (const k in STATS) s.stats[k] = num(o.stats?.[k], MAX);
    // Version 1 had only the six AI gates. They now sit after the four Python gates.
    const shift = o.v === 2 ? 0 : 4;
    GATES.forEach((_, g) => { for (let f = 0; f < 3; f++) { const n = num(o.stars?.[`${g - shift}-${f}`], 3); if (n) s.stars[`${g}-${f}`] = n; } });
    s.sound = o.sound !== false; s.open = o.open === true; s.skip = o.skip === true; s.seen = o.seen === true;
    Academy.MODULES.forEach((M, m) => {
      M.lessons.forEach((_, l) => { if (o.learn?.[`${m}-${l}`]) s.learn[`${m}-${l}`] = 1; });
      if (o.badges?.[m]) s.badges[m] = 1;
      if (o.films?.[m]) s.films[m] = 1;
    });
    // "True and False" became a lesson of its own, so the lesson after it moved on by one.
    if (o.aca !== 2 && o.learn?.['1-3']) s.learn['1-4'] = 1;
    if (typeof o.lab === 'string') s.lab = o.lab.slice(0, 2000);
    // Saves from before the academy keep every Python gate they could already enter.
    s.free = o.free === true || (!o.learn && Object.keys(s.stars).length > 0);
    if (o.day?.d === today()) for (const k of ['clear', 'three', 'quiz', 'paid']) s.day[k] = num(o.day[k], 1);
    return s;
  }
  let S;
  try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  const newDay = () => { if (S.day.d !== today()) { S.day = fresh().day; save(); } };

  const need = l => 60 + 20 * l;
  function level(xp) { let l = 1; while (xp >= need(l)) { xp -= need(l); l++; } return { l, into: xp, of: need(l) }; }
  const points = () => level(S.xp).l - 1 + S.bonus - Object.values(S.stats).reduce((a, b) => a + b, 0);
  const starsOf = (g, f) => S.stars[`${g}-${f}`] || 0;
  const tamed = g => starsOf(g, 2) > 0;
  const unlocked = (g, f) => S.open || starsOf(g, f) > 0 || (g === 0 && f === 0 && ready(0)) || (f ? starsOf(g, f - 1) > 0 : tamed(g - 1) && ready(g));
  // A Python gate opens once the academy modules before it are passed.
  const ready = g => S.free || g >= Academy.BEFORE.length || !!S.badges[Academy.BEFORE[g]];
  const modOpen = m => S.open || S.free || S.skip || m === 0 || !!S.badges[m - 1] || !!S.badges[m];
  const cleared = () => GATES.filter((_, g) => tamed(g)).length;
  // Your rank is the rank of the gate you have earned the right to enter.
  const rank = () => GATES[GATES.findLastIndex((_, g) => tamed(g)) + 1]?.rank ?? 'Sovereign';
  // The path: academy modules, each followed by the gate that uses them.
  const nextModule = () => {
    if (S.skip || (S.free && tamed(3))) return -1;
    const m = Academy.MODULES.findIndex((_, i) => !S.badges[i]), g = [0, 1, 2, 3].find(i => !tamed(i));
    return m < 0 || (g !== undefined && m > Academy.BEFORE[g]) ? -1 : m;
  };
  const next = () => {
    const m = nextModule(), n = nextFloor();
    if (m >= 0) return { m, label: `Next: ${Academy.MODULES[m].name}`, go: () => Aca.open(m) };
    return n ? { n, label: `Next: ${GATES[n[0]].name}`, go: () => play(...n) } : { label: 'Continue', go: home };
  };
  const nextFloor = () => {
    const n = GATES.length, from = S.skip ? PARTS[1].from : 0;
    for (let i = 0, g = from; i < n; i++, g = (g + 1) % n) for (let f = 0; f < 3; f++) if (!starsOf(g, f)) return [g, f];
    return null;
  };

  let audio;
  function beep(freq, len = 0.09) {
    if (!S.sound) return;
    try {
      audio = audio || new AudioContext();
      const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
      o.type = 'triangle'; o.frequency.value = freq;
      v.gain.setValueAtTime(0.12, t); v.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len);
    } catch { /* no sound available */ }
  }
  const tune = notes => notes.forEach((n, i) => setTimeout(() => beep(n, 0.25), i * 110));

  let run = 0; // goes up on every screen change, so a floor you left cannot act on the new screen
  const $ = q => app.querySelector(q), $$ = q => [...app.querySelectorAll(q)];
  function show(html, cls, tab) {
    run++;
    app.className = cls; app.innerHTML = html;
    document.body.classList.toggle('playing', cls.startsWith('play'));
    window.scrollTo(0, 0);
    drawHud();
    const tabs = [['home', 'Gates'], ['academy', 'Academy'], ['daily', 'Daily'], ['team', 'Machines'], ['status', 'Status']];
    nav.hidden = !S.name || cls.startsWith('play');
    nav.innerHTML = tabs.map(([k, l]) => `<button data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${l}${(k === 'status' && points() > 0) || (k === 'daily' && !S.day.paid) ? '<i class="dot"></i>' : ''}</button>`).join('');
    nav.querySelectorAll('button').forEach(b => b.onclick = () => ({ home, academy: Aca.path, daily, team, status })[b.dataset.k]());
  }
  function drawHud() {
    hud.hidden = !S.name;
    const v = level(S.xp);
    hud.innerHTML = `<b class="rank" title="Your rank">${rank() === 'Sovereign' ? 'S+' : rank()}</b><div><p><strong>${S.name}</strong> <span>Level ${v.l}</span><em>${v.into} / ${v.of} XP</em></p><i class="xp"><u style="width:${v.into / v.of * 100}%"></u></i></div>`;
  }

  /* ---------- Start ---------- */
  function start() {
    let pick = '', list = AI.shuffle(NAMES, Math.random).slice(0, 6), sc = 0;
    const draw = () => {
      show(`<div class="hero-art">${Art.scene(GATES[0].color, GATES[0].dark, 0, false, SCARVES[sc])}<h1>Rank E</h1></div>
<section class="sheet"><p class="lead">Gates have opened across the city. Inside are wild machines that were never trained. Swords do nothing to them.</p><p>First you learn to command machines in Python. Then you teach them to learn. Then you lead a whole team of AIs. Everyone starts at rank E.</p>
<h2>Choose your hunter name</h2><div class="tiles">${list.map(n => `<button data-n="${n}" aria-pressed="${pick === n}">${n}</button>`).join('')}</div>
<h2>Choose your scarf</h2><div class="tiles">${SCARVES.map((c, i) => `<button class="sw" data-s="${i}" aria-pressed="${sc === i}" aria-label="Scarf ${i + 1}" style="background:${c}"></button>`).join('')}</div>
<button class="go" ${pick ? '' : 'disabled'}>Begin</button></section>`, 'start');
      $$('[data-n]').forEach(b => b.onclick = () => { pick = b.dataset.n; keep(); });
      $$('[data-s]').forEach(b => b.onclick = () => { sc = +b.dataset.s; keep(); });
      $('.go').onclick = () => { S.name = pick; S.scarf = sc; save(); Aca.open(0); };
    };
    const keep = () => { const y = scrollY; draw(); window.scrollTo(0, y); };
    draw();
  }

  /* ---------- Gates ---------- */
  function home() {
    newDay();
    const N = next(), M = N.m === undefined ? null : Academy.MODULES[N.m];
    const n = nextFloor(), g = n ? n[0] : GATES.length - 1, G = GATES[g];
    show(`<div class="hero-art">${Art.scene(G.color, G.dark, g, !n, SCARVES[S.scarf])}<div class="cap"><h1>${M ? M.name : n ? G.name : 'All gates cleared'}</h1><p>${M ? `${M.pitch} Pass the exam to win the ${M.badge} badge.` : n ? G.intro : 'Every machine follows you now. Go back for the stars you missed.'}</p>${M ? `<button class="go" id="next">Open module ${N.m + 1}</button>` : n ? `<button class="go" id="next">Enter: ${G.floors[n[1]].name}</button>` : ''}</div></div>
${PARTS.map((P, p) => `<section class="part"><h2>${P.name}</h2><p>${P.text}</p>${p === 0 && !tamed(3) ? '<button class="plain" id="skip">I already know Python. Test me</button>' : ''}</section>${p === 0 ? `<div class="mods-in"><article class="join">${Art.pyro(76)}<div><h3>Python Academy</h3><p>${Aca.count()} of ${Academy.MODULES.length} badges. Each badge brings you closer to the next gate.</p></div><div class="shields">${Academy.MODULES.map((x, m) => `<button data-b="${m}" aria-label="${x.name}${S.badges[m] ? ', badge earned' : ''}" ${modOpen(m) ? '' : 'disabled'}>${Art.badge(x, !!S.badges[m], 58)}</button>`).join('')}</div><button class="plain" id="aca">Open the academy</button></article></div>` : ''}<section class="gates">${GATES.slice(P.from, PARTS[p + 1]?.from).map((x, k0) => {
      const i = P.from + k0;
      const open = unlocked(i, 0);
      return `<article class="gate ${open ? '' : 'locked'}" style="--c:${x.color}"><b class="rk">${x.rank}</b><div><h2>${x.name}</h2><p>${open ? x.topic : `${x.topic}. ${!ready(i) ? `Earn the ${Academy.MODULES[Academy.BEFORE[i]].badge} badge first` : `Tame ${GATES[i - 1].machine} first`}`}</p>${open ? `<div class="floors">${x.floors.map((f, k) => `<button data-g="${i}" data-f="${k}" ${unlocked(i, k) ? '' : 'disabled'}><span>${f.name}</span><span class="st" aria-label="${starsOf(i, k)} of 3 stars">${[1, 2, 3].map(q => Art.star(starsOf(i, k) >= q)).join('')}</span></button>`).join('')}</div>` : ''}</div></article>`;
    }).join('')}</section>`).join('')}`, 'home', 'home');
    if ($('#skip')) $('#skip').onclick = () => play(3, 2);
    if ($('#next')) $('#next').onclick = N.go;
    $('#aca').onclick = () => Aca.path();
    $$('[data-b]').forEach(b => b.onclick = () => Aca.module(+b.dataset.b));
    $$('[data-g]').forEach(b => b.onclick = () => play(+b.dataset.g, +b.dataset.f));
  }

  /* ---------- A floor ---------- */
  function play(g, f) {
    const G = GATES[g], F = G.floors[f];
    let hearts = 3 + S.stats.vit, misses = 0, hints = 1 + S.stats.ins, over = false;
    const full = hearts;
    show(`<div class="top" style="--c:${G.color}"><button class="back" aria-label="Leave the gate">Leave</button><div><small>${G.name}</small><h1>${F.name}</h1></div><div class="hearts" id="hp"></div></div>
<div class="talk" style="--c:${G.color}">${Art.machine(g, tamed(g), 92)}<p id="say" aria-live="polite">${F.goal}</p></div>
<div id="board"></div><div class="dock"><button class="hint">Hint (${hints})</button><button class="go" id="act" disabled></button></div>`, 'play');
    const me = run, live = () => me === run, act = $('#act');
    const hp = () => { $('#hp').innerHTML = Array.from({ length: full }, (_, i) => Art.heart(i < hearts)).join(''); $('#hp').setAttribute('aria-label', `${hearts} hearts left`); };
    const say = t => { if (live()) $('#say').textContent = t; };
    hp();
    $('.back').onclick = home;
    $('.hint').onclick = e => {
      if (!hints) return;
      hints--; say(F.hint); window.scrollTo({ top: 0 });
      e.target.textContent = `Hint (${hints})`; e.target.disabled = !hints;
    };
    let last = 'Train and test';
    const api = {
      board: $('#board'), r: AI.rng(Date.now() % 1e9), scarf: SCARVES[S.scarf], say, beep: x => live() && beep(x),
      // If you leave the floor mid-animation, the promise never settles and the floor simply stops.
      wait: ms => new Promise(ok => setTimeout(() => live() && ok(), matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.min(ms, 120) : ms)),
      action(label, fn) {
        if (!live() || over) return;
        act.hidden = label === null && !fn;
        if (label) last = label;
        act.textContent = last; act.disabled = !fn; act.onclick = fn || null;
      },
      miss(text) {
        if (!live()) return false;
        misses++; hearts--; hp(); beep(130, 0.3); say(text);
        const t = $('.talk'); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (hearts > 0) return true;
        act.hidden = false; act.disabled = false; act.textContent = 'See what happened';
        act.onclick = () => lose(g, f); over = true;
        api.board.inert = true;
        return false;
      },
      win(text) {
        if (!live() || over) return;
        $('.talk svg').outerHTML = Art.machine(g, true, 92);
        say(text); tune([392, 523, 659, 784]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        act.hidden = false; act.disabled = false; act.textContent = 'Claim reward';
        act.onclick = () => reward(g, f, Math.max(1, 3 - misses)); over = true;
      },
    };
    Floors[g][f](api);
  }
  function lose(g, f) {
    S.xp += 10; save();
    const G = GATES[g];
    show(`<section class="sheet result"><div class="mid">${Art.machine(g, false, 170)}</div><h1>The gate pushed you out</h1><p class="lead">You keep 10 XP for the attempt. A model gets better by being wrong and adjusting. So do you.</p><div class="note"><h2>Before you go back in</h2><p>${G.floors[f].hint}</p></div><button class="go" id="again">Go back in</button><button class="plain" id="out">Return to the gates</button></section>`, 'end');
    $('#again').onclick = () => play(g, f);
    $('#out').onclick = home;
  }
  function reward(g, f, stars) {
    newDay();
    const G = GATES[g], F = G.floors[f], old = starsOf(g, f), was = level(S.xp).l, wasRank = rank(), first = !old;
    const xp = Math.round((first ? (60 + g * 10) * (f === 2 ? 1.5 : 1) + stars * 15 : 10 + Math.max(0, stars - old) * 15) * (1 + S.stats.foc * 0.1));
    S.xp += xp; S.stars[`${g}-${f}`] = Math.max(old, stars);
    if (g === 3 && f === 2 && !tamed(2)) S.skip = true;
    S.day.clear = 1; if (stars === 3) S.day.three = 1;
    save();
    const part = first && f === 2 ? PARTS.findIndex((P, i) => g === (PARTS[i + 1]?.from ?? GATES.length) - 1) : -1;
    const now = level(S.xp).l, up = rank() !== wasRank, joined = f === 2 && first, m = nextModule(), n = nextFloor(), go = m >= 0 && f === 2;
    if (now > was) tune([523, 659, 784, 1046, 1318]);
    show(`<section class="sheet result" style="--c:${G.color}">${joined ? `<div class="mid">${Art.machine(g, true, 190)}</div><h1>${G.machine} joins you</h1>` : '<h1>Floor cleared</h1>'}
<div class="stars" aria-label="${stars} of 3 stars">${[1, 2, 3].map(q => Art.star(stars >= q)).join('')}</div>
<div class="gain"><p><b>+${xp}</b> XP</p>${now > was ? `<p><b>Level ${now}</b> ${now - was} stat ${now - was === 1 ? 'point' : 'points'} earned</p>` : ''}${up ? `<p><b>Rank ${rank()}</b> ${rank() === 'Sovereign' ? 'The highest there is' : 'Your rank went up'}</p>` : ''}${part >= 0 ? `<p><b>${PARTS[part].name.split(':')[0]} complete</b> ${PARTS[part + 1]?.name.split(': ')[1] ? `Next: ${PARTS[part + 1].name.split(': ')[1]}` : 'You lead them all'}</p>` : ''}</div>
<div class="note"><h2>What you just did</h2><p>${F.lesson}</p></div>
${f === 2 ? `<div class="note"><h2>Outside the game</h2><p>${G.real}</p></div><details><summary>See it as Python</summary><pre><code>${esc(G.code)}</code></pre></details>` : ''}
<button class="go" id="on">${go ? next().label : n ? (unlocked(...n) && (n[0] === g) ? `Next: ${GATES[n[0]].floors[n[1]].name}` : 'Continue') : 'Continue'}</button>${stars < 3 ? '<button class="plain" id="again">Replay for three stars</button>' : ''}</section>`, 'end');
    $('#on').onclick = () => go ? next().go() : (n && n[0] === g ? play(...n) : home());
    if (stars < 3) $('#again').onclick = () => play(g, f);
  }
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ---------- Daily ---------- */
  function daily() {
    newDay();
    const D = S.day, done = D.clear && D.three && D.quiz;
    const q = [['clear', 'Clear any floor'], ['three', 'Clear a floor with three stars'], ['quiz', 'Finish training: three quick questions']];
    show(`<section class="sheet"><h1>Daily quest</h1><p class="lead">Finish all three for 60 XP and one stat point. Miss a day and nothing bad happens.</p>
<ul class="quests">${q.map(([k, t]) => `<li class="${D[k] ? 'done' : ''}"><i></i>${t}</li>`).join('')}</ul>
${D.paid ? '<p class="lead">Reward claimed. A new quest opens tomorrow.</p>' : `<button class="go" id="claim" ${done ? '' : 'disabled'}>Claim reward</button>`}
${D.quiz ? '' : '<button class="plain" id="train">Start training</button>'}<div id="quiz"></div></section>`, 'page', 'daily');
    const c = $('#claim'), t = $('#train');
    if (c) c.onclick = () => { S.day.paid = 1; S.xp += 60; S.bonus++; save(); tune([523, 659, 784]); daily(); };
    if (t) t.onclick = () => { t.hidden = true; quiz(); };
  }
  function quiz() {
    const seen = QUIZ.filter(q => starsOf(q[0], 0)), pool = seen.length >= 3 ? seen : QUIZ.filter(q => q[0] < 2);
    const set = AI.shuffle(pool, Math.random).slice(0, 3);
    let i = 0;
    const box = $('#quiz');
    const draw = () => {
      const [, q, opts, right, why] = set[i];
      box.innerHTML = `<p class="count">Question ${i + 1} of 3</p><p class="situation">${q}</p><div class="opts">${opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div>`;
      box.querySelectorAll('button').forEach(b => b.onclick = () => {
        const ok = +b.dataset.k === right;
        beep(ok ? 560 : 150);
        box.querySelectorAll('button').forEach((x, k) => { x.disabled = true; if (k === right) x.classList.add('yes'); });
        if (!ok) b.classList.add('no');
        box.insertAdjacentHTML('beforeend', `<p class="src">${why}</p><button class="go">${i < 2 ? 'Next question' : 'Finish training'}</button>`);
        box.lastElementChild.onclick = () => { if (++i < 3) return draw(); S.day.quiz = 1; S.xp += 20; save(); daily(); };
      });
    };
    draw();
  }

  /* ---------- Machines ---------- */
  function team() {
    show(`<section class="sheet wide"><h1>Your machines</h1><p class="lead">${cleared()} of ${GATES.length} tamed. Each one remembers what you taught it.</p><div class="team">${GATES.map((x, g) => tamed(g)
      ? `<article style="--c:${x.color}"><div class="port">${Art.machine(g, true, 130)}</div><h2>${x.machine}</h2><p><b>${x.topic}.</b> ${x.floors[2].lesson}</p><p>${x.real}</p><details><summary>See it as Python</summary><pre><code>${esc(x.code)}</code></pre></details></article>`
      : `<article class="off"><div class="port">${Art.machine(g, false, 130)}</div><h2>Unknown machine</h2><p>Waiting in ${x.name}, rank ${x.rank}.</p></article>`).join('')}</div></section>`, 'page', 'team');
  }

  /* ---------- Status ---------- */
  function status(msg = '') {
    const p = points(), total = Object.values(S.stars).reduce((a, b) => a + b, 0);
    show(`<section class="sheet"><h1>Status</h1><dl class="facts"><div><dt>Rank</dt><dd>${rank() === 'Sovereign' ? 'S+' : rank()}</dd></div><div><dt>Level</dt><dd>${level(S.xp).l}</dd></div><div><dt>Badges</dt><dd>${Aca.count()} of ${Academy.MODULES.length}</dd></div><div><dt>Stars</dt><dd>${total} of ${GATES.length * 9}</dd></div></dl>
<h2>${p > 0 ? `${p} stat ${p === 1 ? 'point' : 'points'} to spend` : 'Stats'}</h2>${Object.entries(STATS).map(([k, [n, d]]) => `<div class="stat"><div><b>${n}</b><small>${d}</small></div><span class="pips" aria-label="${S.stats[k]} of ${MAX}">${Array.from({ length: MAX }, (_, i) => `<i class="${i < S.stats[k] ? 'on' : ''}"></i>`).join('')}</span><button data-k="${k}" ${p > 0 && S.stats[k] < MAX ? '' : 'disabled'} aria-label="Raise ${n}">+</button></div>`).join('')}
<h2>Settings</h2><button class="plain" id="intro">Watch the opening again</button><button class="plain" id="snd">Sound is ${S.sound ? 'on' : 'off'}</button>
<details ${msg ? 'open' : ''}><summary>For teachers and parents</summary><p>Progress stays on this device. The game has no accounts, collects nothing and uses made-up names.</p>
<label class="chk"><input type="checkbox" id="openall" ${S.open ? 'checked' : ''}> Open every floor, to look around</label>
<label for="code">Save code. Copy it to another device, or paste one here.</label><textarea id="code" rows="3" spellcheck="false">${btoa(JSON.stringify(S))}</textarea>
<div class="tools"><button id="copy">Copy code</button><button id="load">Load pasted code</button><button id="wipe">Start over</button></div><p id="msg" role="status">${msg}</p></details></section>`, 'page', 'status');
    $$('[data-k]').forEach(b => b.onclick = () => { S.stats[b.dataset.k]++; save(); beep(660); status(); });
    $('#intro').onclick = opening;
    $('#snd').onclick = () => { S.sound = !S.sound; save(); beep(520); status(); };
    $('#openall').onchange = e => { S.open = e.target.checked; save(); };
    $('#copy').onclick = async () => {
      try { await navigator.clipboard.writeText($('#code').value); $('#msg').textContent = 'Copied.'; } catch { $('#code').select(); $('#msg').textContent = 'Press copy on your keyboard.'; }
    };
    $('#load').onclick = () => {
      try {
        const s = clean(JSON.parse(atob($('#code').value.trim())));
        if (!s.name) throw 0;
        S = s; save(); status('Loaded.');
      } catch { $('#msg').textContent = 'That code is not complete. Your progress has not changed.'; }
    };
    let sure = false;
    $('#wipe').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Tap again to erase everything'; return; } S = fresh(); save(); start(); opening(); };
  }

  const Aca = AcademyUI({
    state: () => S, save, show, app, beep, tune, home, unlocked: modOpen, next,
    live: () => { const me = run; return () => me === run; },
    gain(n) { const was = level(S.xp).l, xp = Math.round(n * (1 + S.stats.foc * 0.1)); newDay(); S.xp += xp; save(); drawHud(); const now = level(S.xp).l; return { xp, level: now > was ? now : 0 }; },
  });

  // Plays over the screen that comes next, once for each player.
  const opening = () => Opening.play({ scarf: SCARVES[S.scarf], sound: S.sound, done: () => { S.seen = true; save(); window.scrollTo(0, 0); } });

  try { history.scrollRestoration = 'manual'; } catch { /* not allowed here */ }
  S.name ? home() : start();
  if (!S.seen) opening();
}
