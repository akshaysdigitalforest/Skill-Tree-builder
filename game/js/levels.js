/* The coding floors: puzzle data and the check that decides a win. No screen code.
   {} marks a blank. `sol` is one winning set of tiles, `answer` one winning program; the tests use both. */
(function (root) {
  const Runner = typeof require !== 'undefined' ? require('./py.js') : root.Py;
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  // The dungeon the hero walks through. S start, X exit, # wall, G gem.
  function world(grid) {
    const w = { x: 0, y: 0, d: 0, gems: [] };
    grid.forEach((r, y) => { if (r.includes('S')) { w.x = r.indexOf('S'); w.y = y; } });
    const at = (x, y) => grid[y]?.[x] ?? '#';
    const ahead = () => at(w.x + DIRS[w.d][0], w.y + DIRS[w.d][1]);
    const none = (a, fail, n) => a.length && fail('TypeError', `${n}() takes nothing inside its brackets`);
    const host = {
      forward(a, fail) {
        const n = a.length ? a[0] : 1;
        if (typeof n !== 'number') fail('TypeError', typeof n === 'string' ? `forward() needs a number. "${n}" in quotes is text` : 'forward() needs a whole number');
        for (let i = 0; i < n; i++) {
          if (ahead() === '#') fail('Crash', 'you walked into a wall');
          w.x += DIRS[w.d][0]; w.y += DIRS[w.d][1];
          const k = w.x + ',' + w.y;
          if (at(w.x, w.y) === 'G' && !w.gems.includes(k)) w.gems.push(k);
        }
        return null;
      },
      left(a, fail) { none(a, fail, 'left'); w.d = (w.d + 3) % 4; return null; },
      right(a, fail) { none(a, fail, 'right'); w.d = (w.d + 1) % 4; return null; },
      wall_ahead(a, fail) { none(a, fail, 'wall_ahead'); return ahead() === '#'; },
      at_exit(a, fail) { none(a, fail, 'at_exit'); return at(w.x, w.y) === 'X'; },
    };
    Object.defineProperty(host, '__see', { value: () => ({ x: w.x, y: w.y, d: w.d, gems: [...w.gems] }), enumerable: false });
    return { host, w, done: () => at(w.x, w.y) === 'X', total: grid.join('').split('G').length - 1 };
  }

  // A pretend AI agent, so the loop around it can be real code.
  const agent = {
    think: a => { const n = Array.isArray(a[1]) ? a[1].length : 0; return ['calendar', 'calculator'][n] || 'finish'; },
    use: a => ({ calendar: 'exam is on day 40, today is day 28', calculator: '40 - 28 = 12' })[a[0]] || 'nothing',
    answer: a => (Array.isArray(a[0]) && a[0].includes('40 - 28 = 12') ? '12 days left' : 'I do not know'),
  };
  const guard = yes => ({
    use: (a, fail, out) => { out.push('Did: ' + a[0]); return null; },
    ask_human: a => yes.includes(a[0]),
  });

  const LEVELS = {
    // Part 1: Python
    '0-0': { grid: ['S..#', '##.#', '##.X'], code: ['steps = {}', 'forward(steps)', '{}', 'forward(steps)', '{}', 'forward({})'], tiles: ['2', '"2"', '1', '3', 'right()', 'left()'], sol: ['2', 'right()', 'left()', '1'] },
    '0-1': { cases: [{ out: ['Byte 30'] }], code: ['level = 3', 'power = level {} 10', 'name = {}', 'print(name, {})'], tiles: ['*', '+', '"Byte"', 'Byte', 'power', '"power"'], sol: ['*', '"Byte"', 'power'] },
    '0-2': { cases: [{ out: ['130'] }], start: 'hp = 100\n# A trap takes 35 from hp\n\n# A potion doubles what is left\n\n# Print hp\n', ends: { hp: 130 }, endsWhy: 'The number is right, but hp itself did not change. Work it out with hp.', answer: 'hp = 100\nhp = hp - 35\nhp = hp * 2\nprint(hp)' },
    '1-0': { cases: [{ vars: { level: 3 }, out: ['locked'] }, { vars: { level: 8 }, out: ['open'] }, { vars: { level: 12 }, out: ['open'] }], code: ['if level {} 8:', '    print({})', 'else:', '    print({})'], tiles: ['>=', '>', '==', '"open"', '"locked"', 'open'], sol: ['>=', '"open"', '"locked"'] },
    '1-1': { cases: [{ vars: { hp: 0 }, out: ['down'] }, { vars: { hp: 20 }, out: ['heal'] }, { vars: { hp: 30 }, out: ['fight'] }, { vars: { hp: 80 }, out: ['fight'] }], code: ['if {}:', '    print("down")', 'elif {}:', '    print("heal")', 'else:', '    print({})'], tiles: ['hp < 30', 'hp == 0', 'hp = 0', 'hp > 30', '"fight"', 'fight'], sol: ['hp == 0', 'hp < 30', '"fight"'] },
    '1-2': { cases: [[true, false, 'open'], [true, true, 'wait'], [false, false, 'wait'], [false, true, 'wait']].map(([key, trap, o]) => ({ vars: { key, trap }, out: [o] })), start: '# key and trap are True or False\n# Print open when there is a key and no trap\n# Print wait in every other case\n', answer: 'if key and not trap:\n    print("open")\nelse:\n    print("wait")' },
    '2-0': { grid: ['S.###', '#..##', '##..#', '###..', '####X'], code: ['for i in range({}):', '    forward(1)', '    {}', '    forward(1)', '    {}'], tiles: ['4', '3', '5', '"4"', 'right()', 'left()'], sol: ['4', 'right()', 'left()'] },
    '2-1': { grid: ['S....', '####.', '..X#.', '.###.', '.....'], code: ['while {}:', '    if {}:', '        {}', '    else:', '        {}'], tiles: ['not at_exit()', 'at_exit()', 'wall_ahead()', 'forward(1)', 'right()', 'left()'], sol: ['not at_exit()', 'wall_ahead()', 'right()', 'forward(1)'] },
    '2-2': { grid: ['S.G####', '##..G##', '####..G', '######X'], max: 6, start: '# Collect 3 gems and reach the exit\n# You get 6 lines, so repeat something\nforward(2)\n', answer: 'for i in range(3):\n    forward(2)\n    right()\n    forward(1)\n    left()' },
    '3-0': { cases: [{ vars: { scores: [12, 45, 7, 30] }, out: ['23.5'] }, { vars: { scores: [10, 20] }, out: ['15.0'] }], code: ['total = 0', 'for s in scores:', '    total = total + {}', 'print(total / {})'], tiles: ['s', 'scores', 'len(scores)', '4', '"s"'], sol: ['s', 'len(scores)'] },
    '3-1': { cases: [{ vars: { scores: [12, 45, 7] }, out: ['45'] }, { vars: { scores: [-8, -3, -20] }, out: ['-3'] }], code: ['best = {}', 'for s in scores:', '    if {}:', '        best = {}', 'print(best)'], tiles: ['scores[0]', '0', 's > best', 's < best', 's', 'scores'], sol: ['scores[0]', 's > best', 's'] },
    '3-2': { cases: [[9, 2, 'Wisp'], [9, 8, 'Brute'], [2, 2, 'Brute'], [6, 4, 'Wisp']].map(([h, s, o]) => ({ after: `print(predict(${h}, ${s}))`, out: [o] })), start: 'def predict(horns, size):\n    # Wisp: horns above 5 and size below 5\n    # Anything else is a Brute\n    return "Wisp"\n', answer: 'def predict(horns, size):\n    if horns > 5 and size < 5:\n        return "Wisp"\n    return "Brute"' },
    // Part 3: agents
    '12-1': { cases: [{ vars: { goal: 'days until exam' }, out: ['12 days left'] }], ends: { done: true }, endsWhy: 'It worked by luck. done should end up as True, a clear yes or no.', host: () => agent, code: ['notes = []', 'done = False', 'while {}:', '    step = think(goal, {})', '    if step == "finish":', '        done = {}', '    else:', '        notes.append({})', 'print(answer(notes))'], tiles: ['not done', 'done', 'notes', 'goal', 'True', 'False', 'use(step)', 'step'], sol: ['not done', 'notes', 'True', 'use(step)'] },
    '12-2': { cases: [{ yes: ['email class'], out: ['Did: read notes', 'Did: make quiz', 'Did: email class'] }, { yes: ['delete old files'], out: ['Did: read notes', 'Did: delete old files', 'Did: make quiz'] }].map(c => ({ ...c, vars: { plan: ['read notes', 'delete old files', 'make quiz', 'email class'], risky: ['delete old files', 'email class'] } })), host: c => guard(c.yes), code: ['for step in plan:', '    if step in {}:', '        if not {}:', '            {}', '    {}'], tiles: ['risky', 'plan', 'ask_human(step)', 'use(step)', 'continue', 'break', 'pass'], sol: ['risky', 'ask_human(step)', 'continue', 'use(step)'] },
  };
  const blanks = l => l.code.join('\n').split('{}').length - 1;
  const fill = (l, picks) => { let i = 0; return l.code.join('\n').replace(/\{\}/g, () => picks[i++]); };
  const straight = code => code.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u00a0/g, ' ');

  // Runs every case and stops at the first one that fails.
  function check(l, code) {
    code = straight(code);
    const count = code.split('\n').filter(s => s.trim() && !s.trim().startsWith('#')).length;
    if (l.max && count > l.max) return { ok: false, early: true, why: `That is ${count} lines. This floor allows ${l.max}.`, runs: [] };
    if (l.must && !new RegExp(l.must[0]).test(code.replace(/#.*/g, ''))) return { ok: false, early: true, rule: true, why: l.must[1], runs: [] };
    const runs = [];
    for (const c of l.grid ? [{}] : l.cases) {
      const w = l.grid && world(l.grid);
      const r = Runner.run(code + (c.after ? '\n' + c.after : ''), w ? w.host : l.host ? l.host(c) : {}, JSON.parse(JSON.stringify(c.vars || {})));
      let why = '';
      if (r.error) why = `${r.error.type === 'Crash' ? 'Crash' : r.error.type} on line ${r.error.line}: ${r.error.msg}.`;
      else if (w) why = !w.done() ? 'The program ended, but you are not at the exit.' : w.w.gems.length < w.total ? `You left ${w.total - w.w.gems.length} of ${w.total} gems behind.` : '';
      else if (r.out.join('\n') !== c.out.join('\n')) why = `It printed ${r.out.length ? r.out.slice(0, 8).join(', ') : 'nothing'}. It should print ${c.out.join(', ')}.`;
      else if (l.ends && Object.entries(l.ends).some(([k, v]) => r.vars[k] !== v)) why = l.endsWhy;
      runs.push({ c, r, ok: !why });
      if (why) return { ok: false, early: !!r.error?.early, why, runs };
    }
    return { ok: true, runs };
  }
  const api = { LEVELS, blanks, fill, check, world };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Levels = api;
})(typeof window !== 'undefined' ? window : globalThis);
