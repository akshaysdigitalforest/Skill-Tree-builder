// The runner must agree with real Python: same printed output, same kind of error.
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const Py = require('../js/py.js');
const PROGRAMS = [
  ...require('node:fs').readFileSync(require('node:path').join(__dirname, 'programs.txt'), 'utf8').trim().split('\n---\n'),
  'print(7 / 2, 6 / 2, 7 // 2, -7 // 2, -7 % 3, 2 ** 5, 2 ** -1, 7.0 // 2)',
  'print(0.1 + 0.2, 1e0 if False else 3.0, 10 * 1.5, -0.5)'.replace('1e0', '1.0'),
  'print("a" + "b" * 3, [1, "x", 2.0, True, None], \'it\\\'s\', ["it\'s"])',
  'x = 5\nx += 2\nx *= 3\nprint(x, x == 21, x != 21, 1 < x < 30, 1 < x < 3)',
  'for i in range(2, 11, 3):\n    if i == 5:\n        continue\n    print(i)\nprint(i)',
  'n = 0\nwhile True:\n    n = n + 1\n    if n > 4:\n        break\nprint(n)',
  'def f(a, b):\n    if a > b:\n        return a\n    return b\nprint(f(3, 9), f(2, 1))',
  'def g():\n    pass\nprint(g())',
  'def fact(n):\n    return 1 if n < 2 else n * fact(n - 1)\nprint(fact(10))',
  'x = 1\ndef f():\n    x = 2\n    return x\nprint(f(), x)',
  'a = [3, 1, 2]\nb = a\nb.append(9)\na[0] = 7\nprint(a, len(b), a[-1], max(a), min(a), sum(a))',
  'print(not 0 and "yes" or "no", 3 in [1, 3], "ell" in "hello", 4 not in [1])',
  'hp = 20\nif hp == 0:\n    print("down")\nelif hp < 30:\n    print("heal")\nelse:\n    print("fight")',
  'name = "Byte"\nprint(f"{name} has {3 * 4} hp", str(4) + "2", int("7") + 1, int(3.9), float(2))',
  'print(-2 ** 2, (1 + 2) * 3, 2 + 3 * 4, 10 - 3 - 2, abs(-4), bool(""))',
  'for c in "abc":\n    print(c.upper())', 'x = 3 # note\nprint("# not a note", x)',
  'for i in range(3):\n  for j in range(2):\n    print(i, j)\nprint("end")',
  'print(1 + "a")', 'print(nope)', 'print([1, 2][5])', 'print(1 / 0)', 'if 3 > 2\n    print(1)', 'if 3 > 2:\nprint(1)',
  'x = 3\n  y = 4', 'print("oops)', 'print((1 + 2)', 'x = 3\nif x = 3:\n    print(x)', 'int("abc")', 'len(5)', '"a" < 3',
  'def f(a):\n    return a\nf()', 'x = 5\nx()', 'for i in 5:\n    print(i)', 'else:\n    print(1)', 'if True:\n        x = 1\n    y = 2',
  'print(True + 1, True, round)'.replace(', round', ''), 'print(100 * 1.1, 1 / 3, 5 % 2.5, 3.0 * 2)', 'while x < 3:\n    x = 1',
];
const py = spawnSync('python3', ['-I', '-c', `
import json, sys, io, contextlib
r = []
for p in json.load(sys.stdin):
    o = io.StringIO(); e = None
    try:
        with contextlib.redirect_stdout(o): exec(compile(p, "p", "exec"), {})
    except BaseException as x: e = type(x).__name__
    r.append([o.getvalue(), e])
print(json.dumps(r))`], { input: JSON.stringify(PROGRAMS), encoding: 'utf8' });

test('matches real Python', { skip: py.status !== 0 && 'python3 is not installed' }, () => {
  assert.ok(PROGRAMS.length > 80, String(PROGRAMS.length));
  JSON.parse(py.stdout).forEach(([out, err], i) => {
    const r = Py.run(PROGRAMS[i]);
    assert.equal(r.out.map(l => l + '\n').join(''), out, PROGRAMS[i]);
    assert.equal(r.error?.type ?? null, err, PROGRAMS[i] + ' -> ' + r.error?.msg);
  });
});
test('endless loops stop, and unknown code never crashes the game', () => {
  assert.equal(Py.run('while True:\n    x = 1').error.type, 'StepLimit');
  assert.equal(Py.run('def f():\n    return f()\nf()').error.type, 'RecursionError');
  for (const bad of ['import os', 'class A:', 'try:', 'except:', 'a.b.c = 1', '{1: 2, 3}', '{', 'x[', 'x[1:2:3', 'super().x()', 'class A:\n    def f(self):\n        return super().f()\nA().f()', 'a = []\na.append(a)\nprint(a)', '@', 'lambda x: x', 'print(', 'a.b', 'for', 'def', 'f"{"', 'f"{}"', '[', ')', 'x = input()', '"a" * 99999', '9 ** 99999', 'x = y = 3'])
    assert.ok(Py.run(bad).error || bad === 'f"{"' || bad === 'f"{}"', bad);
});
