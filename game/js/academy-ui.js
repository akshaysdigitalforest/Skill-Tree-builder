/* Screens for the Python Academy: the path of modules, lessons with a runnable editor and memory view,
   small toys, exams, the badge ceremony and the free code lab.
   app.js calls AcademyUI(hooks) once and gives it the pieces it needs. */
(function (root) {
  const { MODULES, EXAM, right, level, put, exam } = root.Academy;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const all = (el, q) => [...el.querySelectorAll(q)];
  // Colours for code. Text stays exactly the same, only wrapped.
  const PART = /(#.*)|((?:\bf)?"(?:[^"\\\n]|\\.)*"?|(?:\bf)?'(?:[^'\\\n]|\\.)*'?)|\b(True|False|None)\b|\b(and|as|break|class|continue|def|del|elif|else|except|finally|for|from|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\()/g, HUE = ['', 'c', 's', 'b', 'k', 'n', 'f'];
  const hl = src => { let o = '', at = 0; for (const x of src.matchAll(PART)) { o += esc(src.slice(at, x.index)); at = x.index + x[0].length; o += `<span class="h-${HUE[x.findIndex((g, i) => i && g !== undefined)]}">${esc(x[0])}</span>`; } return o + esc(src.slice(at)); };
  const run = code => Py.run(code, { __watch: true });

  /* ---------- Memory view: draws each variable as what it is ---------- */
  function thing(d, deep = 0) {
    if (d.chars) return d.chars.length ? `<div class="m-str">${d.chars.map((c, i) => `<span><b>${c === ' ' ? '&middot;' : c === '\n' ? '\\n' : esc(c)}</b>${deep ? '' : `<i>${i}</i>`}</span>`).join('')}</div>` : '<em class="m-none">empty text</em>';
    if (d.blueprint) return `<div class="m-blue"><b>blueprint</b>${d.blueprint.map(k => `<span>${esc(k)}</span>`).join('') || '<span>empty</span>'}</div>`;
    if (d.pairs) return `<div class="${d.object ? 'm-obj' : 'm-dict'}">${d.object ? `<b>${esc(d.text)}</b>` : ''}${d.pairs.map(([k, v]) => `<div><span>${esc(k)}</span>${thing(v, deep + 1)}</div>`).join('') || '<em class="m-none">empty</em>'}</div>`;
    if (d.items) return d.items.length ? `<div class="m-list ${d.type}">${d.items.map((x, i) => `<div>${thing(x, deep + 1)}${d.type === 'set' ? '' : `<i>${i}</i>`}</div>`).join('')}</div>` : `<em class="m-none">empty ${d.type}</em>`;
    return `<b class="m-val ${d.type}">${esc(d.text)}</b>`;
  }
  const memory = (mem, old) => mem.map(([k, d]) => {
    const now = JSON.stringify(d), was = old?.get(k);
    old?.set(k, now);
    return `<div class="m-var ${old && was !== now ? 'new' : ''}"><p><b>${esc(k)}</b><small>${d.blueprint ? 'class' : d.type}</small></p>${thing(d)}</div>`;
  }).join('') || '<p class="m-empty">No variables here.</p>';

  const KEYS = ['    ', ':', '()', '[]', '{}', '"', '=', '.', ',', '_', '#', '%'];
  function editor(box, text, rows, onInput) {
    box.innerHTML = `<label class="sr" for="src">Your program</label><div class="src-box"><pre class="src-in" aria-hidden="true"></pre><textarea id="src" class="src-in" rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div><div class="keys" aria-label="Quick keys">${KEYS.map((x, i) => `<button data-k="${esc(x)}" ${i ? '' : 'aria-label="Indent four spaces"'}>${i ? esc(x) : 'indent'}</button>`).join('')}</div>`;
    const ta = box.querySelector('textarea'), back = box.querySelector('pre');
    // The coloured copy sits behind the text you type into. The box grows with the program.
    ta.paint = () => { back.innerHTML = hl(ta.value) + '\n '; ta.rows = Math.max(rows, ta.value.split('\n').length + 1); back.scrollLeft = ta.scrollLeft; };
    ta.onscroll = () => { back.scrollLeft = ta.scrollLeft; back.scrollTop = ta.scrollTop; };
    ta.value = text; ta.paint();
    const type = (s, back = 0) => { ta.focus(); ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.selectionStart = ta.selectionEnd -= back; ta.paint(); onInput?.(); };
    ta.oninput = () => { ta.paint(); onInput?.(); };
    ta.onkeydown = e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ta.onrun?.(); return; }
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      const l = ta.value.slice(0, ta.selectionStart).split('\n').pop();
      type('\n' + l.match(/^ */)[0] + (/:\s*$/.test(l) ? '    ' : ''));
    };
    all(box, '[data-k]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => type(b.dataset.k, /^(\(\)|\[\]|\{\})$/.test(b.dataset.k) ? 1 : 0); });
    return ta;
  }

  // An editor, a run button, and a player that steps through the program line by line.
  function bench(box, code, { beep, wait, onRun, tries = [] }) {
    box.innerHTML = `<div class="b-in"><div class="b-bar"><b>Your program</b><button class="reset" hidden>Start over</button><button class="run" title="Ctrl + Enter">Run</button></div><div class="b-ed"></div>${tries.length ? `<div class="tries"><b>Try</b>${tries.map((t, i) => `<button data-try="${i}">${t[0]}</button>`).join('')}</div>` : ''}</div><div class="b-side"><p class="b-wait">Press Run. What the program prints appears here, and you can watch what it keeps in memory.</p><div class="b-out" hidden><h2>Screen</h2><pre id="out" aria-live="polite" aria-label="Printed output"></pre><p class="err" role="alert" hidden></p><div class="b-mem"><h2>Inside the memory</h2><div class="scrub"><button data-go="-1" aria-label="One step back">&lsaquo;</button><input type="range" min="0" value="0" aria-label="Step through the program"><button data-go="1" aria-label="One step forward">&rsaquo;</button></div><ol class="code" id="view"></ol><div class="mem"></div></div></div></div>`;
    const q = s => box.querySelector(s), ta = editor(q('.b-ed'), code, 4, () => { q('.reset').hidden = ta.value === code; });
    const fill = c => { ta.value = c; ta.paint(); q('.reset').hidden = c === code; };
    let job = 0, res, src;
    const slider = q('input');
    function at(i, old) {
      const e = res.events[i];
      slider.value = i;
      const done = i === res.events.length - 1;
      all(box, '#view li').forEach((l, j) => l.classList.toggle('on', j === e.line - 1 && (!done || !!res.error)));
      q('#out').textContent = res.out.slice(0, done ? undefined : e.out).slice(-40).join('\n') || (done ? '(nothing was printed)' : '');
      q('.mem').innerHTML = memory(e.mem, old);
      q('.err').hidden = !(done && res.error);
    }
    async function go(show = true) {
      const me = ++job;
      src = ta.value.replace(/\s+$/, ''); res = run(src);
      q('.b-out').hidden = false; q('.b-wait').hidden = true;
      const E = res.error;
      q('.err').textContent = E ? `${E.type} on line ${E.line}: ${E.msg}` : '';
      const n = res.events.length;
      q('.b-mem').hidden = !n;
      if (!n) { q('#out').textContent = '(it did not start)'; q('.err').hidden = false; beep(170); onRun?.(res); return; }
      q('#view').innerHTML = src.split('\n').map(l => `<li><code>${hl(l) || ' '}</code></li>`).join('');
      slider.max = n - 1;
      if (show) q('.b-out').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      onRun?.(res);
      const old = new Map(), hop = Math.max(1, Math.ceil(n / 24));
      for (let i = 0; i < n - 1; i += hop) { at(i, old); await wait(Math.max(60, Math.min(420, 3600 / n))); if (me !== job || !q('#view')) return; }
      at(n - 1, old); beep(E ? 170 : 620);
    }
    q('.run').onclick = ta.onrun = () => go();
    q('.reset').onclick = () => { job++; fill(code); ta.focus(); beep(300); };
    slider.oninput = () => { job++; at(+slider.value); };
    all(box, '[data-go]').forEach(b => b.onclick = () => { job++; at(Math.max(0, Math.min(res.events.length - 1, +slider.value + +b.dataset.go))); beep(420); });
    all(box, '[data-try]').forEach(b => b.onclick = () => { fill(tries[+b.dataset.try][1]); all(box, '[data-try]').forEach(x => x.setAttribute('aria-pressed', x === b)); go(); });
    return { set: fill, go };
  }

  /* ---------- Toys: the idea in your hands before the code ---------- */
  const tiles = (s, on = () => false) => `<div class="m-str big-str">${[...s].map((c, i) => `<span class="${on(i) ? 'on' : ''}" style="animation-delay:${i * 28}ms"><b>${c === ' ' ? '&middot;' : esc(c)}</b><i>${i}</i></span>`).join('')}</div>`;
  const dial = (id, name, v) => `<div class="dial"><span>${name}</span><button data-d="${id}" data-v="-1" aria-label="Lower ${name}">&minus;</button><b>${v}</b><button data-d="${id}" data-v="1" aria-label="Raise ${name}">+</button></div>`;
  const TOYS = {
    // String Forge: hammer a word with methods and watch the letters change.
    forge(box, { beep }) {
      const start = '  Fire Gate ', OPS = ['.upper()', '.lower()', '.title()', '.strip()', '.replace("Gate", "Ball")', '.replace("e", "3")', '[::-1]'];
      let ops = [];
      const draw = () => {
        const code = `"${start}"${ops.join('')}`, now = Py.run(`print(${code})`).out[0];
        box.innerHTML = `<h2>The String Forge</h2><p>Tap a tool to hammer the word. The dots are spaces.</p>${tiles(now)}<p class="forge-code"><code>${esc(code)}</code></p><div class="bank">${OPS.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}<button class="undo" ${ops.length ? '' : 'disabled'}>Undo</button></div>`;
        all(box, '[data-o]').forEach(b => b.onclick = () => { if (ops.length < 6) ops.push(OPS[+b.dataset.o]); else ops = [OPS[+b.dataset.o]]; beep(260 + ops.length * 70, 0.16); draw(); });
        box.querySelector('.undo').onclick = () => { ops.pop(); beep(240); draw(); };
      };
      draw();
    },
    slicer(box, { beep }) {
      const w = 'DUNGEON'; let a = 0, z = 4;
      const draw = () => {
        box.innerHTML = `<h2>The Slicer</h2><p>Move the two blades. The second blade cuts before its number.</p>${tiles(w, i => i >= a && i < z)}${dial('a', 'Start', a)}${dial('z', 'Stop', z)}<p class="forge-code"><code>"${w}"[${a}:${z}]</code> gives <b>${esc(Py.str(w.slice(a, Math.max(a, z)), true))}</b></p>`;
        all(box, '[data-d]').forEach(b => b.onclick = () => { const v = +b.dataset.v; if (b.dataset.d === 'a') a = Math.max(0, Math.min(w.length, a + v)); else z = Math.max(0, Math.min(w.length, z + v)); beep(300 + (z - a) * 40); draw(); });
      };
      draw();
    },
    // Sort values into the four types.
    types(box, { beep }) {
      const SET = [['42', 'int'], ['"42"', 'str'], ['4.2', 'float'], ['True', 'bool'], ['"True"', 'str'], ['0', 'int'], ['7.0', 'float'], ['False', 'bool'], ['"hi"', 'str'], ['-5', 'int']];
      let left = AI.shuffle(SET, Math.random).slice(0, 7), got = 0, note = 'What type is it?';
      const draw = () => {
        const v = left[0];
        box.innerHTML = `<h2>Type scanner</h2><p aria-live="polite">${v ? note : `All ${got} sorted. Your eyes are trained.`}</p>${v ? `<div class="scan-val"><code>${esc(v[0])}</code></div><div class="quad">${['int', 'float', 'str', 'bool'].map(t => `<button data-t="${t}">${t}</button>`).join('')}</div>` : '<button class="plain" id="again">Scan more</button>'}`;
        if (!v) { box.querySelector('#again').onclick = () => { left = AI.shuffle(SET, Math.random).slice(0, 7); got = 0; note = 'What type is it?'; draw(); }; return; }
        all(box, '[data-t]').forEach(b => b.onclick = () => {
          if (b.dataset.t === v[1]) { got++; left.shift(); note = 'Yes. Next one.'; beep(520 + got * 30); draw(); } else { beep(160); b.disabled = true; box.querySelector('p').textContent = v[1] === 'str' ? 'Look for quotes. Quotes always mean text.' : v[1] === 'float' ? 'Look for the decimal point.' : v[1] === 'bool' ? 'No quotes, and only two values like this exist.' : 'No quotes, no point. A plain whole number.'; }
        });
      };
      draw();
    },
    // Set start, stop and step, and see which stairs the loop touches.
    stairs(box, { beep }) {
      let v = { a: 0, z: 6, s: 2 };
      const draw = () => {
        const on = []; for (let i = v.a; i < v.z; i += v.s) on.push(i);
        box.innerHTML = `<h2>The Stair Machine</h2><p>The loop lands on the lit stairs. It never lands on the stop number.</p><div class="stairs">${Array.from({ length: 11 }, (_, i) => `<span class="${on.includes(i) ? 'on' : ''} ${i === v.z ? 'stop' : ''}" style="height:${18 + i * 7}px">${i}</span>`).join('')}</div>${dial('a', 'Start', v.a)}${dial('z', 'Stop', v.z)}${dial('s', 'Step', v.s)}<p class="forge-code"><code>range(${v.a}, ${v.z}, ${v.s})</code> gives <b>${on.join(', ') || 'nothing'}</b></p>`;
        all(box, '[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; v[k] = Math.max(k === 's' ? 1 : 0, Math.min(k === 's' ? 5 : 10, v[k] + +b.dataset.v)); beep(300 + on.length * 40); draw(); });
      };
      draw();
    },
    // One blueprint, many objects.
    factory(box, { beep }) {
      const NAMES = ['Nyx', 'Orin', 'Dex', 'Isha', 'Riven', 'Mira'], made = [];
      const draw = () => {
        box.innerHTML = `<h2>The Hero Factory</h2><p>One blueprint can build as many heroes as you like. Tap a hero to hit it. Only that one loses hp.</p><div class="plant"><div class="m-blue"><b>class Hero</b><span>name</span><span>hp</span></div>${made.map((h, i) => `<button class="m-obj" data-h="${i}"><b>Hero</b><div><span>name</span><b class="m-val str">"${h.name}"</b></div><div><span>hp</span><b class="m-val int">${h.hp}</b></div></button>`).join('')}</div><button class="plain" id="build" ${made.length > 5 ? 'disabled' : ''}>${made.length > 5 ? 'The factory is full' : `Build Hero("${NAMES[made.length]}", 100)`}</button>`;
        const b = box.querySelector('#build');
        b.onclick = () => { made.push({ name: NAMES[made.length], hp: 100 }); beep(420 + made.length * 60, 0.2); draw(); };
        all(box, '[data-h]').forEach(x => x.onclick = () => { const h = made[+x.dataset.h]; h.hp = Math.max(0, h.hp - 25); beep(200); draw(); });
      };
      draw();
    },
  };
  // Which lesson each toy appears in: module, lesson.
  const WHERE = { '1-3': 'types', '3-1': 'forge', '3-2': 'forge', '3-3': 'slicer', '5-0': 'stairs', '9-0': 'factory' };

  /* ---------- One question ---------- */
  // Calls done(ok, why). In an exam there is one go; in practice you go on until it is right.
  function question(box, t, { r, beep, once, done, action }) {
    const why = (ok, text) => `<p class="verdict ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Correct.' : once ? 'Not this time.' : 'Not yet.'}</b> ${esc(text)}</p>`;
    const code = src => `<ol class="code">${src.split('\n').map(l => `<li><code>${hl(l) || ' '}</code></li>`).join('')}</ol>`;
    const slot = () => box.querySelector('#why');
    if (t.q === 'out' || t.q === 'pick') {
      const ans = t.q === 'out' ? right(t) : t.opts[t.right], opts = AI.shuffle(t.q === 'out' ? [ans, ...t.wrong] : t.opts, r);
      if (t.opts?.some(o => /^(All|Both|None) /.test(o))) opts.sort((a, b) => t.opts.indexOf(a) - t.opts.indexOf(b));
      box.innerHTML = `<p class="situation">${t.q === 'out' ? 'What appears on the screen?' : esc(t.ask)}</p>${t.q === 'out' ? code(t.code) : ''}<div class="opts ${t.q === 'out' ? 'mono' : ''}">${opts.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="why"></div>`;
      all(box, '[data-o]').forEach(b => b.onclick = () => {
        const ok = opts[+b.dataset.o] === ans;
        beep(ok ? 620 : 160);
        b.classList.add(ok ? 'yes' : 'no'); b.disabled = true;
        if (ok || once) all(box, '[data-o]').forEach(x => { x.disabled = true; if (opts[+x.dataset.o] === ans) x.classList.add('yes'); });
        slot().innerHTML = why(ok, ok || once ? t.why || (ok ? 'That is exactly what it prints.' : 'The right answer is marked. Read the code from the top, one line at a time.') : 'Read the code from the top, one line at a time.');
        if (ok || once) done(ok);
      });
      return;
    }
    const L = level(t), want = L.cases[0].out;
    let picks = t.q === 'fill' ? t.sol.map(() => null) : null, bank = picks && AI.shuffle(t.tiles, r), sel = 0, ta;
    const goal = `<div class="tcase"><span>It should print</span><b>${want.map(esc).join('<br>')}</b></div>`;
    function check() {
      const src = picks ? put(t, picks.map(i => bank[i])) : ta.value.replace(/\s+$/, ''), res = Levels.check(L, src);
      if (res.early && !picks) { beep(200); slot().innerHTML = `<p class="err" role="alert">${esc(res.why)}</p><p>${res.rule ? 'Change it' : 'It did not start. Fix it'} and check again.${once ? ' This does not count against you.' : ''}</p>`; return; }
      beep(res.ok ? 620 : 160);
      if (res.ok || once) { box.querySelector('#ed').inert = true; action(null); }
      slot().innerHTML = why(res.ok, res.ok ? 'It printed what was asked.' : res.why) + (once && !res.ok ? `<p>One way to write it:</p>${code(picks ? put(t, t.sol) : t.answer)}` : '');
      slot().scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (res.ok || once) done(res.ok);
    }
    if (!picks) {
      box.innerHTML = `<p class="situation">${esc(t.ask)}</p>${goal}<div id="ed"></div><div id="why"></div>`;
      const start = t.start || '';
      ta = editor(box.querySelector('#ed'), start, Math.max(5, start.split('\n').length + 3));
      action('Check it', check);
      return;
    }
    const draw = () => {
      let k = 0;
      box.innerHTML = `<p class="situation">${esc(t.ask)}</p>${goal}<div id="ed"><ol class="code">${t.code.split('\n').map(l => `<li><code>${(hl(l) || ' ').replace(/___/g, () => { const i = k++; return `<button class="slot ${picks[i] === null ? 'empty' : ''}" data-s="${i}" aria-pressed="${sel === i}" aria-label="Blank ${i + 1}${picks[i] === null ? ', empty' : ''}">${picks[i] === null ? '?' : esc(bank[picks[i]])}</button>`; })}</code></li>`).join('')}</ol><div class="bank">${bank.map((x, i) => `<button data-t="${i}" ${picks.includes(i) ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div></div><div id="why"></div>`;
      const redraw = () => { const y = scrollY; draw(); scrollTo(0, y); };
      all(box, '[data-s]').forEach(b => b.onclick = () => { sel = +b.dataset.s; picks[sel] = null; redraw(); });
      all(box, '[data-t]').forEach(b => b.onclick = () => { const i = picks[sel] === null ? sel : picks.indexOf(null); if (i < 0) return; picks[i] = +b.dataset.t; beep(420); sel = Math.max(0, picks.indexOf(null)); redraw(); });
      action('Check it', picks.includes(null) ? null : check);
    };
    draw();
  }

  /* ---------- Screens ---------- */
  root.AcademyUI = function ({ state, save, show, app, beep, tune, gain, home, unlocked, live, next }) {
    const $ = q => app.querySelector(q);
    const S = () => state();
    const did = (m, l) => !!S().learn[`${m}-${l}`], got = m => !!S().badges[m], count = () => MODULES.filter((_, m) => got(m)).length;
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = ms => new Promise(ok => { const ok2 = live(); setTimeout(() => ok2() && ok(), calm() ? Math.min(ms, 60) : ms); });

    function frame(m, small, title, talk, n, at, leave) {
      const M = MODULES[m];
      show(`<div class="top" style="--c:${M.color}"><button class="back">Leave</button><div><small>${small}</small><h1>${title}</h1></div>${Art.badge(M, got(m), 46)}</div>
${n ? `<div class="pegs" role="img" aria-label="Step ${at + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}"></i>`).join('')}</div>` : ''}
${talk ? `<div class="talk guide">${Art.pyro(92, 'talking')}<p id="say" aria-live="polite">${talk}</p></div>` : ''}<div id="board" style="--c:${M.color}"></div><div class="dock"><button class="go" id="act" disabled></button></div>`, 'play academy');
      $('.back').onclick = leave || (() => module(m));
      return { board: $('#board'), action: (label, fn) => { const a = $('#act'); if (label) a.textContent = label; a.hidden = label === null && !fn; a.disabled = !fn; a.onclick = fn || null; } };
    }

    /* The path: every module with its badge */
    function path() {
      const c = count();
      show(`<section class="sheet wide"><div class="aca-top">${Art.pyro(150)}<div><h1>Python Academy</h1><p class="lead">Learn a little, try it, then pass the exam. Every exam you pass earns a badge. You have ${c} of ${MODULES.length}.</p></div></div>
<ol class="mods">${MODULES.map((M, m) => { const o = unlocked(m), n = M.lessons.filter((_, l) => did(m, l)).length; return `<li><button data-m="${m}" ${o ? '' : 'disabled'} style="--c:${M.color}">${Art.badge(M, got(m), 84)}<span><small>Module ${m + 1}</small><b>${M.name}</b><em>${got(m) ? `Badge earned: ${M.badge}` : !o ? 'Pass the module before it first' : n === M.lessons.length ? 'Ready for the exam' : n ? `${n} of ${M.lessons.length} lessons done` : M.pitch}</em></span></button></li>`; }).join('')}</ol>
<article class="lab-card"><div><h2>Code lab</h2><p>No tasks and no marks. Write anything, run it, and watch what happens inside the memory.</p></div><button class="go" id="lab">Open the lab</button></article></section>`, 'page', 'academy');
      all(app, '[data-m]').forEach(b => b.onclick = () => module(+b.dataset.m));
      $('#lab').onclick = lab;
    }

    // The first time a module opens, its short film plays.
    function open(m) {
      if (S().films[m]) return module(m);
      Film.play(m, { sound: S().sound, done: () => { S().films[m] = 1; save(); lesson(m, 0); } });
    }
    function module(m) {
      const M = MODULES[m], ready = M.lessons.every((_, l) => did(m, l)), nl = M.lessons.findIndex((_, l) => !did(m, l));
      show(`<section class="sheet"><div class="mod-top" style="--c:${M.color}">${Art.badge(M, got(m), 124)}<div><small>Module ${m + 1} of ${MODULES.length}</small><h1>${M.name}</h1><p>${M.pitch}</p></div></div>
<button class="go" id="on">${got(m) ? 'Take the exam again' : ready ? 'Take the exam' : nl ? `Lesson ${nl + 1}: ${M.lessons[nl].name}` : 'Start learning'}</button>
<h2>Lessons</h2><ol class="less">${M.lessons.map((L, l) => `<li><button data-l="${l}"><i class="${did(m, l) ? 'done' : ''}"></i>${L.name}</button></li>`).join('')}</ol>
<h2>Exam</h2><p>${EXAM.size} questions. Get ${EXAM.pass} right to earn the ${M.badge} badge. You can retake it as often as you like, and the questions change.</p>
${ready || got(m) ? '' : '<button class="plain" id="test">I know this already. Take the exam now</button>'}<button class="plain" id="refilm">Watch the intro ${S().films[m] ? 'again' : ''}</button><button class="plain" id="all">All modules</button></section>`, 'page', 'academy');
      $('#on').onclick = () => ready || got(m) ? sit(m) : nl === 0 && !S().films[m] ? open(m) : lesson(m, nl);
      all(app, '[data-l]').forEach(b => b.onclick = () => lesson(m, +b.dataset.l));
      if ($('#test')) $('#test').onclick = () => sit(m);
      $('#refilm').onclick = () => Film.play(m, { sound: S().sound, done: () => { S().films[m] = 1; save(); } });
      $('#all').onclick = path;
    }

    // The three steps of a lesson: learn it, try it, then a task without help.
    function steps(m, l, now) {
      const go = [learn, workshop, practise], names = ['Learn', 'Try', 'Your turn'], first = MODULES[m].lessons[l].teach ? 0 : 1;
      $('.pegs').insertAdjacentHTML('afterend', `<nav class="steps" aria-label="Steps of this lesson">${names.slice(first).map((n, i) => `<button data-st="${i + first}" ${i + first === now ? 'aria-current="step"' : ''} ${i + first > now && !did(m, l) ? 'disabled' : ''}><i>${i + 1}</i>${n}</button>`).join('')}</nav>`);
      all(app, '[data-st]').forEach(b => b.onclick = () => +b.dataset.st !== now && go[+b.dataset.st](m, l));
    }
    const lesson = (m, l) => MODULES[m].lessons[l].teach ? learn(m, l) : workshop(m, l);
    function learn(m, l) {
      const M = MODULES[m], L = M.lessons[l], { board, action } = frame(m, `${M.name}, lesson ${l + 1}`, L.name, '', M.lessons.length + 1, l);
      steps(m, l, 0);
      board.innerHTML = `<div class="learn"><div class="screen"></div><section class="points"><h2>Remember this</h2><ol>${L.teach.map(([h, text, ex, bad]) => `<li><h3>${esc(h)}</h3><p>${esc(text)}</p><code${bad ? ' class="bad"' : ''}>${hl(ex)}</code>${bad ? '<span class="sr">This one is a mistake.</span>' : ''}</li>`).join('')}</ol></section></div>`;
      action('Try it yourself', () => workshop(m, l));
      Film.inline(board.querySelector('.screen'), m, l, { sound: S().sound, done: () => $('#act')?.classList.add('ready') });
    }
    function workshop(m, l) {
      const M = MODULES[m], L = M.lessons[l], toy = WHERE[`${m}-${l}`];
      const { board, action } = frame(m, `${M.name}, lesson ${l + 1}`, L.name, L.say, M.lessons.length + 1, l);
      steps(m, l, 1);
      board.innerHTML = `${toy ? '<section class="toy"></section>' : ''}<section class="bench"></section>`;
      if (toy) TOYS[toy](board.querySelector('.toy'), { beep });
      const b = bench(board.querySelector('.bench'), L.code, { beep, wait, tries: L.tries, onRun: () => action('Now you try', () => practise(m, l)) });
      did(m, l) ? action('Go to the task', () => practise(m, l)) : action('Run the code', () => b.go());
    }
    function practise(m, l) {
      const M = MODULES[m], L = M.lessons[l], { board, action } = frame(m, `${M.name}, lesson ${l + 1}`, 'Your turn', '', M.lessons.length + 1, l);
      steps(m, l, 2);
      action(null);
      question(board, L.task, { r: Math.random, beep, action, done: () => {
        const first = !did(m, l);
        S().learn[`${m}-${l}`] = 1; save();
        if (first) { gain(15); tune([523, 659, 784]); board.insertAdjacentHTML('beforeend', '<p class="plus">+15 XP</p>'); }
        const last = l === M.lessons.length - 1;
        action(last ? 'Go to the exam' : `Next: ${M.lessons[l + 1].name}`, () => last ? sit(m) : lesson(m, l + 1));
      } });
    }

    function sit(m) {
      const M = MODULES[m], set = exam(M, Math.random), marks = [];
      const ask = i => {
        const { board, action } = frame(m, `Exam: ${M.badge}`, `Question ${i + 1} of ${set.length}`, '', set.length, i);
        all(app, '.pegs i').forEach((p, k) => k < i && p.classList.add(marks[k] ? 'yes' : 'no'));
        action(null);
        question(board, set[i], { r: Math.random, beep, once: true, action, done: ok => { marks.push(ok); action(i + 1 < set.length ? 'Next question' : 'See my result', () => i + 1 < set.length ? ask(i + 1) : result(m, set, marks)); } });
      };
      ask(0);
    }
    function result(m, set, marks) {
      const M = MODULES[m], n = marks.filter(Boolean).length, pass = n >= EXAM.pass, first = !got(m);
      const row = `<div class="marks" role="img" aria-label="${n} of ${set.length} right">${marks.map(x => `<i class="${x ? 'yes' : 'no'}"></i>`).join('')}</div>`;
      if (!pass) {
        const ls = [...new Set(set.filter((_, i) => !marks[i]).map(t => t.l))].sort();
        show(`<section class="sheet result"><div class="mid" style="--c:${M.color}">${Art.pyro(150)}</div><h1>${n} of ${set.length}</h1>${row}<p class="lead">You need ${EXAM.pass} for the badge. ${ls.length === 1 ? 'One lesson is' : 'These lessons are'} worth another look.</p><div class="opts">${ls.map(l => `<button data-l="${l}">${M.lessons[l].name}</button>`).join('')}</div><button class="go" id="again">Try the exam again</button><button class="plain" id="out">Back to the module</button></section>`, 'end');
        all(app, '[data-l]').forEach(b => b.onclick = () => lesson(m, +b.dataset.l));
        $('#again').onclick = () => sit(m); $('#out').onclick = () => module(m);
        return;
      }
      S().badges[m] = 1; save();
      const up = gain(first ? 100 : 10), done = count() === MODULES.length && first;
      tune([392, 523, 659, 784, 1046]);
      show(`<section class="sheet result"><div class="mid award" style="--c:${M.color}"><i class="ray"></i>${Art.badge(M, true, 190)}</div><h1>${M.badge}</h1><p class="lead">${first ? `You passed the ${M.name} exam.` : 'Passed again. The badge is still yours.'}</p>${row}
<div class="gain"><p><b>+${up.xp}</b> XP</p>${up.level ? `<p><b>Level ${up.level}</b> Stat point earned</p>` : ''}<p><b>${count()} of ${MODULES.length}</b> badges</p></div>${done ? '<div class="note"><h2>Python Master</h2><p>You hold every badge in the academy. Pyro has nothing left to teach you. The machines are waiting.</p></div>' : ''}
<button class="go" id="on">${next().label}</button><button class="plain" id="out">See all badges</button></section>`, 'end');
      $('#on').onclick = () => next().go(); $('#out').onclick = path;
    }

    function lab() {
      const { board } = frame(3, 'Python Academy', 'Code lab', 'This place is yours. Break things. Nothing here can go wrong for real.', 0, 0, path);
      app.querySelector('.top .badge').remove(); $('.dock').hidden = true;
      board.innerHTML = '<section class="bench"></section>';
      const ideas = [['Password maker', 'word = "dragon"\nyear = 2009\npassword = word.title()[::-1] + str(year)[-2:] + "!"\nprint(password)'], ['Times table', 'n = 7\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")'], ['Letter counter', 'text = "attack at dawn"\ncounts = {}\nfor c in text:\n    counts[c] = counts.get(c, 0) + 1\nprint(counts)'], ['Boss fight', 'class Fighter:\n    def __init__(self, name, hp, power):\n        self.name = name\n        self.hp = hp\n        self.power = power\n\n    def hit(self, other):\n        other.hp -= self.power\n        print(f"{self.name} hits {other.name}, {max(0, other.hp)} hp left")\n\nyou = Fighter("Nyx", 50, 12)\nboss = Fighter("Slime King", 40, 9)\nwhile you.hp > 0 and boss.hp > 0:\n    you.hit(boss)\n    if boss.hp > 0:\n        boss.hit(you)\nprint("You win!" if you.hp > 0 else "Game over")']];
      const text = S().lab || 'hero = "Nyx"\nbag = ["map", "potion"]\nbag.append(hero.lower())\nprint(bag)';
      bench(board.querySelector('.bench'), text, { beep, wait, tries: ideas, onRun: () => { S().lab = $('#src').value.slice(0, 2000); save(); } });
    }
    return { path, open, module, lesson, sit, lab, count, got };
  };
})(window);
