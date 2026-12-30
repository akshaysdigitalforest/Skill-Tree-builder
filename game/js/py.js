/* A small Python runner: the part of the language that the game teaches.
   Py.run(code, host, vars) returns { out, events, error, vars }. Each event is one executed line,
   so the screen can replay the program step by step. Tested against real Python in tests/py.test.js */
(function (root) {
  class PyError extends Error {
    constructor(type, msg, line) { super(msg); this.type = type; this.line = line; }
  }
  // Python tells 3 and 3.0 apart, JavaScript does not, so floats get their own box. Lists are plain arrays.
  class Float { constructor(v) { this.v = v; } }
  class Tuple { constructor(a) { this.a = a; } }
  class Dict { constructor() { this.m = new Map(); } }
  class PySet { constructor() { this.m = new Map(); } }
  class View { constructor(kind, a) { this.kind = kind; this.a = a; } }
  class Range { constructor(a, r) { this.args = a; this.range = r; } }
  class Fn { constructor(o) { Object.assign(this, o); } }
  class Cls { constructor(name, base) { this.name = name; this.base = base; this.attrs = Object.create(null); } }
  class Obj { constructor(cls) { this.cls = cls; this.attrs = Object.create(null); } }
  class Exc { constructor(type, msg) { this.type = type; this.msg = msg; } }
  class Bound { constructor(self, fn, cls) { this.self = self; this.fn = fn; this.cls = cls; this.name = fn.name; } }

  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isNum = v => typeof v === 'number' || typeof v === 'boolean' || v instanceof Float;
  const num = v => v instanceof Float ? v.v : +v;
  const typeName = v => v === null ? 'NoneType' : v instanceof Float ? 'float' : Array.isArray(v) ? 'list' : typeof v === 'number' ? 'int' : typeof v === 'boolean' ? 'bool' : typeof v === 'string' ? 'str'
    : v instanceof Tuple ? 'tuple' : v instanceof Dict ? 'dict' : v instanceof PySet ? 'set' : v instanceof Range ? 'range' : v instanceof View ? v.kind : v instanceof Obj ? v.cls.name : v instanceof Exc ? v.type : v instanceof Cls || v.type ? 'type' : v instanceof Bound ? 'method' : 'function';
  const size = v => typeof v === 'string' || Array.isArray(v) ? v.length : v instanceof Tuple || v instanceof View ? v.a.length : v instanceof Dict || v instanceof PySet ? v.m.size : v instanceof Range ? v.range.length : null;
  const truth = v => v === null ? false : isNum(v) ? num(v) !== 0 : size(v) !== null ? size(v) > 0 : true;
  function str(v, inside) {
    if (v === null) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return String(v);
    if (v instanceof Float) return Number.isInteger(v.v) && Math.abs(v.v) < 1e16 ? (Object.is(v.v, -0) ? '-0' : v.v) + '.0' : String(v.v).replace(/e([+-])(\d)$/, 'e$10$2');
    if (typeof v === 'string') return inside ? (v.includes("'") && !v.includes('"') ? `"${v}"` : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\t/g, '\\t')}'`) : v;
    const all = a => a.map(x => str(x, true)).join(', ');
    if (Array.isArray(v)) return `[${all(v)}]`;
    if (v instanceof Tuple) return v.a.length === 1 ? `(${all(v.a)},)` : `(${all(v.a)})`;
    if (v instanceof Dict) return `{${[...v.m.values()].map(([k, x]) => `${str(k, true)}: ${str(x, true)}`).join(', ')}}`;
    if (v instanceof PySet) return v.m.size ? `{${all([...v.m.values()])}}` : 'set()';
    if (v instanceof View) return `${v.kind}([${all(v.a)}])`;
    if (v instanceof Range) return `range(${v.args.length === 1 ? '0, ' : ''}${v.args.join(', ')})`;
    if (v instanceof Exc) return inside ? `${v.type}(${v.msg ? str(v.msg, true) : ''})` : v.msg;
    if (v instanceof Cls) return `<class '__main__.${v.name}'>`;
    if (v.type) return `<class '${v.name}'>`;
    if (v instanceof Obj) return v.text ? v.text() : `<${v.cls.name} object>`;
    return `<function ${v.name}>`;
  }
  function same(a, b) {
    if (isNum(a) && isNum(b)) return num(a) === num(b);
    const both = T => a instanceof T && b instanceof T;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
    if (both(Tuple)) return same(a.a, b.a);
    if (both(Dict)) return a.m.size === b.m.size && [...a.m].every(([k, [, v]]) => b.m.has(k) && same(v, b.m.get(k)[1]));
    if (both(PySet)) return a.m.size === b.m.size && [...a.m.keys()].every(k => b.m.has(k));
    return a === b;
  }

  /* ---------- Reading the code ---------- */
  const WORDS = new Set(['if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'def', 'return', 'break', 'continue', 'pass', 'True', 'False', 'None', 'class', 'try', 'except', 'finally', 'raise', 'as', 'is']);
  const NOT_HERE = new Set(['import', 'from', 'with', 'lambda', 'global', 'nonlocal', 'del', 'yield', 'assert', 'async', 'await']);
  function tokens(text, line) {
    const re = /\s*(?:(#.*)|(\d+\.\d*|\.\d+|\d+)|(f?)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_]\w*)|(\*\*|\/\/|[-+*\/%]=|==|!=|<=|>=|[-+*\/%<>=()\[\]{},:.|&]))/y;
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
        if (NOT_HERE.has(m[5])) throw new PyError('SyntaxError', `"${m[5]}" is real Python, but this game does not use it`, line);
        out.push({ k: WORDS.has(m[5]) ? 'word' : 'name', v: m[5] });
      } else out.push({ k: 'op', v: m[6] });
    }
    return out;
  }

  function parse(code) {
    const lines = [];
    let open = null, deep = 0;
    code.replace(/\r/g, '').replace(/\t/g, '    ').split('\n').forEach((raw, i) => {
      const t = tokens(raw, i + 1);
      if (!t.length) return;
      if (open) open.t.push(...t); else lines.push(open = { indent: raw.length - raw.trimStart().length, t, line: i + 1 });
      // A line with an open bracket carries on to the next one.
      for (const x of t) if (x.k === 'op') { if ('([{'.includes(x.v)) deep++; else if (')]}'.includes(x.v)) deep = Math.max(0, deep - 1); }
      if (!deep) open = null;
    });
    if (open) throw new PyError('SyntaxError', 'a bracket is never closed', open.line);
    let at = 0;
    const isWord = (i, w) => i < lines.length && lines[i].t[0].k === 'word' && lines[i].t[0].v === w;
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
    const head = (p, indent, line, m = 'this line needs a colon : at the end') => { p.need(':', m); p.end(); return inner(indent, line); };
    // Takes the next line if it is at this indent and starts with this word.
    const also = (indent, w) => { if (at >= lines.length || lines[at].indent !== indent || !isWord(at, w)) return null; const L = lines[at++], p = reader(L.t, L.line); p.word(w); return { p, line: L.line }; };
    const target = (e, line) => {
      if (e.e === 'tuple') e.items.forEach(x => target(x, line));
      else if (!['name', 'index', 'attr'].includes(e.e)) throw new PyError('SyntaxError', 'the left side of = must be a name', line);
      return e;
    };
    function statement(indent) {
      const { t, line } = lines[at++], p = reader(t, line);
      if (p.word('if')) {
        const s = { s: 'if', line, tests: [[p.expr(), null, line]], other: null };
        s.tests[0][1] = head(p, indent, line);
        for (let q; (q = also(indent, 'elif'));) { const c = q.p.expr(); s.tests.push([c, head(q.p, indent, q.line), q.line]); }
        const q = also(indent, 'else');
        if (q) s.other = head(q.p, indent, q.line, 'else needs a colon : after it');
        return s;
      }
      if (p.word('while')) { const c = p.expr(); return { s: 'while', line, c, body: head(p, indent, line) }; }
      if (p.word('for')) {
        const to = p.targets('for needs a name, like: for i in range(3):');
        if (!p.word('in')) throw new PyError('SyntaxError', 'for needs the word in, like: for i in range(3):', line);
        const e = p.list();
        return { s: 'for', line, to, e, body: head(p, indent, line) };
      }
      if (p.word('def')) {
        const name = p.name('def needs a name for the function');
        p.need('(', 'a function name needs brackets ( ) after it');
        const args = [];
        while (!p.op(')')) {
          const n = p.name('this function needs its closing bracket'), d = p.op('=') ? p.expr() : null;
          if (!d && args.at(-1)?.d) throw new PyError('SyntaxError', 'inputs with a default value must come last', line);
          args.push({ n, d });
          if (!p.op(',') && !p.peek(')')) throw new PyError('SyntaxError', 'put a comma between the inputs', line);
        }
        return { s: 'def', line, name, args, body: head(p, indent, line) };
      }
      if (p.word('class')) {
        const name = p.name('class needs a name');
        let base = null;
        if (p.op('(') && !p.op(')')) { base = p.name('put the name of the parent class in the brackets'); p.need(')', 'a bracket ( is never closed'); }
        return { s: 'class', line, name, base, body: head(p, indent, line) };
      }
      if (p.word('try')) {
        const s = { s: 'try', line, body: head(p, indent, line, 'try needs a colon : after it'), catches: [], fin: null };
        for (let q; (q = also(indent, 'except'));) {
          const type = q.p.peek(':') ? null : q.p.name('except needs the name of an error, like ValueError'), as = q.p.word('as') ? q.p.name('as needs a name') : null;
          s.catches.push({ type, as, line: q.line, body: head(q.p, indent, q.line, 'except needs a colon : at the end') });
        }
        const q = also(indent, 'finally');
        if (q) s.fin = head(q.p, indent, q.line);
        if (!s.catches.length && !s.fin) throw new PyError('SyntaxError', 'try needs an except under it', line);
        return s;
      }
      if (p.word('raise')) { const e = p.expr(); p.end(); return { s: 'raise', line, e }; }
      for (const w of ['break', 'continue', 'pass']) if (p.word(w)) { p.end(); return { s: w, line }; }
      if (p.word('return')) { const e = p.done() ? { e: 'lit', v: null } : p.list(); p.end(); return { s: 'return', line, e }; }
      for (const [w, up] of [['elif', 'if'], ['else', 'if'], ['except', 'try'], ['finally', 'try']]) if (p.peek(w)) throw new PyError('SyntaxError', `${w} needs ${up === 'if' ? 'an if' : 'a try'} above it, at the same indent`, line);
      const e = p.list();
      for (const o of ['=', '+=', '-=', '*=', '/=', '%=']) if (p.op(o)) {
        target(e, line);
        const v = p.list();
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
    const sub = s => { const r = reader(tokens(s, line), line), e = r.expr(); r.end(); return e; };
    const hole = s => { const m = /^(.+?):(\.\d+f)$/.exec(s); return m ? { e: 'fmt', a: sub(m[1]), n: +m[2].slice(1, -1) } : sub(s); };
    function atom() {
      const x = t[i++];
      if (!x) err('this line stops too early');
      if (x.k === 'str') { let v = x.v; while (i < t.length && t[i].k === 'str') v += t[i++].v; return { e: 'lit', v }; }
      if (x.k === 'num') return { e: 'lit', v: x.v };
      if (x.k === 'fstr') return { e: 'fstr', parts: x.v.split(/(\{[^{}]*\})/).map(s => /^\{.+\}$/.test(s) ? hole(s.slice(1, -1)) : { e: 'lit', v: s }) };
      if (x.k === 'name') return { e: 'name', v: x.v };
      if (x.k === 'word' && ['True', 'False', 'None'].includes(x.v)) return { e: 'lit', v: { True: true, False: false, None: null }[x.v] };
      if (x.k === 'op' && x.v === '(') {
        if (eat(')')) return { e: 'tuple', items: [] };
        const e = list();
        if (!eat(')')) err('a bracket ( is never closed, or a comma is missing');
        return e;
      }
      if (x.k === 'op' && x.v === '[') {
        if (eat(']')) return { e: 'list', items: [] };
        const first = expr();
        if (eat('for', 'word')) {
          const to = targets('for needs a name here');
          if (!eat('in', 'word')) err('for needs the word in');
          const it = or(), c = eat('if', 'word') ? or() : null;
          if (!eat(']')) err('a square bracket [ is never closed');
          return { e: 'comp', x: first, to, it, c };
        }
        if (!eat(',') && !is(']')) err('put a comma between the values');
        return { e: 'list', items: [first, ...args(']')] };
      }
      if (x.k === 'op' && x.v === '{') {
        const items = [];
        let dict = null;
        while (!eat('}')) {
          const k = expr(), pair = eat(':');
          if (dict !== null && dict !== pair) err(dict ? 'every key in a dictionary needs a colon : and a value' : 'a set holds single values, with no colon');
          dict = pair;
          items.push(pair ? [k, expr()] : k);
          if (!eat(',') && !is('}')) err('put a comma between the items');
        }
        return { e: dict === false ? 'set' : 'dict', items };
      }
      return err(`Python did not expect ${x.v} here`);
    }
    function args(close, kw) {
      const a = [];
      while (!eat(close)) {
        if (kw && t[i]?.k === 'name' && t[i + 1]?.k === 'op' && t[i + 1].v === '=') { const n = t[i].v; i += 2; kw.push([n, expr()]); } else {
          if (kw?.length) err('values with a name must come after the plain ones');
          a.push(expr());
        }
        if (!eat(',') && !is(close)) err('put a comma between the values');
      }
      return a;
    }
    function post() {
      let e = atom();
      for (;;) {
        if (eat('(')) { const kw = []; e = { e: 'call', f: e, args: args(')', kw), kw }; }
        else if (eat('[')) {
          const part = () => is(':') || is(']') ? null : expr();
          const a = part();
          if (eat(':')) { const b = part(), c = eat(':') ? part() : null; e = { e: 'slice', a: e, k: [a, b, c] }; } else { if (!a) err('put a position inside [ ]'); e = { e: 'index', a: e, k: a }; }
          if (!eat(']')) err('a square bracket [ is never closed');
        } else if (eat('.')) { const n = t[i++]; if (!n || n.k !== 'name') err('a name must follow the dot'); e = { e: 'attr', a: e, n: n.v }; }
        else return e;
      }
    }
    const power = () => { const a = post(); return eat('**') ? { e: 'bin', o: '**', a, b: unary() } : a; };
    const unary = () => eat('-') ? { e: 'neg', a: unary() } : eat('+') ? unary() : power();
    const mul = bin(unary, ['*', '//', '/', '%']), add = bin(bin(mul, ['+', '-']), ['&']), pipe = bin(add, ['|']);
    function compare() {
      const first = pipe(), rest = [];
      for (;;) {
        const o = ['<=', '>=', '==', '!=', '<', '>'].find(x => is(x));
        if (o) i++;
        const w = o || (eat('in', 'word') ? 'in' : is('not', 'word') && t[i + 1]?.v === 'in' ? (i += 2, 'not in') : eat('is', 'word') ? (eat('not', 'word') ? 'is not' : 'is') : null);
        if (!w) return rest.length ? { e: 'cmp', first, rest } : first;
        rest.push([w, pipe()]);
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
    // One value, or several with commas, which Python packs into a tuple.
    function list() {
      const a = expr();
      if (!is(',')) return a;
      const items = [a];
      while (eat(',')) { if (i >= t.length || is(')') || is('=')) break; items.push(expr()); }
      return { e: 'tuple', items };
    }
    const nameHere = m => t[i]?.k === 'name' ? t[i++].v : err(m);
    function targets(m) {
      const a = [nameHere(m)];
      while (eat(',')) a.push(nameHere(m));
      return a.length === 1 ? { e: 'name', v: a[0] } : { e: 'tuple', items: a.map(v => ({ e: 'name', v })) };
    }
    return {
      expr, list, targets, name: nameHere, op: v => eat(v), word: v => eat(v, 'word'), done: () => i >= t.length,
      peek: v => i < t.length && t[i].v === v && t[i].k !== 'str',
      need: (v, m) => eat(v) || err(is('=') ? 'to compare two values use ==, not =' : m),
      end: () => i >= t.length || err(is('=') ? 'to compare two values use ==, not =' : `Python did not expect ${t[i].v} here`),
    };
  }

  /* ---------- Running it ---------- */
  const BREAK = {}, CONTINUE = {};
  const PARENTS = { ZeroDivisionError: 'ArithmeticError', OverflowError: 'ArithmeticError', IndexError: 'LookupError', KeyError: 'LookupError' };
  const ERRORS = ['Exception', 'ValueError', 'TypeError', 'NameError', 'ZeroDivisionError', 'IndexError', 'KeyError', 'AttributeError', 'ArithmeticError', 'LookupError', 'OverflowError', 'RecursionError'];
  const UNCATCHABLE = ['StepLimit', 'Crash', 'SyntaxError', 'IndentationError'];
  const article = n => (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n;

  function run(code, host = {}, vars = {}, limit = 3000) {
    const out = [], events = [], globals = Object.assign(Object.create(null), vars);
    let line = 1, steps = 0, depth = 0, midLine = false, quiet = false;
    const fail = (t, m) => { throw new PyError(t, m, line); };
    const no = (what, v) => fail('TypeError', `${what} ${article(typeName(v))}`);
    const list = v => Array.isArray(v) ? v : v instanceof Tuple || v instanceof View ? v.a : v instanceof Range ? v.range : typeof v === 'string' ? [...v] : v instanceof Dict ? [...v.m.values()].map(p => p[0]) : v instanceof PySet ? [...v.m.values()] : no('a loop cannot walk through', v);
    const whole = (v, who) => typeof v === 'number' || typeof v === 'boolean' ? +v : no(`${who} needs a whole number, not`, v);
    const text = (v, who) => typeof v === 'string' ? v : no(`${who} needs text, not`, v);
    const want = (a, lo, hi, n) => { if (a.length < lo || a.length > hi) fail('TypeError', `${n}() got ${a.length} ${a.length === 1 ? 'value' : 'values'}, but needs ${lo === hi ? lo : `${lo} to ${hi}`}`); };
    const fl = v => Number.isFinite(v) ? new Float(v) : fail('OverflowError', 'this number is too big');
    const key = k => isNum(k) ? 'n' + num(k) : typeof k === 'string' ? 's' + k : k === null ? 'N' : k instanceof Tuple ? 't' + k.a.map(x => { const s = key(x); return s.length + ':' + s; }).join('') : k instanceof Obj || k instanceof Cls || k instanceof Fn ? k : no('a key cannot be', k);
    const newSet = a => { const s = new PySet(); a.forEach(v => { if (!s.m.has(key(v))) s.m.set(key(v), v); }); return s; };
    const put = (d, k, v) => { const q = key(k); d.m.set(q, [d.m.has(q) ? d.m.get(q)[0] : k, v]); };
    const show = (v, inside) => {
      if (v instanceof Obj) { const f = find(v.cls, inside ? '__repr__' : '__str__') || find(v.cls, '__repr__'); return f ? text(callFn(f.fn, [v], [], f.cls), '__str__') : `<${v.cls.name} object>`; }
      return str(v, inside);
    };
    const best = (n, sign) => a => { const l = a.length === 1 ? list(a[0]) : a; if (!l.length) fail('ValueError', `${n}() needs at least one value`); return l.reduce((x, y) => order(y, x) * sign > 0 ? y : x); };
    function rounded(x, n) {
      const p = 10 ** n, t = x * p;
      // An exact half goes to the even neighbour, and only the full decimal digits show if it is exact.
      return /^50*$/.test((Math.abs(x).toFixed(Math.min(100, n + 60)).split('.')[1] || '').slice(n)) ? 2 * Math.round(t / 2) / p : n > 0 ? Number(x.toFixed(n)) : Math.round(t) / p;
    }
    const sorted = (l, kw) => { const rev = kw.some(([k, v]) => k === 'reverse' && truth(v)); const s = [...l].map((v, i) => [v, i]).sort((x, y) => (rev ? -1 : 1) * order(x[0], y[0]) || x[1] - y[1]); return s.map(x => x[0]); };
    const TYPES = {
      str: a => { want(a, 0, 1, 'str'); return a.length ? show(a[0]) : ''; },
      int: a => {
        want(a, 1, 1, 'int');
        if (isNum(a[0])) return Math.trunc(num(a[0]));
        if (typeof a[0] === 'string') return /^\s*[-+]?\d+\s*$/.test(a[0]) ? parseInt(a[0], 10) : fail('ValueError', `int() cannot read ${str(a[0], true)} as a whole number`);
        return no('int() cannot use', a[0]);
      },
      float: a => {
        want(a, 1, 1, 'float');
        if (!isNum(a[0]) && typeof a[0] !== 'string') no('float() cannot use', a[0]);
        const v = isNum(a[0]) ? num(a[0]) : /^\s*[-+]?(\d+\.?\d*|\.\d+)\s*$/.test(a[0]) ? Number(a[0]) : NaN;
        return Number.isNaN(v) ? fail('ValueError', `float() cannot read ${str(a[0], true)}`) : fl(v);
      },
      bool: a => { want(a, 0, 1, 'bool'); return a.length ? truth(a[0]) : false; },
      list: a => { want(a, 0, 1, 'list'); return a.length ? [...list(a[0])] : []; },
      tuple: a => { want(a, 0, 1, 'tuple'); return new Tuple(a.length ? [...list(a[0])] : []); },
      set: a => { want(a, 0, 1, 'set'); return newSet(a.length ? list(a[0]) : []); },
      dict: a => { want(a, 0, 1, 'dict'); const d = new Dict(); if (a[0] instanceof Dict) a[0].m.forEach(([k, v]) => put(d, k, v)); else if (a.length) list(a[0]).forEach(p => { const l = list(p); put(d, l[0], l[1]); }); return d; },
    };
    const FUNCS = {
      print: (a, f, o, kw) => {
        const opt = n => { const k = kw.find(x => x[0] === n); return k ? text(k[1], n) : null; }, end = opt('end') ?? '\n', s = a.map(v => show(v)).join(opt('sep') ?? ' ');
        if (midLine) out[out.length - 1] += s; else out.push(s);
        midLine = end !== '\n';
        if (midLine) out[out.length - 1] += end;
        return null;
      },
      len: a => { want(a, 1, 1, 'len'); return size(a[0]) ?? no('len() cannot measure', a[0]); },
      range: a => {
        want(a, 1, 3, 'range');
        const w = a.map(v => whole(v, 'range()')), [s, e, d] = w.length === 1 ? [0, w[0], 1] : [w[0], w[1], w[2] ?? 1], r = [];
        if (!d) fail('ValueError', 'range() cannot step by 0');
        for (let i = s; d > 0 ? i < e : i > e; i += d) { if (r.length > 5000) fail('StepLimit', 'this range is too long for this game'); r.push(i); }
        return new Range(w, r);
      },
      type: a => { want(a, 1, 1, 'type'); return a[0] instanceof Obj ? a[0].cls : builtins[typeName(a[0])] || new Fn({ name: typeName(a[0]), type: true }); },
      isinstance: a => { want(a, 2, 2, 'isinstance'); const [v, t] = a; if (t instanceof Cls) { for (let c = v instanceof Obj ? v.cls : null; c; c = c.base) if (c === t) return true; return false; } return typeName(v) === t.name || (t.name === 'int' && typeof v === 'boolean'); },
      abs: a => { want(a, 1, 1, 'abs'); return !isNum(a[0]) ? no('abs() cannot use', a[0]) : a[0] instanceof Float ? fl(Math.abs(a[0].v)) : Math.abs(+a[0]); },
      round: a => { want(a, 1, 2, 'round'); if (!isNum(a[0])) no('round() cannot use', a[0]); const n = a.length > 1 ? whole(a[1], 'round()') : 0, v = rounded(num(a[0]), n); return a.length > 1 && a[0] instanceof Float ? fl(v) : v; },
      sum: a => { want(a, 1, 1, 'sum'); return list(a[0]).reduce((x, y) => math('+', x, y), 0); },
      max: best('max', 1), min: best('min', -1),
      sorted: (a, f, o, kw) => { want(a, 1, 1, 'sorted'); return sorted(list(a[0]), kw); },
      reversed: a => { want(a, 1, 1, 'reversed'); return [...list(a[0])].reverse(); },
      enumerate: a => { want(a, 1, 2, 'enumerate'); return list(a[0]).map((v, i) => new Tuple([i + (a[1] ?? 0), v])); },
      zip: a => { const l = a.map(list); return l.length ? l[0].slice(0, Math.min(...l.map(x => x.length))).map((_, i) => new Tuple(l.map(x => x[i]))) : []; },
      input: () => fail('NameError', 'input() is real Python, but nobody can type while a program runs here. The values are already given to you'),
    };
    const builtins = Object.create(null);
    for (const [n, js] of Object.entries(TYPES)) builtins[n] = new Fn({ name: n, js, type: true });
    for (const [n, js] of Object.entries(FUNCS)) builtins[n] = new Fn({ name: n, js });
    for (const n of ERRORS) builtins[n] = new Fn({ name: n, type: true, error: true, js: a => new Exc(n, a.length ? show(a[0]) : '') });
    for (const n of Object.keys(host)) builtins[n] = new Fn({ name: n, js: host[n] });

    const METHODS = {
      str: {
        upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), capitalize: s => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase(),
        title: s => s.toLowerCase().replace(/[a-z]+/g, w => w[0].toUpperCase() + w.slice(1)), swapcase: s => [...s].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join(''),
        strip: s => s.trim(), lstrip: s => s.trimStart(), rstrip: s => s.trimEnd(),
        replace: (s, a) => { want(a, 2, 2, 'replace'); const r = s.split(text(a[0], 'replace()')).join(text(a[1], 'replace()')); return r.length > 5000 ? fail('StepLimit', 'this text is too long for this game') : r; },
        split: (s, a) => { want(a, 0, 1, 'split'); return a.length ? (text(a[0], 'split()') ? s.split(a[0]) : fail('ValueError', 'split() needs at least one character to cut at')) : s.trim().split(/\s+/).filter(Boolean); },
        join: (s, a) => { want(a, 1, 1, 'join'); return list(a[0]).map(v => text(v, 'join()')).join(s); },
        find: (s, a) => { want(a, 1, 1, 'find'); return s.indexOf(text(a[0], 'find()')); },
        index: (s, a) => { want(a, 1, 1, 'index'); const i = s.indexOf(text(a[0], 'index()')); return i < 0 ? fail('ValueError', 'that text was not found') : i; },
        count: (s, a) => { want(a, 1, 1, 'count'); return text(a[0], 'count()') ? s.split(a[0]).length - 1 : s.length + 1; },
        startswith: (s, a) => { want(a, 1, 1, 'startswith'); return s.startsWith(text(a[0], 'startswith()')); }, endswith: (s, a) => { want(a, 1, 1, 'endswith'); return s.endsWith(text(a[0], 'endswith()')); },
        isdigit: s => /^\d+$/.test(s), isalpha: s => /^[A-Za-z]+$/.test(s), isalnum: s => /^[A-Za-z\d]+$/.test(s), isupper: s => /[A-Z]/.test(s) && !/[a-z]/.test(s), islower: s => /[a-z]/.test(s) && !/[A-Z]/.test(s), isspace: s => /^\s+$/.test(s),
      },
      list: {
        append: (l, a) => { want(a, 1, 1, 'append'); if (l.length > 5000) fail('StepLimit', 'this list is too long for this game'); l.push(a[0]); return null; },
        extend: (l, a) => { want(a, 1, 1, 'extend'); l.push(...list(a[0]).slice(0, 5000)); return null; },
        insert: (l, a) => { want(a, 2, 2, 'insert'); l.splice(whole(a[0], 'insert()'), 0, a[1]); return null; },
        pop: (l, a) => { want(a, 0, 1, 'pop'); return l.length ? l.splice(a.length ? spot(l, a[0]) : l.length - 1, 1)[0] : fail('IndexError', 'the list is empty, so there is nothing to pop'); },
        remove: (l, a) => { want(a, 1, 1, 'remove'); const i = l.findIndex(v => same(v, a[0])); if (i < 0) fail('ValueError', `${str(a[0], true)} is not in the list`); l.splice(i, 1); return null; },
        sort: (l, a, kw) => { const s = sorted(l, kw); l.splice(0, l.length, ...s); return null; }, reverse: l => { l.reverse(); return null; },
        index: (l, a) => { want(a, 1, 1, 'index'); const i = l.findIndex(v => same(v, a[0])); return i < 0 ? fail('ValueError', `${str(a[0], true)} is not in the list`) : i; },
        count: (l, a) => { want(a, 1, 1, 'count'); return l.filter(v => same(v, a[0])).length; }, copy: l => [...l], clear: l => { l.length = 0; return null; },
      },
      dict: {
        get: (d, a) => { want(a, 1, 2, 'get'); const p = d.m.get(key(a[0])); return p ? p[1] : a[1] ?? null; },
        keys: d => new View('dict_keys', [...d.m.values()].map(p => p[0])), values: d => new View('dict_values', [...d.m.values()].map(p => p[1])), items: d => new View('dict_items', [...d.m.values()].map(p => new Tuple([...p]))),
        pop: (d, a) => { want(a, 1, 2, 'pop'); const k = key(a[0]), p = d.m.get(k); if (!p) return a.length > 1 ? a[1] : fail('KeyError', `there is no key ${str(a[0], true)}`); d.m.delete(k); return p[1]; },
        update: (d, a) => { want(a, 1, 1, 'update'); if (!(a[0] instanceof Dict)) no('update() needs a dictionary, not', a[0]); a[0].m.forEach(([k, v]) => put(d, k, v)); return null; }, clear: d => { d.m.clear(); return null; },
      },
      set: {
        add: (s, a) => { want(a, 1, 1, 'add'); if (!s.m.has(key(a[0]))) s.m.set(key(a[0]), a[0]); return null; }, discard: (s, a) => { want(a, 1, 1, 'discard'); s.m.delete(key(a[0])); return null; },
        remove: (s, a) => { want(a, 1, 1, 'remove'); if (!s.m.delete(key(a[0]))) fail('KeyError', `${str(a[0], true)} is not in the set`); return null; },
      },
      tuple: { count: (t, a) => METHODS.list.count(t.a, a), index: (t, a) => METHODS.list.index(t.a, a) },
    };

    function order(a, b) {
      if (isNum(a) && isNum(b)) return num(a) - num(b);
      if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
      const x = a instanceof Tuple && b instanceof Tuple ? [a.a, b.a] : Array.isArray(a) && Array.isArray(b) ? [a, b] : null;
      if (x) { for (let i = 0; i < Math.min(x[0].length, x[1].length); i++) if (!same(x[0][i], x[1][i])) return order(x[0][i], x[1][i]); return x[0].length - x[1].length; }
      return fail('TypeError', `cannot compare ${article(typeName(a))} with ${article(typeName(b))}`);
    }
    function math(o, a, b) {
      if (o === '+' && a instanceof Tuple && b instanceof Tuple) return new Tuple([...a.a, ...b.a]);
      if (o === '+' && ((typeof a === 'string' && typeof b === 'string') || (Array.isArray(a) && Array.isArray(b)))) {
        if (a.length + b.length > 5000) fail('StepLimit', 'this value is too long for this game');
        return typeof a === 'string' ? a + b : [...a, ...b];
      }
      const seq = v => typeof v === 'string' || Array.isArray(v);
      if (o === '*' && (seq(a) || seq(b)) && (typeof a === 'number' || typeof b === 'number')) {
        const [s, n] = seq(a) ? [a, b] : [b, a];
        if (s.length * n > 5000) fail('StepLimit', 'this value is too long for this game');
        return typeof s === 'string' ? s.repeat(Math.max(0, n)) : Array.from({ length: Math.max(0, n) }, () => s).flat(1);
      }
      if (a instanceof PySet && b instanceof PySet && '|&-'.includes(o)) return newSet(o === '|' ? [...a.m.values(), ...b.m.values()] : [...a.m].filter(([k]) => b.m.has(k) === (o === '&')).map(p => p[1]));
      if (!isNum(a) || !isNum(b) || '|&'.includes(o)) fail('TypeError', `cannot use ${o} between ${article(typeName(a))} and ${article(typeName(b))}`);
      const x = num(a), y = num(b), f = a instanceof Float || b instanceof Float;
      if ('/%'.includes(o[0]) && y === 0) fail('ZeroDivisionError', 'a number cannot be divided by zero');
      if (o === '/') return fl(x / y);
      const r = o === '+' ? x + y : o === '-' ? x - y : o === '*' ? x * y : o === '//' ? Math.floor(x / y) : o === '%' ? x - y * Math.floor(x / y) : x ** y;
      if (f || (o === '**' && y < 0)) return fl(r);
      return Number.isSafeInteger(r) ? r + 0 : fail('OverflowError', 'this number is too big for this game');
    }
    function spot(l, k) {
      const len = size(l), n = whole(k, 'a position'), i = n < 0 ? n + len : n;
      return i < 0 || i >= len ? fail('IndexError', len ? `there is no position ${n}. Counting starts at 0, so the last one here is ${len - 1}` : 'it is empty, so it has no positions') : i;
    }
    function getItem(l, k) {
      if (l instanceof Dict) { const p = l.m.get(key(k)); return p ? p[1] : fail('KeyError', `there is no key ${str(k, true)} in this dictionary`); }
      if (typeof l === 'string' || Array.isArray(l)) return l[spot(l, k)];
      if (l instanceof Tuple || l instanceof Range) return list(l)[spot(l, k)];
      return no('cannot use [ ] on', l);
    }
    function slice(v, ks, env) {
      if (typeof v !== 'string' && !Array.isArray(v) && !(v instanceof Tuple)) no('cannot cut a piece out of', v);
      const [s, e, d0] = ks.map(k => { const x = k ? ev(k, env) : null; return x === null ? null : whole(x, 'a slice'); }), d = d0 ?? 1, l = list(v), n = l.length, r = [];
      if (!d) fail('ValueError', 'a slice cannot step by 0');
      const fix = (x, def) => x === null ? def : Math.max(d > 0 ? 0 : -1, Math.min(d > 0 ? n : n - 1, x < 0 ? x + n : x));
      const from = fix(s, d > 0 ? 0 : n - 1), to = fix(e, d > 0 ? n : -1);
      for (let i = from; d > 0 ? i < to : i > to; i += d) r.push(l[i]);
      return typeof v === 'string' ? r.join('') : v instanceof Tuple ? new Tuple(r) : r;
    }
    function find(cls, n) { for (let c = cls; c; c = c.base) if (own(c.attrs, n)) return { fn: c.attrs[n], cls: c }; return null; }
    function getAttr(o, n) {
      if (o instanceof Obj && own(o.attrs, n)) return o.attrs[n];
      const cls = o instanceof Obj ? o.cls : o instanceof Cls ? o : null;
      if (cls) {
        const f = find(cls, n);
        if (f) return o instanceof Obj && f.fn instanceof Fn && f.fn.body ? new Bound(o, f.fn, f.cls) : f.fn;
        if (o instanceof Cls && n === '__name__') return o.name;
        return fail('AttributeError', `${o instanceof Obj ? article(cls.name) : cls.name} has no ${n}`);
      }
      if (n === '__name__' && o instanceof Fn) return o.name;
      const m = METHODS[typeName(o)];
      if (m && own(m, n)) return new Fn({ name: n, method: true, js: (a, f, x, kw) => m[n](o, a, kw) });
      return fail('AttributeError', `${article(typeName(o))} has no ${n}${m ? ' in this game' : ''}`);
    }
    function lookup(n, env) {
      for (const s of [env, globals, builtins]) if (own(s, n)) return s[n];
      const cap = { true: 'True', false: 'False', none: 'None' }[n.toLowerCase()];
      if (cap) return fail('NameError', `Python does not know the name ${n}. It knows ${cap}, with a capital ${cap[0]}. Capital letters matter.`);
      return fail('NameError', `Python does not know the name ${n}. Is it spelled right, or is it text that needs quotes?`);
    }
    function assign(to, v, env) {
      if (to.e === 'name') env[to.v] = v;
      else if (to.e === 'tuple') { const l = list(v); if (l.length !== to.items.length) fail('ValueError', `there are ${to.items.length} names on the left but ${l.length} ${l.length === 1 ? 'value' : 'values'} on the right`); to.items.forEach((t, i) => assign(t, l[i], env)); }
      else if (to.e === 'attr') { const o = ev(to.a, env); if (!(o instanceof Obj || o instanceof Cls)) fail('AttributeError', `cannot store ${to.n} on ${article(typeName(o))}`); o.attrs[to.n] = v; }
      else { const l = ev(to.a, env), k = ev(to.k, env); if (l instanceof Dict) { if (l.m.size > 3000) fail('StepLimit', 'this dictionary is too big for this game'); put(l, k, v); } else if (Array.isArray(l)) l[spot(l, k)] = v; else no(l instanceof Tuple || typeof l === 'string' ? 'you cannot change one part of' : 'cannot use [ ] on', l); }
    }
    function ev(x, env) {
      switch (x.e) {
        case 'lit': return x.v;
        case 'fstr': return x.parts.map(p => show(ev(p, env))).join('');
        case 'fmt': { const v = ev(x.a, env); return isNum(v) ? num(v).toFixed(x.n) : no(`.${x.n}f needs a number, not`, v); }
        case 'name': return lookup(x.v, env);
        case 'list': return x.items.map(i => ev(i, env));
        case 'tuple': return new Tuple(x.items.map(i => ev(i, env)));
        case 'set': return newSet(x.items.map(i => ev(i, env)));
        case 'dict': { const d = new Dict(); x.items.forEach(([k, v]) => put(d, ev(k, env), ev(v, env))); return d; }
        case 'comp': { const e2 = Object.assign(Object.create(null), env), r = []; for (const v of [...list(ev(x.it, env))]) { if (++steps > limit) fail('StepLimit', 'this program never stops'); assign(x.to, v, e2); if (!x.c || truth(ev(x.c, e2))) r.push(ev(x.x, e2)); } return r; }
        case 'bin': return math(x.o, ev(x.a, env), ev(x.b, env));
        case 'neg': { const v = ev(x.a, env); return !isNum(v) ? no('cannot put a minus in front of', v) : v instanceof Float ? new Float(-v.v) : 0 - v; }
        case 'not': return !truth(ev(x.a, env));
        case 'and': { const a = ev(x.a, env); return truth(a) ? ev(x.b, env) : a; }
        case 'or': { const a = ev(x.a, env); return truth(a) ? a : ev(x.b, env); }
        case 'tern': return truth(ev(x.c, env)) ? ev(x.a, env) : ev(x.b, env);
        case 'cmp': {
          let a = ev(x.first, env);
          for (const [o, e] of x.rest) {
            const b = ev(e, env);
            const has = () => typeof b === 'string' ? (typeof a === 'string' ? b.includes(a) : fail('TypeError', 'only text can be searched for inside text')) : b instanceof Dict || b instanceof PySet ? b.m.has(key(a)) : list(b).some(v => same(v, a));
            const ok = o === '==' ? same(a, b) : o === '!=' ? !same(a, b) : o === 'is' ? a === b : o === 'is not' ? a !== b : o === 'in' ? has() : o === 'not in' ? !has() : o === '<' ? order(a, b) < 0 : o === '>' ? order(a, b) > 0 : o === '<=' ? order(a, b) <= 0 : order(a, b) >= 0;
            if (!ok) return false;
            a = b;
          }
          return true;
        }
        case 'index': { const l = ev(x.a, env); return getItem(l, ev(x.k, env)); }
        case 'slice': return slice(ev(x.a, env), x.k, env);
        case 'attr': return getAttr(ev(x.a, env), x.n);
        case 'call': return call(x, env);
      }
    }
    function call(x, env) {
      if (x.f.e === 'attr' && x.f.a.e === 'call' && x.f.a.f.e === 'name' && x.f.a.f.v === 'super') {
        if (!env.__cls) fail('TypeError', 'super() only works inside a class');
        const f = env.__cls.base && find(env.__cls.base, x.f.n);
        if (!f) return x.f.n === '__init__' ? null : fail('AttributeError', `the parent class has no ${x.f.n}`);
        return callFn(f.fn, [env.__self, ...x.args.map(v => ev(v, env))], x.kw.map(([k, v]) => [k, ev(v, env)]), f.cls);
      }
      const f = ev(x.f, env), a = x.args.map(v => ev(v, env)), kw = x.kw.map(([k, v]) => [k, ev(v, env)]);
      if (f instanceof Bound) return callFn(f.fn, [f.self, ...a], kw, f.cls);
      if (f instanceof Cls) {
        const o = new Obj(f);
        o.text = () => show(o, true);
        const init = find(f, '__init__');
        if (init) callFn(init.fn, [o, ...a], kw, init.cls); else if (a.length) fail('TypeError', `${f.name}() takes no values, because it has no __init__`);
        return o;
      }
      if (!(f instanceof Fn)) return fail('TypeError', `${x.f.v || 'this'} is ${article(typeName(f))}, not something you can call with ( )`);
      if (f.js) { if (kw.length && !['print', 'sorted', 'sort'].includes(f.name)) fail('TypeError', `${f.name}() does not take a value called ${kw[0][0]}`); return f.js(a, fail, out, kw); }
      return callFn(f, a, kw, null);
    }
    function callFn(f, a, kw, cls) {
      const env = Object.create(null), n = f.args.length;
      if (a.length > n) fail('TypeError', `${f.name}() got ${a.length} ${a.length === 1 ? 'value' : 'values'}, but needs ${n}`);
      f.args.forEach((p, i) => { if (i < a.length) env[p.n] = a[i]; });
      for (const [k, v] of kw) { if (!f.args.some(p => p.n === k)) fail('TypeError', `${f.name}() has no input called ${k}`); if (own(env, k)) fail('TypeError', `${f.name}() got two values for ${k}`); env[k] = v; }
      for (const p of f.args) if (!own(env, p.n)) env[p.n] = p.has ? p.v : fail('TypeError', `${f.name}() needs a value for ${p.n}`);
      if (cls) { Object.defineProperty(env, '__cls', { value: cls }); Object.defineProperty(env, '__self', { value: a[0] }); }
      if (++depth > 40) fail('RecursionError', 'this function keeps calling itself');
      const back = line, r = exec(f.body, env);
      depth--; line = back;
      return r && 'ret' in r ? r.ret : null;
    }
    const seen = v => !(v instanceof Fn || v instanceof Cls || v instanceof Bound);
    const brief = v => { const q = quiet; quiet = true; try { return v instanceof Obj ? `${v.cls.name}(${Object.entries(v.attrs).filter(([, x]) => !(x instanceof Obj)).map(([k, x]) => `${k}=${str(x, true)}`).join(', ')})` : str(v, true); } catch { return '...'; } finally { quiet = q; } };
    function step(l, env) {
      line = l;
      if (++steps > limit) fail('StepLimit', 'this program never stops. Check what should end the loop');
      if (events.length < 400 && !quiet) events.push({ line: l, vars: Object.entries({ ...globals, ...env }).filter(([, v]) => seen(v)).map(([k, v]) => [k, brief(v)]), out: out.length, world: host.__see ? host.__see() : null, mem: host.__watch ? picture({ ...globals, ...env }) : null });
    }
    function exec(body, env) {
      for (const s of body) {
        step(s.line, env);
        if (s.s === 'expr') ev(s.e, env);
        else if (s.s === 'set') assign(s.to, ev(s.v, env), env);
        else if (s.s === 'if') {
          let then = s.other;
          for (const [c, b, l] of s.tests) { if (l !== s.line) step(l, env); if (truth(ev(c, env))) { then = b; break; } }
          if (then) { const r = exec(then, env); if (r) return r; }
        } else if (s.s === 'while') {
          while (truth(ev(s.c, env))) { const r = exec(s.body, env); if (r === BREAK) break; if (r && r !== CONTINUE) return r; step(s.line, env); }
        } else if (s.s === 'for') {
          for (const v of list(ev(s.e, env))) { assign(s.to, v, env); const r = exec(s.body, env); if (r === BREAK) break; if (r && r !== CONTINUE) return r; step(s.line, env); }
        } else if (s.s === 'def') env[s.name] = new Fn({ name: s.name, body: s.body, args: s.args.map(p => ({ n: p.n, has: !!p.d, v: p.d ? ev(p.d, env) : undefined })) });
        else if (s.s === 'class') {
          const base = s.base ? lookup(s.base, env) : null;
          if (base && !(base instanceof Cls)) fail('TypeError', `${s.base} is not a class you wrote, so it cannot be a parent here`);
          const c = new Cls(s.name, base);
          exec(s.body, c.attrs);
          env[s.name] = c;
        } else if (s.s === 'try') {
          let r = null;
          const d = depth;
          try { r = exec(s.body, env); } catch (e) {
            if (!(e instanceof PyError) || UNCATCHABLE.includes(e.type)) throw e;
            const c = s.catches.find(k => k.type === null || k.type === 'Exception' || k.type === e.type || k.type === PARENTS[e.type]);
            if (!c) { if (s.fin) exec(s.fin, env); throw e; }
            depth = d;
            step(c.line, env);
            if (c.as) env[c.as] = new Exc(e.type, e.message);
            r = exec(c.body, env);
            if (c.as) delete env[c.as];
          }
          if (s.fin) { const q = exec(s.fin, env); if (q) return q; }
          if (r) return r;
        } else if (s.s === 'raise') { let e = ev(s.e, env); if (e instanceof Fn && e.error) e = new Exc(e.name, ''); if (!(e instanceof Exc)) no('raise needs an error, not', e); fail(e.type, e.msg || 'raised by the program'); }
        else if (s.s === 'return') return { ret: ev(s.e, env) };
        else if (s.s === 'break') return BREAK;
        else if (s.s === 'continue') return CONTINUE;
      }
      return null;
    }
    // With host.__watch, every step also keeps a drawing of the variables for the memory view.
    const picture = vars => { const q = quiet; quiet = true; try { return Object.entries(vars).map(([k, v]) => [k, look(v)]).filter(([, d]) => !d.hidden); } finally { quiet = q; } };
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

  // A plain description of a value, so the screen can draw it as tiles, shelves, lockers or cards.
  function look(v, deep = 0) {
    const kids = a => a.slice(0, 40).map(x => look(x, deep + 1));
    const base = { type: typeName(v), text: deep > 3 ? '...' : v instanceof Obj ? v.cls.name : str(v, true) };
    if (deep > 3) return base;
    if (typeof v === 'string') return { ...base, chars: [...v].slice(0, 60) };
    if (Array.isArray(v) || v instanceof Tuple) return { ...base, items: kids(Array.isArray(v) ? v : v.a) };
    if (v instanceof PySet) return { ...base, items: kids([...v.m.values()]) };
    if (v instanceof Dict) return { ...base, pairs: [...v.m.values()].slice(0, 40).map(([k, x]) => [str(k, true), look(x, deep + 1)]) };
    if (v instanceof Obj) return { ...base, object: true, pairs: Object.entries(v.attrs).map(([k, x]) => [k, look(x, deep + 1)]) };
    if (v instanceof Cls || v instanceof Fn || v instanceof Bound) return { ...base, hidden: !(v instanceof Cls), blueprint: v instanceof Cls ? Object.keys(v.attrs) : null, text: v.name };
    return base;
  }
  const api = { run, str, look, Float };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Py = api;
})(typeof window !== 'undefined' ? window : globalThis);
