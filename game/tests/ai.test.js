// Checks that every floor can be won for the right reason, and lost for the right reason.
const test = require('node:test');
const assert = require('node:assert');
const AI = require('../js/ai.js');
const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const combos = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => combos(a.slice(i + 1), k - 1).map(c => [x, ...c]));
const group = c => c.kind + (c.size > 0.5 ? 'L' : 'S');

test('gate E floor 1: right labels pass, swapped labels fail', () => {
  for (const s of SEEDS) {
    const { deck, tests } = AI.labelFloor(AI.rng(s));
    assert.ok(AI.accuracy(deck, tests) === 1);
    const swapped = deck.map(c => ({ ...c, label: c.kind === 'Wisp' ? 'Brute' : 'Wisp' }));
    assert.ok(AI.accuracy(swapped, tests) === 0);
  }
});
for (const boss of [false, true]) test(`gate E ${boss ? 'boss' : 'floor 2'}: a varied pick passes, the easy pick fails`, () => {
  for (const s of SEEDS.slice(0, 60)) {
    const { pool, tests, picks } = AI.pickFloor(boss, AI.rng(s));
    for (const c of combos(pool, picks)) {
      const groups = new Set(c.map(group)), pass = AI.accuracy(c, tests) === 1;
      if (groups.size === 4) assert.ok(pass);
      // Small Wisps and big Brutes only: size looks like the clue, and it is not.
      if ([...groups].every(g => g === 'WispS' || g === 'BruteL')) assert.ok(!pass);
      if (boss && groups.size < 4) assert.ok(!pass);
    }
  }
});
test('gate D: every word puzzle has an answer and few of them', () => {
  for (const p of AI.SCROLLS) {
    const n = p.target.split(' ').length;
    const ok = combos(p.scrolls, p.picks).filter(c => AI.speak(AI.countPairs(c), p.target.split(' ')[0], n).words.join(' ') === p.target);
    assert.ok(ok.length >= 1 && ok.length <= 3, `${p.target}: ${ok.length}`);
    assert.ok(!p.scrolls.includes(p.target));
  }
});
test('gate C: wrong labels hurt the score and cleaning fixes it', () => {
  for (const s of SEEDS) for (const hard of [false, true]) {
    const { cards, tests, bad } = AI.muddyFloor(hard, AI.rng(s));
    const good = cards.filter(c => c.label === c.kind);
    assert.equal(cards.length - good.length, bad);
    assert.ok(AI.accuracy(cards, tests) <= 0.76);
    assert.equal(AI.accuracy(good, tests), 1);
    assert.ok(new Set(good.map(c => c.kind)).size === (hard ? 3 : 2));
  }
});
test('gate C boss: only the two missing groups fix every land', () => {
  for (const s of SEEDS.slice(0, 100)) {
    const f = AI.crateFloor(AI.rng(s));
    const wins = combos(f.crates, 2).filter(c => {
      const t = [...f.base, ...c.flatMap(x => x.items)];
      return Object.values(f.lands).every(l => AI.accuracy(t, l) === 1);
    });
    assert.equal(wins.length, 1);
  }
});
test('gate B: the dials can solve every floor, and the boss needs two neurons', () => {
  const settings = k => Array.from({ length: k }).reduce(acc => acc.flatMap(a => [-2, -1, 0, 1, 2].map(v => [...a, v])), [[]])
    .flatMap(w => [1, 2, 3].map(t => ({ w, t })));
  const [a, b, xor] = AI.NEURONS;
  for (const n of [a, b]) assert.ok(settings(n.inputs.length).some(u => !AI.neuronWrong(n, [u]).length));
  const all = settings(2);
  assert.ok(!all.some(u => !AI.neuronWrong({ ...xor, hidden: false }, [u]).length));
  assert.ok(all.some(u => all.some(v => !AI.neuronWrong(xor, [u, v]).length)));
});
test('gate A: rewards decide what Dash learns', () => {
  const [a, b, c] = AI.MAZES;
  for (const s of SEEDS.slice(0, 40)) {
    const run = (m, r) => AI.trainDash(m, r, s).result;
    assert.equal(run(a, { '4,4': 10 }), 'exit');
    assert.equal(run(a, { '3,0': 10 }), 'loop');
    assert.equal(run(b, { '4,2': 10 }), 'lava');
    assert.equal(run(b, { '4,2': 10, '2,0': -10, '2,2': -10 }), 'exit');
    const w = { '3,1': -10, '2,2': -10, '2,0': 1 };
    assert.equal(run(c, { ...w, '4,4': 5 }), 'loop');
    assert.equal(run(c, { ...w, '4,4': 20 }), 'exit');
  }
});
test('gate S: clear words give the same picture, missing words do not', () => {
  const r = AI.rng(3), want = { count: 3, colour: 1, kind: 'Wisp', place: 'Snow' };
  const full = ['three', 'yellow', 'Wisps', 'in the snow'];
  for (let i = 0; i < 100; i++) assert.ok(AI.samePicture(AI.imagine(full, r), want));
  const vague = Array.from({ length: 100 }, () => AI.samePicture(AI.imagine(['three', 'Wisps'], r), want));
  assert.ok(vague.includes(false));
});
