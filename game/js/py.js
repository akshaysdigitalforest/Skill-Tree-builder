/* A small Python runner: enough of the language for the Python gates.
   Py.run(code, host, vars) returns { out, events, error, vars }. Each event is one executed line,
   so the screen can replay the program step by step. Tested against real Python in tests/py.test.js */
(function (root) {
  class PyError extends Error {
    constructor(type, msg, line) { super(msg); this.type = type; this.line = line; }
  }
  // Python tells 3 and 3.0 apart, JavaScript does not, so floats get their own box.
  class Float { constructor(v) { this.v = v; } }
  const isNum = v => typeof v === 'number' || typeof v === 'boolean' || v instanceof Float;
  const num = v => v instanceof Float ? v.v : +v;
  const typeName = v => v === null ? 'NoneType' : v instanceof Float ? 'float' : Array.isArray(v) ? 'list' : typeof v === 'number' ? 'int' : typeof v === 'boolean' ? 'bool' : typeof v === 'string' ? 'str' : v && v.range ? 'range' : 'function';
  const truth = v => v === null ? false : isNum(v) ? num(v) !== 0 : typeof v === 'string' || Array.isArray(v) ? v.length > 0 : v.range ? v.range.length > 0 : true;
  function str(v, inside) {
    if (v === null) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return String(v);
    if (v instanceof Float) return Number.isInteger(v.v) && Math.abs(v.v) < 1e16 ? v.v + '.0' : String(v.v);
    if (typeof v === 'string') return inside ? (v.includes("'") && !v.includes('"') ? `"${v}"` : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`) : v;
    if (Array.isArray(v)) return '[' + v.map(x => str(x, true)).join(', ') + ']';
    if (v.range) return 'range';
    return `<function ${v.name}>`;
  }
  const same = (a, b) => isNum(a) && isNum(b) ? num(a) === num(b)
    : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b;

  /* ---------- Reading the code ---------- */
  const WORDS = new Set(['if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'def', 'return', 'break', 'continue', 'pass', 'True', 'False', 'None']);
  const NOT_HERE = new Set(['import', 'from', 'class', 'try', 'except', 'with', 'lambda', 'global', 'del', 'is', 'yield', 'raise', 'assert', 'match']);
  function tokens(text, line) {
    const re = /\s*(?:(#.*)|(\d+\.\d*|\.\d+|\d+)|(f?)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_]\w*)|(\*\*|\/\/|[-+*\/%]=|==|!=|<=|>=|[-+*\/%<>=()\[\],:.]))/y;
    const out = [];
    let i = 0;
    text = text.trimEnd();
    while (i < text.length) {
      re.lastIndex = i;
      const m = re.exec(text);
      if (!m) {
        const ch = text.slice(i).trim()[0];
        throw new PyError('SyntaxError', ch === '"' || ch === "'" ? 'a piece of text is missing its closing quote' : `Python does not understand ${ch} here`, line);
      }
      i = re.lastIndex;
      if (m[1] !== undefined) break;
      if (m[2] !== undefined) out.push({ k: 'num', v: m[2].includes('.') ? new Float(parseFloat(m[2])) : parseInt(m[2], 10) });
      else if (m[4] !== undefined) out.push({ k: m[3] ? 'fstr' : 'str', v: m[4].slice(1, -1).replace(/\\(.)/g, (_, c) => c === 'n' ? '\n' : c === 't' ? '\t' : c) });
      else if (m[5] !== undefined) {
        if (NOT_HERE.has(m[5])) throw new PyError('SyntaxError', `"${m[5]}" is real Python, but this gate does not use it`, line);
        out.push({ k: WORDS.has(m[5]) ? 'word' : 'name', v: m[5] });
      } else out.push({ k: 'op', v: m[6] });
    }
    return out;
  }

  function parse(code) {
    const lines = [];
    code.replace(/\r/g, '').replace(/\t/g, '    ').split('\n').forEach((raw, i) => {
      const t = tokens(raw, i + 1);
      if (t.length) lines.push({ indent: raw.length - raw.trimStart().length, t, line: i + 1 });
    });
    let at = 0;
    function block(indent) {
      const body = [];
      while (at < lines.length && lines[at].indent >= indent) {
        if (lines[at].indent > indent) throw new PyError('IndentationError', 'this line has too many spaces in front', lines[at].line);
        body.push(statement(indent));
      }
      return body;
    }
    function inner(indent, line) {
      if (at >= lines.length || lines[at].indent <= indent) throw new PyError('IndentationError', 'the line after a colon must start with extra spaces', line);
      const b = block(lines[at].indent);
      if (at < lines.length && lines[at].indent > indent) throw new PyError('IndentationError', 'the spaces in front do not line up with the lines above', lines[at].line);
      return b;
    }
    function statement(indent) {
      const { t, line } = lines[at++], p = reader(t, line);
      const head = () => { p.need(':', 'this line needs a colon : at the end'); p.end(); return inner(indent, line); };
      if (p.word('if')) {
        const s = { s: 'if', line, tests: [[p.expr(), null, line]], other: null };
        s.tests[0][1] = head();
        while (at < lines.length && lines[at].indent === indent && lines[at].t[0].v === 'elif' && lines[at].t[0].k === 'word') {
          const L = lines[at++], q = reader(L.t, L.line);
          q.word('elif');
          const c = q.expr();
          q.need(':', 'this line needs a colon : at the end'); q.end();
          s.tests.push([c, inner(indent, L.line), L.line]);
        }
        if (at < lines.length && lines[at].indent === indent && lines[at].t[0].v === 'else' && lines[at].t[0].k === 'word') {
          const L = lines[at++], q = reader(L.t, L.line);
          q.word('else'); q.need(':', 'else needs a colon : after it'); q.end();
          s.other = inner(indent, L.line);
        }
        return s;
      }
      if (p.word('while')) { const c = p.expr(); return { s: 'while', line, c, body: head() }; }
      if (p.word('for')) {
        const name = p.name('for needs a name, like: for i in range(3):');
        if (!p.word('in')) throw new PyError('SyntaxError', 'for needs the word in, like: for i in range(3):', line);
        const e = p.expr();
        return { s: 'for', line, name, e, body: head() };
      }
      if (p.word('def')) {
        const name = p.name('def needs a name for the function');
        p.need('(', 'a function name needs brackets ( ) after it');
        const args = [];
        while (!p.op(')')) { args.push(p.name('this function needs its closing bracket')); if (!p.op(',') && !p.peek(')')) throw new PyError('SyntaxError', 'put a comma between the inputs', line); }
        return { s: 'def', line, name, args, body: head() };
      }
      for (const w of ['break', 'continue', 'pass']) if (p.word(w)) { p.end(); return { s: w, line }; }
      if (p.word('return')) { const e = p.done() ? { e: 'lit', v: null } : p.expr(); p.end(); return { s: 'return', line, e }; }
      if (p.peek('elif') || p.peek('else')) throw new PyError('SyntaxError', `${t[0].v} needs an if above it, at the same indent`, line);
      const e = p.expr();
      for (const o of ['=', '+=', '-=', '*=', '/=', '%=']) if (p.op(o)) {
        if (e.e !== 'name' && e.e !== 'index') throw new PyError('SyntaxError', 'the left side of = must be a name', line);
        const v = p.expr();
        p.end();
        return { s: 'set', line, to: e, v: o === '=' ? v : { e: 'bin', o: o[0], a: e, b: v } };
      }
      p.end();
      return { s: 'expr', line, e };
    }
    const prog = block(lines.length ? lines[0].indent : 0);
    if (at < lines.length) throw new PyError('IndentationError', 'the spaces in front do not line up with the lines above', lines[at].line);
    if (lines.length && lines[0].indent) throw new PyError('IndentationError', 'the first line must start at the left edge', lines[0].line);
    return prog;
  }

  function reader(t, line) {
    let i = 0;
    const err = m => { throw new PyError('SyntaxError', m, line); };
    const is = (v, k = 'op') => i < t.length && t[i].k === k && t[i].v === v;
    const eat = (v, k) => is(v, k) && (i++, true);
    const bin = (next, ops) => () => {
      let a = next();
      for (let o; (o = ops.find(x => is(x)));) { i++; a = { e: 'bin', o, a, b: next() }; }
      return a;
    };
    function atom() {
      const x = t[i++];
      if (!x) err('this line stops too early');
      if (x.k === 'num' || x.k === 'str') return { e: 'lit', v: x.v };
      if (x.k === 'fstr') return { e: 'fstr', parts: x.v.split(/(\{[^{}]*\})/).map(s => /^\{.+\}$/.test(s) ? sub(s.slice(1, -1)) : { e: 'lit', v: s }) };
      if (x.k === 'name') return { e: 'name', v: x.v };
      if (x.k === 'word' && ['True', 'False', 'None'].includes(x.v)) return { e: 'lit', v: { True: true, False: false, None: null }[x.v] };
      if (x.k === 'op' && x.v === '(') { const e = expr(); if (!eat(')')) err('a bracket ( is never closed'); return e; }
      if (x.k === 'op' && x.v === '[') return { e: 'list', items: args(']') };
      return err(`Python did not expect ${x.v} here`);
    }
    const sub = s => { const r = reader(tokens(s, line), line), e = r.expr(); r.end(); return e; };
    function args(close) {
      const a = [];
      while (!eat(close)) {
        a.push(expr());
        if (!eat(',') && !is(close)) err(i >= t.length ? `a bracket is never closed, it needs ${close}` : 'put a comma between the values');
      }
      return a;
    }
    function post() {
      let e = atom();
      for (;;) {
        if (eat('(')) e = { e: 'call', f: e, args: args(')') };
        else if (eat('[')) { const k = expr(); if (!eat(']')) err('a square bracket [ is never closed'); e = { e: 'index', a: e, k }; }
        else if (eat('.')) { const n = t[i++]; if (!n || n.k !== 'name') err('a name must follow the dot'); e = { e: 'attr', a: e, n: n.v }; }
        else return e;
      }
    }
    const power = () => { const a = post(); return eat('**') ? { e: 'bin', o: '**', a, b: unary() } : a; };
    const unary = () => eat('-') ? { e: 'neg', a: unary() } : eat('+') ? unary() : power();
    const mul = bin(unary, ['*', '//', '/', '%']), add = bin(mul, ['+', '-']);
    function compare() {
      const first = add(), rest = [];
      for (;;) {
        const o = ['<=', '>=', '==', '!=', '<', '>'].find(x => is(x));
        if (o) i++;
        const w = o || (eat('in', 'word') ? 'in' : is('not', 'word') && t[i + 1]?.v === 'in' ? (i += 2, 'not in') : null);
        if (!w) return rest.length ? { e: 'cmp', first, rest } : first;
        rest.push([w, add()]);
      }
    }
    const not = () => eat('not', 'word') ? { e: 'not', a: not() } : compare();
    const and = () => { let a = not(); while (eat('and', 'word')) a = { e: 'and', a, b: not() }; return a; };
    const or = () => { let a = and(); while (eat('or', 'word')) a = { e: 'or', a, b: and() }; return a; };
    function expr() {
      const a = or();
      if (!eat('if', 'word')) return a;
      const c = or();
      if (!eat('else', 'word')) err('this short if needs an else');
      return { e: 'tern', c, a, b: expr() };
    }
    return {
      expr, op: v => eat(v), word: v => eat(v, 'word'), done: () => i >= t.length,
      peek: v => i < t.length && t[i].v === v && t[i].k !== 'str',
      name: m => t[i]?.k === 'name' ? t[i++].v : err(m),
      need: (v, m) => eat(v) || err(is('=') ? 'to compare two values use ==, not =' : m),
      end: () => i >= t.length || err(is('=') ? 'to compare two values use ==, not =' : `Python did not expect ${t[i].v} here`),
    };
  }

  /* ---------- Running it ---------- */
  const BREAK = {}, CONTINUE = {};
  function run(code, host = {}, vars = {}, limit = 3000) {
    const out = [], events = [], globals = { ...vars };
    let line = 1, steps = 0, depth = 0;
    const fail = (t, m) => { throw new PyError(t, m, line); };
    const copy = v => Array.isArray(v) ? v.map(copy) : v;
    const list = v => Array.isArray(v) ? v : v && v.range ? v.range : typeof v === 'string' ? [...v] : fail('TypeError', `a for loop cannot walk through ${article(typeName(v))}`);
    const article = n => (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n;
    const whole = (v, who) => typeof v === 'number' || typeof v === 'boolean' ? +v : fail('TypeError', `${who} needs a whole number, not ${article(typeName(v))}`);
    const want = (a, lo, hi, n) => { if (a.length < lo || a.length > hi) fail('TypeError', `${n}() got ${a.length} ${a.length === 1 ? 'value' : 'values'}, but needs ${lo === hi ? lo : `${lo} to ${hi}`}`); };
    const fl = v => { if (!Number.isFinite(v)) fail('OverflowError', 'this number is too big'); return new Float(v); };
    const pickBy = (n, sign) => a => { const l = a.length === 1 ? list(a[0]) : a; if (!l.length) fail('ValueError', `${n}() needs at least one value`); return l.reduce((x, y) => order(y, x) * sign > 0 ? y : x); };
    const builtins = {
      print: a => { out.push(a.map(v => str(v)).join(' ')); return null; },
      len: a => { want(a, 1, 1, 'len'); return typeof a[0] === 'string' || Array.isArray(a[0]) ? a[0].length : a[0]?.range ? a[0].range.length : fail('TypeError', `len() cannot measure ${article(typeName(a[0]))}`); },
      range: a => {
        want(a, 1, 3, 'range');
        const [s, e, d] = (a.length === 1 ? [0, a[0], 1] : [a[0], a[1], a[2] ?? 1]).map(v => whole(v, 'range()')), r = [];
        if (!d) fail('ValueError', 'range() cannot step by 0');
        for (let i = s; d > 0 ? i < e : i > e; i += d) { if (r.length > 5000) fail('StepLimit', 'this range is too long for this gate'); r.push(i); }
        return { range: r };
      },
      str: a => { want(a, 1, 1, 'str'); return str(a[0]); },
      int: a => {
        want(a, 1, 1, 'int');
        if (isNum(a[0])) return Math.trunc(num(a[0]));
        if (typeof a[0] === 'string') return /^\s*[-+]?\d+\s*$/.test(a[0]) ? parseInt(a[0], 10) : fail('ValueError', `int() cannot read ${str(a[0], true)} as a whole number`);
        return fail('TypeError', `int() cannot use ${article(typeName(a[0]))}`);
      },
      float: a => { want(a, 1, 1, 'float'); const v = isNum(a[0]) ? num(a[0]) : typeof a[0] === 'string' && a[0].trim() ? Number(a[0]) : NaN; return Number.isNaN(v) ? fail('ValueError', `float() cannot read ${str(a[0], true)}`) : fl(v); },
      bool: a => { want(a, 1, 1, 'bool'); return truth(a[0]); },
      abs: a => { want(a, 1, 1, 'abs'); return !isNum(a[0]) ? fail('TypeError', 'abs() needs a number') : a[0] instanceof Float ? fl(Math.abs(a[0].v)) : Math.abs(+a[0]); },
      sum: a => { want(a, 1, 1, 'sum'); return list(a[0]).reduce((x, y) => math('+', x, y), 0); },
      max: pickBy('max', 1), min: pickBy('min', -1),
      input: () => fail('NameError', 'input() is real Python, but nobody can type while a gate runs. The values are already given to you'),
    };
    function order(a, b) {
      if (isNum(a) && isNum(b)) return num(a) - num(b);
      if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
      return fail('TypeError', `cannot compare ${article(typeName(a))} with ${article(typeName(b))}`);
    }
    function math(o, a, b) {
      if (o === '+' && ((typeof a === 'string' && typeof b === 'string') || (Array.isArray(a) && Array.isArray(b)))) {
        if (a.length + b.length > 5000) fail('StepLimit', 'this value is too long for this gate');
        return typeof a === 'string' ? a + b : [...a, ...b];
      }
      if (o === '*' && (typeof a === 'string' || typeof b === 'string') && (typeof a === 'number' || typeof b === 'number')) {
        const [s, n] = typeof a === 'string' ? [a, b] : [b, a];
        return s.length * n > 5000 ? fail('StepLimit', 'this text is too long for this gate') : s.repeat(Math.max(0, n));
      }
      if (!isNum(a) || !isNum(b)) fail('TypeError', `cannot use ${o} between ${article(typeName(a))} and ${article(typeName(b))}`);
      const x = num(a), y = num(b), f = a instanceof Float || b instanceof Float;
      if ('/%'.includes(o[0]) && y === 0) fail('ZeroDivisionError', 'a number cannot be divided by zero');
      if (o === '/') return fl(x / y);
      const r = o === '+' ? x + y : o === '-' ? x - y : o === '*' ? x * y : o === '//' ? Math.floor(x / y) : o === '%' ? x - y * Math.floor(x / y) : x ** y;
      if (f || (o === '**' && y < 0)) return fl(r);
      return Number.isSafeInteger(r) ? r : fail('OverflowError', 'this number is too big for this gate');
    }
    function item(l, k) {
      if (typeof l !== 'string' && !Array.isArray(l)) fail('TypeError', `cannot use [ ] on ${article(typeName(l))}`);
      const n = whole(k, 'a list position'), i = n < 0 ? n + l.length : n;
      return i < 0 || i >= l.length ? fail('IndexError', `there is no position ${n}. Counting starts at 0, so the last one here is ${l.length - 1}`) : i;
    }
    function lookup(n, env) {
      for (const s of [env, globals, host, builtins]) if (Object.prototype.hasOwnProperty.call(s, n)) return s === host || s === builtins ? { name: n, js: s[n] } : s[n];
      return fail('NameError', `Python does not know the name ${n}. Is it spelled right, or is it text that needs quotes?`);
    }
    function ev(x, env) {
      switch (x.e) {
        case 'lit': return x.v;
        case 'fstr': return x.parts.map(p => str(ev(p, env))).join('');
        case 'name': return lookup(x.v, env);
        case 'list': return x.items.map(i => ev(i, env));
        case 'bin': return math(x.o, ev(x.a, env), ev(x.b, env));
        case 'neg': { const v = ev(x.a, env); return !isNum(v) ? fail('TypeError', `cannot put a minus in front of ${article(typeName(v))}`) : v instanceof Float ? new Float(-v.v) : 0 - v; }
        case 'not': return !truth(ev(x.a, env));
        case 'and': { const a = ev(x.a, env); return truth(a) ? ev(x.b, env) : a; }
        case 'or': { const a = ev(x.a, env); return truth(a) ? a : ev(x.b, env); }
        case 'tern': return truth(ev(x.c, env)) ? ev(x.a, env) : ev(x.b, env);
        case 'cmp': {
          let a = ev(x.first, env);
          for (const [o, e] of x.rest) {
            const b = ev(e, env);
            const has = () => typeof b === 'string' ? (typeof a === 'string' ? b.includes(a) : fail('TypeError', 'only text can be searched for inside text')) : list(b).some(v => same(v, a));
            const ok = o === '==' ? same(a, b) : o === '!=' ? !same(a, b) : o === 'in' ? has() : o === 'not in' ? !has() : o === '<' ? order(a, b) < 0 : o === '>' ? order(a, b) > 0 : o === '<=' ? order(a, b) <= 0 : order(a, b) >= 0;
            if (!ok) return false;
            a = b;
          }
          return true;
        }
        case 'index': { const l = ev(x.a, env); return l[item(l, ev(x.k, env))]; }
        case 'attr': return fail('SyntaxError', `${x.n} needs brackets ( ) after it`);
        case 'call': return call(x, env);
      }
    }
    function call(x, env) {
      if (x.f.e === 'attr') {
        const o = ev(x.f.a, env), a = x.args.map(v => ev(v, env)), n = x.f.n;
        if (Array.isArray(o) && n === 'append') { want(a, 1, 1, 'append'); o.push(a[0]); return null; }
        if (typeof o === 'string' && (n === 'upper' || n === 'lower') && !a.length) return n === 'upper' ? o.toUpperCase() : o.toLowerCase();
        return fail('AttributeError', `${article(typeName(o))} has no ${n}() in this gate`);
      }
      const f = ev(x.f, env), a = x.args.map(v => ev(v, env));
      if (f && f.js) return f.js(a, fail, out);
      if (!f || !f.body) return fail('TypeError', `${x.f.v || 'this'} is ${article(typeName(f))}, not something you can call with ( )`);
      want(a, f.args.length, f.args.length, f.name);
      if (++depth > 40) fail('RecursionError', 'this function keeps calling itself');
      const back = line, r = exec(f.body, Object.fromEntries(f.args.map((n, i) => [n, a[i]])), true);
      depth--; line = back;
      return r && 'ret' in r ? r.ret : null;
    }
    function step(l, env) {
      line = l;
      if (++steps > limit) fail('StepLimit', 'this program never stops. Check what should end the loop');
      if (events.length < 400) events.push({ line: l, vars: Object.entries({ ...globals, ...env }).filter(([, v]) => !(v && (v.body || v.js))).map(([k, v]) => [k, str(copy(v), true)]), out: out.length, world: host.__see ? host.__see() : null });
    }
    function exec(body, env) {
      for (const s of body) {
        step(s.line, env);
        if (s.s === 'expr') ev(s.e, env);
        else if (s.s === 'set') {
          const v = ev(s.v, env);
          if (s.to.e === 'name') env[s.to.v] = v;
          else { const l = ev(s.to.a, env); if (!Array.isArray(l)) fail('TypeError', `cannot change one part of ${article(typeName(l))}`); l[item(l, ev(s.to.k, env))] = v; }
        } else if (s.s === 'if') {
          let body2 = s.other;
          for (const [c, b, l] of s.tests) { if (l !== s.line) step(l, env); if (truth(ev(c, env))) { body2 = b; break; } }
          if (body2) { const r = exec(body2, env); if (r) return r; }
        } else if (s.s === 'while') {
          while (truth(ev(s.c, env))) { const r = exec(s.body, env); if (r === BREAK) break; if (r && r !== CONTINUE) return r; step(s.line, env); }
        } else if (s.s === 'for') {
          for (const v of list(ev(s.e, env))) { env[s.name] = v; const r = exec(s.body, env); if (r === BREAK) break; if (r && r !== CONTINUE) return r; step(s.line, env); }
        } else if (s.s === 'def') env[s.name] = { name: s.name, args: s.args, body: s.body };
        else if (s.s === 'return') return { ret: ev(s.e, env) };
        else if (s.s === 'break') return BREAK;
        else if (s.s === 'continue') return CONTINUE;
      }
      return null;
    }
    let error = null;
    try {
      const prog = parse(code);
      exec(prog, globals);
      step(line, globals);
    } catch (e) {
      if (e instanceof RangeError) e = new PyError('RecursionError', 'something here contains itself, and never ends', line);
      if (!(e instanceof PyError)) throw e;
      error = { type: e.type, msg: e.message, line: e.line, early: !events.length };
      if (host.__see && events.length) events.push({ ...events.at(-1), world: host.__see(), out: out.length });
    }
    return { out, events, error, vars: globals };
  }
  const api = { run, str, Float };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Py = api;
})(typeof window !== 'undefined' ? window : globalThis);
