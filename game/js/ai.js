/* The small, real AI models behind the gates, plus the puzzle data they run on.
   No screen code here, so it can be tested with: node --test game/tests/ */
(function (root) {
  // Repeatable random numbers, so a floor can be replayed in a test.
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shuffle = (list, r) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ---------- Learning from examples (gates E and C) ---------- */
  // A critter has two things the AI can see: horn length and body size, both 0 to 1.
  // Colour is random on purpose: it never tells you the kind.
  function critter(kind, horns, size, r, spread = 0.05) {
    const j = () => (r() * 2 - 1) * spread;
    return { kind, label: kind, horns: horns + j(), size: size + j(), hue: Math.floor(r() * 4) };
  }
  // Nearest neighbour: "which example does this new one look most like?"
  function classify(examples, c) {
    let best = null, bd = Infinity;
    for (const e of examples) {
      const d = (e.horns - c.horns) ** 2 + (e.size - c.size) ** 2;
      if (d < bd) { bd = d; best = e; }
    }
    return best ? best.label : null;
  }
  const accuracy = (examples, tests) =>
    tests.filter(t => classify(examples, t) === t.kind).length / tests.length;

  const MODES = {
    wispS: ['Wisp', 0.75, 0.14], wispL: ['Wisp', 0.75, 0.86],
    bruteS: ['Brute', 0.25, 0.14], bruteL: ['Brute', 0.25, 0.86],
    drake: ['Drake', 0.75, 0.86],
  };
  const many = (plan, r) => Object.entries(plan).flatMap(([m, n]) =>
    Array.from({ length: n }, () => critter(...MODES[m], r)));

  function labelFloor(r) {
    return { deck: shuffle(many({ wispS: 3, bruteL: 3 }, r), r), tests: shuffle(many({ wispS: 4, bruteL: 4 }, r), r) };
  }
  // The pool is lopsided: easy to grab four look-alikes and miss a whole group.
  function pickFloor(boss, r) {
    return boss
      ? { pool: shuffle(many({ wispS: 4, bruteL: 4, bruteS: 1, drake: 2 }, r), r), tests: shuffle(many({ wispS: 3, bruteL: 3, bruteS: 3, drake: 3 }, r), r), picks: 4 }
      : { pool: shuffle(many({ wispS: 4, bruteL: 4, wispL: 1, bruteS: 1 }, r), r), tests: shuffle(many({ wispS: 2, bruteL: 2, wispL: 2, bruteS: 2 }, r), r), picks: 4 };
  }
  // Redraw until the lies do real damage, so the clean-up is worth seeing.
  function muddyFloor(hard, r) {
    for (;;) { const f = muddyDraw(hard, r); if (accuracy(f.cards, f.tests) <= 0.76) return f; }
  }
  function muddyDraw(hard, r) {
    const plan = hard ? { wispS: 4, bruteL: 4, drake: 4 } : { wispS: 5, bruteL: 4 };
    const cards = shuffle(many(plan, r), r);
    const kinds = [...new Set(cards.map(c => c.kind))];
    const bad = hard ? 4 : 2, seen = {};
    let made = 0;
    for (const c of cards) {
      if (made >= bad) break;
      if ((seen[c.kind] || 0) >= 2) continue;
      seen[c.kind] = (seen[c.kind] || 0) + 1;
      const others = kinds.filter(k => k !== c.kind);
      c.label = others[Math.floor(r() * others.length)];
      made++;
    }
    return { cards: shuffle(cards, r), tests: many(hard ? { wispS: 5, bruteL: 5, drake: 5 } : { wispS: 6, bruteL: 6 }, r), bad };
  }
  function crateFloor(r) {
    const lands = {
      Cave: many({ wispS: 4, bruteL: 4 }, r),
      Snow: many({ wispL: 4, bruteL: 4 }, r),
      Swamp: many({ wispS: 4, bruteS: 4 }, r),
    };
    const crates = shuffle([
      { items: many({ wispS: 3 }, r) }, { items: many({ bruteL: 3 }, r) },
      { items: many({ wispL: 3 }, r) }, { items: many({ bruteS: 3 }, r) },
      { items: many({ wispS: 2, bruteL: 1 }, r) },
    ], r);
    return { base: many({ wispS: 4, bruteL: 4 }, r), lands, crates, picks: 2 };
  }

  /* ---------- Guessing the next word (gate D) ---------- */
  function countPairs(sentences) {
    const t = {};
    for (const s of sentences) {
      const w = s.split(' ');
      for (let i = 0; i < w.length - 1; i++) {
        t[w[i]] = t[w[i]] || {};
        t[w[i]][w[i + 1]] = (t[w[i]][w[i + 1]] || 0) + 1;
      }
    }
    return t;
  }
  function nextWord(table, word) {
    const options = Object.entries(table[word] || {}).sort((a, b) => b[1] - a[1]);
    const tie = options.length > 1 && options[0][1] === options[1][1];
    return { word: options.length && !tie ? options[0][0] : null, tie, options };
  }
  function speak(table, start, length) {
    const words = [start], steps = [];
    while (words.length < length) {
      const s = nextWord(table, words[words.length - 1]);
      steps.push(s);
      if (!s.word) break;
      words.push(s.word);
    }
    return { words, steps };
  }
  const SCROLLS = [
    { target: 'the dragon sleeps', picks: 3, scrolls: ['the dragon eats rocks', 'my dragon sleeps well', 'one dragon sleeps late', 'the knight runs', 'the knight eats soup', 'a dragon eats soup'] },
    { target: 'small robot climbs tall towers', picks: 4, scrolls: ['a small robot waves', 'my robot climbs tall trees', 'one robot climbs tall towers', 'we see tall towers', 'a small cat naps', 'the robot waves back', 'they like tall trees'] },
    { target: 'brave foxes chase silver moons', picks: 5, scrolls: ['brave foxes hide', 'two foxes chase mice', 'red foxes chase silver fish', 'we chase silver moons', 'silver moons glow', 'brave knights chase mice', 'silver fish swim', 'foxes hide well'] },
  ];

  /* ---------- One artificial neuron (gate B) ---------- */
  const signal = (weights, inputs) => weights.reduce((s, w, i) => s + w * inputs[i], 0);
  const fires = (weights, level, inputs) => signal(weights, inputs) >= level;
  const cases = n => Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, b) => (i >> (n - 1 - b)) & 1));
  const NEURONS = [
    { inputs: ['Key', 'Trap'], rule: 'Fire when there is a key and no trap.', want: ([k, t]) => !!(k && !t) },
    { inputs: ['Key', 'Ally', 'Trap'], rule: 'Fire only with a key and an ally, and no trap.', want: ([k, f, t]) => !!(k && f && !t) },
    // XOR: no single neuron can do this one, so the boss needs a hidden layer.
    { inputs: ['Sun', 'Moon'], hidden: true, rule: 'Fire when exactly one rune is glowing. Not none, not both.', want: ([a, b]) => a !== b },
  ];
  // units: one {w, t}, or two for the boss. The boss's output neuron is fixed: N1 on, N2 off.
  function output(n, units, c) {
    const on = units.map(u => fires(u.w, u.t, c));
    return n.hidden ? on[0] && !on[1] : on[0];
  }
  const neuronWrong = (n, units) => cases(n.inputs.length).filter(c => output(n, units, c) !== n.want(c));

  /* ---------- Learning from rewards (gate A) ---------- */
  // S start, X exit, # wall, L lava, C coin that comes back every time
  const MAZES = [
    { grid: ['S...#', '.##..', '....#', '#.#..', '..#.X'], stars: 1, warns: 0 },
    { grid: ['S.L..', '.#L#.', '..L.X', '.#.#.', '.....'], stars: 1, warns: 2 },
    { grid: ['S.C..', '.##L.', '..L..', '.#.#.', '....X'], stars: 0, warns: 2, prizes: [1, 5, 20] },
  ];
  const MOVES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  // rewards: { 'x,y': points for stepping there }
  function trainDash(maze, rewards, seed = 7, episodes = 600) {
    const r = rng(seed), g = maze.grid, W = g[0].length, H = g.length;
    const at = (x, y) => (y >= 0 && y < H && x >= 0 && x < W ? g[y][x] : '#');
    let start;
    g.forEach((row, y) => { const x = row.indexOf('S'); if (x >= 0) start = [x, y]; });
    const Q = {}, q = (x, y) => (Q[x + ',' + y] = Q[x + ',' + y] || [0, 0, 0, 0]);
    const step = (x, y, a) => {
      const nx = x + MOVES[a][0], ny = y + MOVES[a][1];
      if (at(nx, ny) === '#') return [x, y, 0, false];
      return [nx, ny, rewards[nx + ',' + ny] || 0, at(nx, ny) === 'X'];
    };
    const best = v => { let b = 0; for (let i = 1; i < 4; i++) if (v[i] > v[b] + 1e-9) b = i; return b; };
    const snaps = [], marks = [1, 5, 20, 80, episodes];
    for (let e = 1; e <= episodes; e++) {
      let [x, y] = start;
      for (let t = 0; t < 60; t++) {
        const a = r() < 0.5 ? Math.floor(r() * 4) : best(q(x, y));
        const [nx, ny, rew, end] = step(x, y, a);
        const goal = rew + (end ? 0 : 0.9 * Math.max(...q(nx, ny)));
        q(x, y)[a] += 0.5 * (goal - q(x, y)[a]);
        x = nx; y = ny;
        if (end) break;
      }
      if (marks.includes(e)) snaps.push({ episode: e, value: Object.fromEntries(Object.entries(Q).map(([k, v]) => [k, Math.max(...v)])) });
    }
    let [x, y] = start;
    const path = [[x, y]];
    let result = 'lost';
    for (let t = 0; t < 16; t++) {
      const s = step(x, y, best(q(x, y)));
      x = s[0]; y = s[1];
      path.push([x, y]);
      if (at(x, y) === 'L') { result = 'lava'; break; }
      if (s[3]) { result = 'exit'; break; }
    }
    const visits = path.filter(([a, b]) => (rewards[a + ',' + b] || 0) > 0).length;
    if (result === 'lost' && visits > 1) result = 'loop';
    return { path, result, snaps };
  }

  /* ---------- Asking clearly (gate S) ---------- */
  const PARTS = {
    count: { one: 1, two: 2, three: 3 },
    colour: { blue: 0, yellow: 1, pink: 2 },
    kind: { Wisps: 'Wisp', Brutes: 'Brute' },
    place: { 'in the snow': 'Snow', 'in the swamp': 'Swamp', 'in a cave': 'Cave' },
  };
  // Whatever the request leaves out, the picture maker fills in by chance.
  function imagine(words, r) {
    const out = {};
    for (const [part, opts] of Object.entries(PARTS)) {
      const said = words.find(w => w in opts), vals = Object.values(opts);
      out[part] = said ? opts[said] : vals[Math.floor(r() * vals.length)];
    }
    return out;
  }
  const samePicture = (a, b) => Object.keys(PARTS).every(k => a[k] === b[k]);

  const api = { rng, shuffle, classify, accuracy, labelFloor, pickFloor, muddyFloor, crateFloor, countPairs, nextWord, speak, SCROLLS, signal, fires, cases, NEURONS, output, neuronWrong, MAZES, trainDash, PARTS, imagine, samePicture };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AI = api;
})(typeof window !== 'undefined' ? window : globalThis);
