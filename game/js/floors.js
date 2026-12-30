/* The playable floors. Each one gets `api`: board, say, action, miss, win, wait, r (random). */
(function (root) {
  const { critter, picture } = root.Art;
  const TONE = { Wisp: '#8fdcff', Brute: '#ff9d7a', Drake: '#f2d466' };
  const html = (el, s) => { el.innerHTML = s; return el; };
  const all = (el, q) => [...el.querySelectorAll(q)];

  // What the AI "thinks" everywhere: the background shows its answer for every possible creature.
  function map(examples, tests = []) {
    const N = 22, W = 300, H = 190, X = v => v * W, Y = v => H - v * H;
    let s = '';
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const k = AI.classify(examples, { horns: (i + .5) / N, size: (j + .5) / N });
      s += `<rect x="${X(i / N)}" y="${Y((j + 1) / N)}" width="${W / N + .6}" height="${H / N + .6}" fill="${TONE[k]}"/>`;
    }
    const dot = e => `<circle cx="${X(e.horns)}" cy="${Y(e.size)}" r="6" fill="${TONE[e.label]}" stroke="#0b0e1c" stroke-width="2.5"/>`;
    const t = e => { const x = X(e.horns), y = Y(e.size); return `<path d="M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}" stroke="#b3101f" stroke-width="4" stroke-linecap="round"/>`; };
    const wrong = tests.filter(c => AI.classify(examples, c) !== c.kind);
    return `<figure class="map"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of what the AI answers for each horn length and body size"><g opacity=".62">${s}</g>${examples.map(dot).join('')}${wrong.map(t).join('')}</svg>
<figcaption>Inside its head: horns grow to the right, body size grows upward. Dots are your examples${wrong.length ? ', red crosses are its mistakes' : ''}. ${[...new Set(examples.map(e => e.label))].map(k => `<b style="background:${TONE[k]}">${k}</b>`).join(' ')}</figcaption></figure>`;
  }
  async function exam(api, examples, tests) {
    const box = document.createElement('div');
    box.className = 'exam';
    api.board.append(box);
    box.scrollIntoView({ block: 'nearest' });
    let right = 0;
    for (const t of tests) {
      const g = AI.classify(examples, t), ok = g === t.kind;
      right += ok;
      box.insertAdjacentHTML('beforeend', `<div class="res ${ok ? 'ok' : 'no'}">${critter(t, 56)}<span>${ok ? g : `${g}? It is a ${t.kind}`}</span></div>`);
      api.beep(ok ? 520 : 160);
      await api.wait(170);
    }
    box.insertAdjacentHTML('afterend', map(examples, tests));
    return right;
  }

  /* ---------- Gate E ---------- */
  function label(api) {
    const { deck, tests } = AI.labelFloor(api.r);
    let i = 0;
    const done = [];
    const draw = () => {
      if (i < deck.length) {
        html(api.board, `<p class="count">Creature ${i + 1} of ${deck.length}</p><div class="big">${critter(deck[i], 190)}</div>
<div class="pair"><button data-k="Wisp" style="--t:${TONE.Wisp}">Wisp<small>long horns, small body</small></button><button data-k="Brute" style="--t:${TONE.Brute}">Brute<small>short horns, big body</small></button></div><div class="row">${done.map(c => `<div class="mini">${critter(c, 44)}<span>${c.label}</span></div>`).join('')}</div>`);
        all(api.board, '[data-k]').forEach(b => b.onclick = () => { done.push({ ...deck[i], label: b.dataset.k }); i++; api.beep(400); draw(); });
        api.action(null);
      } else {
        html(api.board, `<div class="row">${done.map(c => `<div class="mini">${critter(c, 56)}<span>${c.label}</span></div>`).join('')}</div>`);
        api.say('I have six examples. Test me on eight creatures I have never seen.');
        api.action('Train and test', async () => {
          api.action(null);
          const right = await exam(api, done, tests);
          if (right >= 7) return api.win(`${right} of 8 right. You taught it that.`);
          if (api.miss(`Only ${right} of 8. Some of your labels taught me the wrong thing.`)) api.action('Label again', () => { i = 0; done.length = 0; draw(); });
        });
      }
    };
    draw();
  }
  const pick = boss => api => {
    const { pool, tests, picks } = AI.pickFloor(boss, api.r);
    const on = new Set();
    const draw = () => {
      html(api.board, `<p class="count" id="cnt"></p><div class="cards">${pool.map((c, i) => `<button class="card" data-i="${i}" aria-pressed="${on.has(i)}">${critter(c, 66)}<span>${c.label}</span></button>`).join('')}</div>`);
      const upd = () => {
        api.board.querySelector('#cnt').textContent = `${on.size} of ${picks} examples chosen`;
        api.action('Train and test', on.size === picks ? run : null);
      };
      all(api.board, '.card').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (on.has(i)) on.delete(i); else if (on.size < picks) on.add(i);
        b.setAttribute('aria-pressed', on.has(i));
        upd();
      });
      upd();
    };
    const run = async () => {
      api.action(null);
      const ex = [...on].map(i => pool[i]);
      api.board.innerHTML = '';
      const right = await exam(api, ex, tests);
      if (right === tests.length) return api.win(`${right} of ${tests.length}. Nothing gets past Sorter now.`);
      if (api.miss(`${right} of ${tests.length}. Look at the red crosses. I never saw anything like those.`)) api.action('Choose again', draw);
    };
    draw();
  };

  /* ---------- Gate D ---------- */
  const scrolls = n => api => {
    const p = AI.SCROLLS[n], words = p.target.split(' '), on = new Set(), list = AI.shuffle(p.scrolls, api.r);
    html(api.board, `<div class="target"><span>Echo must say</span><strong>${p.target}</strong></div><p class="count" id="cnt"></p><div class="scrolls">${list.map((s, i) => `<button class="scroll-b" data-i="${i}" aria-pressed="false">${s}</button>`).join('')}</div><div id="out"></div>`);
    const out = api.board.querySelector('#out');
    const upd = () => {
      api.board.querySelector('#cnt').textContent = `${on.size} of ${p.picks} scrolls chosen`;
      api.action('Let Echo speak', on.size === p.picks ? run : null);
    };
    all(api.board, '.scroll-b').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (on.has(i)) on.delete(i); else if (on.size < p.picks) on.add(i);
      b.setAttribute('aria-pressed', on.has(i));
      out.innerHTML = '';
      upd();
    });
    const run = async () => {
      api.action(null);
      out.innerHTML = '';
      const { words: said, steps } = AI.speak(AI.countPairs([...on].map(i => list[i])), words[0], words.length);
      for (let k = 0; k < steps.length; k++) {
        const s = steps[k], max = Math.max(1, ...s.options.map(o => o[1]));
        out.insertAdjacentHTML('beforeend', `<div class="step"><p>After <b>${said[k]}</b> ${!s.options.length ? 'Echo has never heard anything.' : s.tie ? 'there is a tie.' : `Echo says <b>${s.word}</b>.`}</p>${s.options.map(([w, c]) => `<div class="bar"><span>${w}</span><i><u style="width:${c / max * 100}%" class="${w === s.word ? 'top' : ''}"></u></i><em>${c}</em></div>`).join('')}</div>`);
        out.lastElementChild.scrollIntoView({ block: 'nearest' });
        api.beep(300 + k * 70);
        await api.wait(650);
      }
      const line = said.join(' ');
      if (line === p.target) return api.win(`"${line}." Word for word.`);
      if (api.miss(steps.at(-1).word ? `"${line}." That is what your scrolls taught me.` : `"${line}..." I am stuck after "${said.at(-1)}".`)) upd();
    };
    upd();
  };

  /* ---------- Gate C ---------- */
  const muddy = hard => api => {
    const { cards, tests, bad } = AI.muddyFloor(hard, api.r), off = new Set();
    const before = Math.round(AI.accuracy(cards, tests) * 100);
    const draw = () => {
      html(api.board, `<div class="meter"><span>Score with the poisoned data</span><b>${before}%</b><i><u style="width:${before}%"></u></i></div><p class="count" id="cnt"></p><div class="cards">${cards.map((c, i) => `<button class="card bin" data-i="${i}" aria-pressed="${off.has(i)}">${critter(c, 66)}<span>${c.label}</span></button>`).join('')}</div>`);
      const upd = () => {
        api.board.querySelector('#cnt').textContent = `${off.size} of ${bad} marked as lies`;
        api.action('Clean and retrain', off.size === bad ? run : null);
      };
      all(api.board, '.card').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (off.has(i)) off.delete(i); else if (off.size < bad) off.add(i);
        b.setAttribute('aria-pressed', off.has(i));
        upd();
      });
      upd();
    };
    const run = async () => {
      api.action(null);
      const kept = cards.filter((_, i) => !off.has(i)), left = kept.filter(c => c.label !== c.kind).length;
      const now = Math.round(AI.accuracy(kept, tests) * 100);
      html(api.board, `<div class="meter"><span>Before</span><b>${before}%</b><i><u style="width:${before}%"></u></i></div><div class="meter now"><span>After your clean-up</span><b>${now}%</b><i><u style="width:${now}%"></u></i></div>${map(kept, tests)}`);
      await api.wait(900);
      if (!left) return api.win(`From ${before}% to ${now}%, and the model never changed. Only the data did.`);
      if (api.miss(`${left} ${left === 1 ? 'lie is' : 'lies are'} still in there, and you threw out ${left} good ${left === 1 ? 'one' : 'ones'}.`)) api.action('Look again', draw);
    };
    draw();
  };
  function crates(api) {
    const f = AI.crateFloor(api.r), on = new Set();
    const lands = data => Object.entries(f.lands).map(([n, t]) => {
      const a = Math.round(AI.accuracy(data, t) * 100);
      return `<div class="land"><div class="meter ${a === 100 ? 'now' : ''}"><span>${n}</span><b>${a}%</b><i><u style="width:${a}%"></u></i></div><div class="row">${t.filter((c, i) => i % 2 === 0).map(c => `<div class="mini ${AI.classify(data, c) === c.kind ? '' : 'bad'}">${critter(c, 44)}<span>${c.kind}</span></div>`).join('')}</div></div>`;
    }).join('');
    html(api.board, `<div id="lands">${lands(f.base)}</div><p class="count" id="cnt"></p><div class="crates">${f.crates.map((c, i) => `<button class="crate" data-i="${i}" aria-pressed="false">${c.items.map(x => critter(x, 46)).join('')}<span>${[...new Set(c.items.map(x => x.label + 's'))].join(' and ')}</span></button>`).join('')}</div>`);
    const upd = () => {
      api.board.querySelector('#cnt').textContent = `${on.size} of 2 crates chosen`;
      api.action('Add crates and retrain', on.size === 2 ? run : null);
    };
    all(api.board, '.crate').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (on.has(i)) on.delete(i); else if (on.size < 2) on.add(i);
      b.setAttribute('aria-pressed', on.has(i));
      upd();
    });
    const run = async () => {
      api.action(null);
      const data = [...f.base, ...[...on].flatMap(i => f.crates[i].items)];
      html(api.board.querySelector('#lands'), lands(data)).scrollIntoView({ block: 'nearest' });
      await api.wait(900);
      const failing = Object.entries(f.lands).filter(([, t]) => AI.accuracy(data, t) < 1).map(([n]) => n);
      if (!failing.length) return api.win('Every land at 100%. That is a fair scout.');
      if (api.miss(`I still fail in the ${failing.join(' and the ')}. What lives there that I have not seen?`)) upd();
    };
    upd();
  }

  /* ---------- Gate B ---------- */
  const neuron = n => api => {
    const N = AI.NEURONS[n], units = (N.hidden ? [0, 1] : [0]).map(() => ({ w: N.inputs.map(() => 0), t: 1 }));
    const names = N.hidden ? ['N1', 'N2'] : ['Neuron'];
    const dial = (u, k, name, v) => `<div class="dial"><span>${name}</span><button data-u="${u}" data-k="${k}" data-d="-1" aria-label="Lower ${name}">−</button><b class="${v < 0 ? 'neg' : ''}">${v}</b><button data-u="${u}" data-k="${k}" data-d="1" aria-label="Raise ${name}">+</button></div>`;
    let tested = false;
    const draw = () => {
      const live = n === 0 || tested;
      html(api.board, `<div class="target"><span>The rule</span><strong>${N.rule}</strong></div><div class="units">${units.map((u, i) => `<section class="unit"><h3>${names[i]}</h3>${u.w.map((v, k) => dial(i, k, `${N.inputs[k]} weight`, v)).join('')}${dial(i, 't', 'Fires at', u.t)}</section>`).join('')}</div>${N.hidden ? '<p class="wire">Output fires when N1 is on and N2 is off.</p>' : ''}
<div class="tablewrap"><table><thead><tr>${N.inputs.map(x => `<th>${x}</th>`).join('')}${names.map(x => `<th>${N.hidden ? x : 'Total'}</th>`).join('')}<th>Fires</th><th>Should</th></tr></thead><tbody>${AI.cases(N.inputs.length).map(c => {
        const o = AI.output(N, units, c), w = N.want(c);
        return `<tr class="${live ? (o === w ? 'ok' : 'no') : ''}">${c.map(v => `<td>${v ? '<i class="lit"></i>' : '<i class="dim"></i>'}<span class="sr">${v}</span></td>`).join('')}${units.map(u => `<td>${live ? AI.signal(u.w, c) + (N.hidden ? (AI.fires(u.w, u.t, c) ? ' on' : ' off') : '') : '?'}</td>`).join('')}<td>${live ? (o ? 'Yes' : 'No') : '?'}</td><td>${w ? 'Yes' : 'No'}</td></tr>`;
      }).join('')}</tbody></table></div>`);
      all(api.board, '.dial button').forEach(b => b.onclick = () => {
        const u = units[b.dataset.u], d = +b.dataset.d, key = `[data-u="${b.dataset.u}"][data-k="${b.dataset.k}"][data-d="${d}"]`;
        if (b.dataset.k === 't') u.t = Math.max(1, Math.min(4, u.t + d));
        else u.w[b.dataset.k] = Math.max(-2, Math.min(3, u.w[b.dataset.k] + d));
        tested = false;
        api.beep(240 + 40 * d);
        draw();
        api.board.querySelector(key).focus({ preventScroll: true });
      });
      api.action('Power up Volt', run);
    };
    const run = async () => {
      tested = true;
      draw();
      api.action(null);
      await api.wait(500);
      const bad = AI.neuronWrong(N, units).length;
      if (!bad) return api.win('Every case correct. Volt is yours.');
      if (api.miss(`${bad} ${bad === 1 ? 'case is' : 'cases are'} wrong. Look at the red rows and adjust.`)) api.action('Power up Volt', run);
    };
    draw();
  };

  /* ---------- Gate A ---------- */
  const maze = n => api => {
    const M = AI.MAZES[n], put = {};
    let tool = M.stars ? 'star' : 'warn', prize = M.prizes ? M.prizes[0] : 0;
    const cell = (x, y) => M.grid[y][x];
    const left = t => (t === 'star' ? M.stars : M.warns) - Object.values(put).filter(v => v === t).length;
    const exit = M.grid.flatMap((r, y) => r.includes('X') ? [[r.indexOf('X'), y]] : [])[0].join();
    const face = { S: 'Start', X: 'Exit', L: 'Lava', C: 'Coin +1' };
    const draw = () => {
      const tools = [M.stars && ['star', 'Star +10'], M.warns && ['warn', 'Warning −10']].filter(Boolean);
      html(api.board, `<div class="tools">${tools.map(([t, l]) => `<button data-t="${t}" aria-pressed="${tool === t}">${l}<small>${left(t)} left</small></button>`).join('')}</div>${M.prizes ? `<div class="tools prize"><span>Exit is worth</span>${M.prizes.map(p => `<button data-p="${p}" aria-pressed="${prize === p}">${p}</button>`).join('')}</div>` : ''}
<div class="maze">${M.grid.flatMap((row, y) => [...row].map((c, x) => c === '#' ? '<div class="cell wall"></div>' : `<button class="cell c${c === '.' ? '' : c}" data-c="${x},${y}" aria-label="Row ${y + 1}, column ${x + 1}${face[c] ? ', ' + face[c] : ''}${put[x + ',' + y] ? ', ' + put[x + ',' + y] : ''}"><i class="heat"></i><span>${face[c] || ''}</span>${put[x + ',' + y] ? `<b class="${put[x + ',' + y]}">${put[x + ',' + y] === 'star' ? '+10' : '−10'}</b>` : ''}</button>`)).join('')}<div class="runner" hidden>${Art.machine(8, true, 60)}</div></div><p class="count" id="ep">Tap a tile to place or remove. Then train Dash.</p>`);
      all(api.board, '[data-t]').forEach(b => b.onclick = () => { tool = b.dataset.t; draw(); });
      all(api.board, '[data-p]').forEach(b => b.onclick = () => { prize = +b.dataset.p; draw(); });
      all(api.board, '[data-c]').forEach(b => b.onclick = () => {
        const k = b.dataset.c, [x, y] = k.split(',');
        if (put[k]) delete put[k];
        else if (cell(+x, +y) !== 'S' && left(tool) > 0) put[k] = tool;
        api.beep(380);
        draw();
      });
      api.action('Train Dash', run);
    };
    const run = async () => {
      api.action(null);
      all(api.board, 'button').forEach(b => b.disabled = true);
      const rew = {};
      M.grid.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'C') rew[x + ',' + y] = 1; }));
      if (prize) rew[exit] = prize;
      for (const [k, v] of Object.entries(put)) rew[k] = (rew[k] || 0) + (v === 'star' ? 10 : -10);
      const { path, result, snaps } = AI.trainDash(M, rew);
      const ep = api.board.querySelector('#ep'), runner = api.board.querySelector('.runner');
      for (const s of snaps) {
        const top = Math.max(0.01, ...Object.values(s.value));
        all(api.board, '[data-c]').forEach(b => b.querySelector('.heat').style.opacity = Math.max(0, (s.value[b.dataset.c] || 0) / top) * 0.75);
        ep.textContent = `Practice run ${s.episode}. Brighter tiles look more valuable to Dash.`;
        api.beep(260 + s.episode / 2);
        await api.wait(480);
      }
      runner.hidden = false;
      for (const [x, y] of path) {
        runner.style.transform = `translate(${x * 100}%,${y * 100}%)`;
        await api.wait(230);
      }
      if (result === 'exit') return api.win('Straight to the exit. Your rewards said what you meant.');
      const why = { lava: 'Dash ran into lava. Nothing told it that lava costs points.', loop: 'Dash is going round and round collecting points. From its side, that is winning.', lost: 'Dash has no reason to go to the exit.' }[result];
      if (api.miss(why)) api.action('Change the rewards', draw);
    };
    draw();
  };

  /* ---------- Gate S ---------- */
  function prompt(api) {
    const r = api.r, pickOf = o => { const k = Object.keys(o); return k[Math.floor(r() * k.length)]; };
    const sayIt = Object.fromEntries(Object.entries(AI.PARTS).map(([k, o]) => [k, pickOf(o)]));
    const want = Object.fromEntries(Object.entries(sayIt).map(([k, w]) => [k, AI.PARTS[k][w]]));
    const tiles = AI.shuffle([...Object.values(AI.PARTS).flatMap(o => Object.keys(o)), 'some', 'cool', 'creatures', 'epic'], r), on = [];
    html(api.board, `<div class="want"><p>You want this</p>${picture(want, 220)}</div><p class="ask" id="ask"></p><div class="tiles">${tiles.map(t => `<button data-w="${t}" aria-pressed="false">${t}</button>`).join('')}</div><div class="drawn" id="drawn"></div>`);
    const order = w => { const i = Object.values(AI.PARTS).findIndex(o => w in o); return i < 0 ? (w === 'creatures' ? 2 : w === 'some' ? 0 : 1) : i; };
    const upd = () => {
      api.board.querySelector('#ask').textContent = on.length ? `"Draw ${[...on].sort((a, b) => order(a) - order(b)).join(' ')}."` : 'Choose up to four pieces for your prompt.';
      api.action('Send prompt', on.length ? run : null);
    };
    all(api.board, '[data-w]').forEach(b => b.onclick = () => {
      const w = b.dataset.w, i = on.indexOf(w);
      if (i >= 0) on.splice(i, 1); else if (on.length < 4) on.push(w);
      b.setAttribute('aria-pressed', on.includes(w));
      upd();
    });
    const run = async () => {
      api.action(null);
      const out = api.board.querySelector('#drawn');
      out.innerHTML = '';
      let ok = 0;
      for (let k = 0; k < 3; k++) {
        const p = AI.imagine(on, r), m = AI.samePicture(p, want);
        ok += m;
        out.insertAdjacentHTML('beforeend', `<div class="${m ? 'ok' : 'no'}">${picture(p)}<span>${m ? 'Match' : 'Not it'}</span></div>`);
        out.scrollIntoView({ block: 'nearest' });
        api.beep(m ? 520 : 180);
        await api.wait(500);
      }
      const unsaid = Object.entries(AI.PARTS).filter(([, o]) => !on.some(w => w in o)).length;
      if (ok === 3 && !unsaid) return api.win('Three out of three. You left nothing to chance.');
      const why = unsaid ? `You left ${unsaid} ${unsaid === 1 ? 'detail' : 'details'} out, so I made ${unsaid === 1 ? 'it' : 'them'} up.` : 'I drew what you asked for. It is not what you wanted.';
      if (api.miss(why)) upd();
    };
    upd();
  }
  function claims(api) {
    const r = api.r, C = Content.CLAIMS, two = v => AI.shuffle(C.filter(c => c[1] === v), r).slice(0, 2);
    const set = AI.shuffle([...two(true), ...two(false)], r), ans = {}, seen = new Set();
    const conf = set.map(() => 91 + Math.floor(r() * 9));
    let looks = 3;
    const draw = () => {
      html(api.board, `<p class="count">${looks} look-ups left</p>${set.map((c, i) => `<section class="claim"><p>"${c[0]}"</p><small>The Oracle is ${conf[i]}% sure</small>${seen.has(i) ? `<p class="src">Source: ${c[2]}</p>` : ''}<div class="tools"><button data-i="${i}" data-a="1" aria-pressed="${ans[i] === true}">True</button><button data-i="${i}" data-a="0" aria-pressed="${ans[i] === false}">Made up</button><button data-l="${i}" ${seen.has(i) || !looks ? 'disabled' : ''}>Look it up</button></div></section>`).join('')}`);
      all(api.board, '[data-a]').forEach(b => b.onclick = () => { ans[b.dataset.i] = b.dataset.a === '1'; draw(); });
      all(api.board, '[data-l]').forEach(b => b.onclick = () => { seen.add(+b.dataset.l); looks--; draw(); });
      api.action('Give your verdict', Object.keys(ans).length === 4 ? run : null);
    };
    const run = () => {
      const bad = set.filter((c, i) => ans[i] !== c[1]).length;
      if (!bad) return api.win('All four correct. My confidence did not fool you.');
      if (api.miss(`${bad} of your verdicts ${bad === 1 ? 'is' : 'are'} wrong. I sounded sure, did I not?`)) draw();
    };
    draw();
  }
  function calls(api) {
    const set = AI.shuffle(Content.CALLS, api.r);
    let i = 0;
    const draw = () => {
      const [q, opts, right, why] = set[i];
      html(api.board, `<p class="count">Situation ${i + 1} of ${set.length}</p><p class="situation">${q}</p><div class="opts">${opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div>`);
      api.action(null);
      all(api.board, '[data-k]').forEach(b => b.onclick = () => {
        if (+b.dataset.k !== right) { b.disabled = true; b.classList.add('no'); api.miss('Think about what happens if this goes wrong.'); return; }
        all(api.board, '[data-k]').forEach(x => x.disabled = true);
        b.classList.add('yes');
        api.board.insertAdjacentHTML('beforeend', `<p class="src">${why}</p>`);
        api.beep(560);
        i++;
        if (i === set.length) return api.win('I give in. You check everything, and that is why I will follow you.');
        api.action('Next', draw);
      });
    };
    draw();
  }

  root.Floors = [
    [label, pick(false), pick(true)], [scrolls(0), scrolls(1), scrolls(2)], [muddy(false), muddy(true), crates],
    [neuron(0), neuron(1), neuron(2)], [maze(0), maze(1), maze(2)], [prompt, claims, calls],
  ];
})(window);
