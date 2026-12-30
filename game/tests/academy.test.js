// Runs every example, practice task and exam question in the academy, here and in real Python.
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const Py = require('../js/py.js');
const AI = require('../js/ai.js');
globalThis.AI = AI;
const { check } = require('../js/levels.js');
const A = require('../js/academy.js');
const orders = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => orders(a.filter((_, j) => j !== i), k - 1).map(c => [x, ...c]));
const tasks = A.MODULES.flatMap(m => [...m.lessons.map((l, i) => { assert.equal(l.task.l, i, l.name); return l.task; }), ...m.exam]);
const demos = A.MODULES.flatMap(m => m.lessons.flatMap(l => [l.code, ...l.tries.map(t => t[1])]));

for (const m of A.MODULES) test(`module: ${m.name}`, () => {
  for (const t of [...m.lessons.map(l => l.task), ...m.exam]) {
    const name = t.ask || t.code;
    assert.ok(m.lessons[t.l], name);
    if (t.q === 'out') { const r = Py.run(t.code); assert.equal(r.error, null, name); assert.ok(!t.wrong.includes(A.right(t)), name); assert.equal(new Set(t.wrong).size, 3, name); }
    if (t.q === 'pick') assert.ok(t.opts[t.right] && t.why, name);
    if (t.q === 'fill') {
      const L = A.level(t), n = t.code.split('___').length - 1;
      assert.equal(n, t.sol.length, name);
      assert.ok(check(L, A.put(t, t.sol)).ok, name);
      const wins = orders(t.tiles, n).filter(p => check(L, A.put(t, p)).ok);
      assert.equal(wins.length, 1, name + ' ' + JSON.stringify(wins));
    }
    if (t.q === 'write') { const L = A.level(t); assert.ok(check(L, t.answer).ok, name + check(L, t.answer).why); assert.ok(!check(L, t.start).ok, name); }
  }
  for (let s = 1; s < 50; s++) { const e = A.exam(m, AI.rng(s)); assert.equal(e.length, A.EXAM.size); assert.equal(new Set(e).size, A.EXAM.size); }
});
test('every lesson that teaches has its film and three key points', () => {
  const { existsSync } = require('node:fs'), { join } = require('node:path');
  A.MODULES.forEach((M, m) => M.lessons.forEach((L, l) => {
    if (!L.teach) return;
    assert.equal(L.teach.length, 3, L.name);
    for (const e of ['mp4', 'jpg']) assert.ok(existsSync(join(__dirname, `../media/teach-${m + 1}-${l + 1}.${e}`)), `${L.name}: no ${e}`);
  }));
});
test('real Python agrees with every example and answer', { skip: spawnSync('python3', ['-V']).status !== 0 }, () => {
  const all = [...demos, ...tasks.filter(t => t.q !== 'pick').map(t => t.q === 'out' ? t.code : t.q === 'fill' ? A.put(t, t.sol) : t.answer)].filter(c => !c.includes('never changes'));
  const p = spawnSync('python3', ['-I', '-c', `
import json, sys, io, contextlib
r = []
for c in json.load(sys.stdin):
    o = io.StringIO(); e = None
    try:
        with contextlib.redirect_stdout(o): exec(compile(c, "p", "exec"), {"__name__": "__main__"})
    except BaseException as x: e = type(x).__name__
    r.append([o.getvalue(), e])
print(json.dumps(r))`], { input: JSON.stringify(all), encoding: 'utf8' });
  JSON.parse(p.stdout).forEach(([out, err], i) => { const r = Py.run(all[i]); assert.equal(r.out.map(l => l + '\n').join(''), out, all[i]); assert.equal(r.error?.type ?? null, err, all[i]); });
});
