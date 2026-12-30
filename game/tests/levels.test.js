// Every coding floor and every many-AIs floor can be won, and the tempting wrong answers lose.
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const { LEVELS, blanks, fill, check } = require('../js/levels.js');
const M = require('../js/many.js');
const orders = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => orders(a.filter((_, j) => j !== i), k - 1).map(c => [x, ...c]));
const subsets = a => a.reduce((s, x) => [...s, ...s.map(y => [...y, x])], [[]]);

for (const [id, l] of Object.entries(LEVELS)) test(`floor ${id}`, () => {
  if (l.code) {
    assert.ok(check(l, fill(l, l.sol)).ok, check(l, fill(l, l.sol)).why);
    const wins = orders(l.tiles, blanks(l)).filter(p => check(l, fill(l, p)).ok).map(p => p.join(' | '));
    assert.deepEqual(wins, [l.sol.join(' | ')]);
  } else {
    assert.ok(check(l, l.answer).ok, check(l, l.answer).why);
    assert.ok(!check(l, l.start).ok);
  }
});
test('typed answers and filled answers are valid real Python', { skip: spawnSync('python3', ['-V']).status !== 0 }, () => {
  for (const l of Object.values(LEVELS)) {
    const p = spawnSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: l.answer || fill(l, l.sol) });
    assert.equal(p.status, 0, String(p.stderr));
  }
});
test('typing the answer without working it out does not count', () => {
  assert.ok(!check(LEVELS['0-2'], 'hp = 100\nprint(130)').ok);
  assert.ok(!check(LEVELS['2-2'], 'forward(2)\nright()\nforward(1)\nleft()\n'.repeat(3)).ok);
  assert.ok(check(LEVELS['1-2'], 'if key and not trap:\n    print(\u201copen\u201d)\nelse:\n    print(\u201cwait\u201d)').ok);
});
test('the market has exactly one set that fits the budget', () => {
  const ok = subsets(M.MARKET.map((_, i) => i)).filter(p => { const r = M.market(p); return r.cost <= M.BUDGET && !r.missing.length; });
  assert.deepEqual(ok, [[3, 4, 5]]);
});
test('each chain has one shortest answer, and the wrong turns fail', () => {
  const wins = M.CHAINS.map(c => [1, 2, 3].flatMap(k => orders(c.blocks, k)).filter(o => M.chain(c, o).ok).map(o => o.join()));
  assert.deepEqual(wins, [['stt,tr,sum'], ['ocr,tr,tts']]);
  assert.ok(!M.chain(M.CHAINS[1], ['cap', 'tts']).ok);
});
test('only one relay is both quick and right enough', () => {
  const ok = orders([0, 1, 0, 1, 0, 1], 3).map(c => c.join()).filter((c, i, a) => a.indexOf(c) === i)
    .filter(c => { const r = M.relay(c.split(',').map(Number)); return r.time <= M.LIMIT.time && r.right >= M.LIMIT.right; });
  assert.deepEqual(ok, ['1,0,0']);
});
