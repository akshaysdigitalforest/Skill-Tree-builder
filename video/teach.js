/* The teaching films. One shot, one classroom, and a list of things to do, written in lessons.js. A thing to do is
   [seconds, what, ...]. What can be:
     cam   where            wide, desk, board, pyro or byte (a cut)
     byte  { mood, hands, text }     pyro  { joy, sad, brow, look, turn }     (stays until the next one)
     box   name, x          a cardboard box with that name appears on the desk
     put   value, name      the value drops into the box; what was in it flies out
     tag   type, name       a type sign over the box
     code  text, kind       a line on the board; kind: out (what is printed), err, ok
     clear                  wipes the board        off  name   takes a box or a shown thing away
     show  value, x, key    a value stands on the desk       glue  a, b, value   two shown things become one
     feed  a, value         a shown thing goes through the machine and comes out as the value
     machine name, x        the machine that changes types         burst x, y, color
   A value is written as in Python: 10, 2.5, "Nyx", True. A few real things work too: apple, coin, juice, switch-on, switch-off, robot. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, seg, ease, out, back, bounce, wob, mat, glow, mesh } from './actors.js';
import { label, block } from './stage.js';

const TINT = { int: '#7db4ff', float: '#6fe0c6', str: '#ffa9b8', bool: '#cfa6ff', code: '#ffe48a' };
export const typeOf = v => /^["']/.test(v) ? 'str' : /^(True|False)$/.test(v) ? 'bool' : /^-?\d+$/.test(v) ? 'int' : /^-?\d*\.\d+$/.test(v) ? 'float' : 'code';
const TOP = 1.06;

function thing(v) {
  const g = new T.Group();
  if (v === 'apple') { const red = mat('#f0433f'); g.add(mesh(new T.SphereGeometry(0.34, 24, 18).scale(1.05, 0.95, 1.05), red, 0, 0.34, 0), mesh(new T.CylinderGeometry(0.025, 0.03, 0.2, 6), mat('#7a4a22'), 0.02, 0.72, 0)); const l = mesh(new T.SphereGeometry(0.14, 12, 8).scale(1.4, 0.35, 0.7), mat('#58c25c'), 0.17, 0.76, 0); l.rotation.z = 0.35; g.add(l); }
  else if (v === 'coin') { const c = mesh(new T.CylinderGeometry(0.32, 0.32, 0.1, 26).rotateX(Math.PI / 2), mat('#ffc933'), 0, 0.33, 0); c.add(mesh(new T.CylinderGeometry(0.22, 0.22, 0.03, 22).rotateX(Math.PI / 2), mat('#ffe07a'), 0, 0, 0.05)); g.add(c); }
  else if (v === 'juice') { g.add(mesh(new RoundedBoxGeometry(0.44, 0.62, 0.32, 3, 0.03), mat('#ff9a3d'), 0, 0.31, 0), mesh(new T.CylinderGeometry(0.02, 0.02, 0.36, 6), mat('#ffffff'), 0.1, 0.76, 0)); }
  else if (/^switch/.test(v)) { const on = v === 'switch-on', c = on ? '#5fe08a' : '#ff7a62'; g.add(mesh(new RoundedBoxGeometry(1.0, 1.36, 0.2, 4, 0.08), mat('#fff6e4'), 0, 0.68, 0), mesh(new RoundedBoxGeometry(0.46, 0.76, 0.1, 3, 0.05), mat('#cfd6ec'), 0, 0.68, 0.1)); const k = mesh(new RoundedBoxGeometry(0.38, 0.38, 0.24, 3, 0.06), mat(c, { emissive: c, emissiveIntensity: 0.35 }), 0, on ? 0.84 : 0.52, 0.17); g.add(k); }
  else { const b = block(v, { color: TINT[typeOf(v)], w: Math.max(0.82, 0.3 + v.length * 0.2), h: 0.78, d: 0.62, size: 130 }); b.position.y = 0.39; g.add(b); }
  return g;
}
function carton(name) {
  const g = new T.Group(), a = mat('#d99a55'), b = mat('#b97b3b'), W = 1.24, H = 0.86, D = 1.0, bx = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
  g.add(bx(W, 0.06, D, b, 0, 0.03, 0), bx(W, H, 0.06, a, 0, H / 2, D / 2), bx(W, H, 0.06, b, 0, H / 2, -D / 2), bx(0.06, H, D, b, -W / 2, H / 2, 0), bx(0.06, H, D, b, W / 2, H / 2, 0));
  [[-1, 0], [1, 0], [0, 1]].forEach(([x, z]) => { const f = new T.Group(), m = z ? bx(W, 0.05, 0.36, a, 0, 0, 0.18) : bx(0.4, 0.05, D, a, x * 0.2, 0, 0); f.add(m); f.position.set(x * W / 2, H, z * D / 2); f.rotation.set(z * 0.95, 0, x * -0.6); g.add(f); });
  const l = label(name, { font: 'Mono', weight: 'bold', size: 90, color: '#2a1730', bg: '#fff6dc', h: name.length > 8 ? 0.29 : 0.38, pad: 30 }); l.position.set(0, 0.36, D / 2 + 0.05); g.add(l);
  return g;
}
function converter(name) {
  const g = new T.Group(), teal = mat('#5d6fd0'), d = mat('#33407f'); g.add(mesh(new RoundedBoxGeometry(1.5, 1.25, 1.1, 5, 0.18), teal, 0, 0.64, 0), mesh(new T.CylinderGeometry(0.62, 0.3, 0.4, 22), d, 0, 1.42, 0), mesh(new RoundedBoxGeometry(0.3, 0.8, 0.8, 3, 0.08), d, 0.76, 0.42, 0));
  const l = label(name, { font: 'Mono', weight: 'bold', size: 110, color: '#ffe48a', bg: '#0b1230', h: 0.5, pad: 30 }); l.position.set(-0.05, 0.74, 0.585); g.add(l); const lamp = mesh(new T.SphereGeometry(0.09, 12, 10), glow('#5fe08a', 1.5), 0.55, 1.3, 0.3); g.add(lamp); return g;
}
/* The board behind the desk, painted again for every frame. */
function makeBoard() {
  const cv = document.createElement('canvas'), W = 1280, H = 560; cv.width = W; cv.height = H; const c = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const g = new T.Group(); g.add(mesh(new RoundedBoxGeometry(6.0, 2.72, 0.16, 3, 0.07), mat('#a86d35'), 0, 0, 0), mesh(new T.PlaneGeometry(5.72, 2.5), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, 0.09)); g.position.set(0, 3.8, -2.9);
  const COL = [[/^("[^"]*"?|'[^']*'?)/, '#ffb3c0'], [/^(True|False)\b/, '#d9b8ff'], [/^(print|type|int|float|str)\b(?=\()/, '#8fe6ff'], [/^\d+\.?\d*/, '#9ad0ff'], [/^[A-Za-z_]\w*/, '#ffffff'], [/^\s+/, '#fff'], [/^./, '#ffe48a']];
  g.userData.paint = (title, lines, t) => {
    c.fillStyle = '#16234f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#22336b'; c.lineWidth = 2; for (let x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 40; y < H; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.textBaseline = 'middle'; c.textAlign = 'left'; if (!lines.length) { const s = Math.min(112, 1900 / title.length); c.font = `${s}px Dela`; c.textAlign = 'center'; c.fillStyle = '#ffe48a'; c.fillText(title, W / 2, H / 2); tex.needsUpdate = true; return; }
    const big = Math.min([150, 140, 128, 112, 94][lines.length - 1] || 76, 1880 / Math.max(...lines.map(l => l[1].length + (l[2] ? 1.6 : 0)))), step = big * (lines.length > 3 ? 1.22 : 1.35), y0 = H / 2 - (lines.length - 1) * step / 2;
    lines.forEach(([at, text, kind], i) => {
      const y = y0 + i * step, n = Math.floor((t - at) / 0.045), s0 = kind === 'out' || kind === 'err' ? text : text.slice(0, Math.max(0, n)); let x = 74; if (t < at) return;
      if (kind === 'err') { c.fillStyle = '#5a1426'; c.fillRect(40, y - step * 0.46, W - 80, step * 0.92); }
      c.font = `bold ${big}px Mono`; c.shadowBlur = 16;
      if (kind === 'out' || kind === 'err') { const col = kind === 'err' ? '#ff9d8f' : '#8dffc4'; c.fillStyle = c.shadowColor = col; if (kind === 'out') { c.beginPath(); c.moveTo(74, y - 30); c.lineTo(112, y); c.lineTo(74, y + 30); c.closePath(); c.fill(); x = 138; } c.fillText(s0, x, y); }
      else { let s = s0; while (s) { const [re, col] = COL.find(([q]) => q.test(s)), m = s.match(re)[0]; c.fillStyle = c.shadowColor = col; c.fillText(m, x, y); x += c.measureText(m).width; s = s.slice(m.length); } if (n < text.length && t * 3 % 1 < 0.6) { c.fillStyle = '#ffe48a'; c.fillRect(x + 4, y - big * 0.42, big * 0.5, big * 0.84); }
        if (kind === 'ok' || kind === 'no') { if (n > text.length) { const col = kind === 'ok' ? '#6ff0a0' : '#ff7a62', X = W - 120; c.strokeStyle = c.shadowColor = col; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); if (kind === 'ok') { c.moveTo(X - 34, y + 2); c.lineTo(X - 8, y + 28); c.lineTo(X + 36, y - 28); } else { c.moveTo(X - 26, y - 26); c.lineTo(X + 26, y + 26); c.moveTo(X + 26, y - 26); c.lineTo(X - 26, y + 26); } c.stroke(); } } }
      c.shadowBlur = 0;
    }); tex.needsUpdate = true;
  };
  return g;
}

export function teach(x) {
  const { t, d, L, m, set: { st, Y, P, add, makeRoom } } = x, D = x.todo, id = k => `${x.key}:${k}`;
  const room = add('room', makeRoom), brd = add('board', makeBoard); room.visible = brd.visible = true;
  st.S.background.set('#ffdfae'); st.S.fog.near = 40; st.S.fog.far = 90; st.dust.visible = false; st.bloom.strength = 0.16; st.hemi.intensity = 2.0; st.hemi.color.set('#ffffff'); st.hemi.groundColor.set('#b8a797'); st.key.intensity = 2.0; st.key.color.set('#fff3e2'); st.key.position.set(-5, 9, 8); st.rim.intensity = 0.7;
  // Go through the list up to now, and remember how things stand.
  let cam = [0, 'wide'], by = {}, py = {}, title = x.title, lines = [], burst = null; const boxes = {}, shown = {}, gone = [], flying = [];
  for (const [at, what, a, b, c] of D) {
    if (at > t) break; const k = t - at;
    if (what === 'cam') cam = [at, a]; else if (what === 'byte') by = { at, ...a }; else if (what === 'pyro') py = { at, ...a };
    else if (what === 'box') boxes[a] = { x: b, at, v: null }; else if (what === 'off') { if (boxes[a]) { gone.push(['box', a, boxes[a], at]); delete boxes[a]; } if (shown[a]) { gone.push(['show', a, shown[a], at]); delete shown[a]; } }
    else if (what === 'put') { const o = boxes[b]; if (o.v) flying.push([o.v, b, o.x, at]); o.v = a; o.vat = at; } else if (what === 'tag') { boxes[b].tag = a; boxes[b].tat = at; }
    else if (what === 'code') lines.push([at, a, b]); else if (what === 'clear') lines = [];
    else if (what === 'show') shown[c || a] = { v: a, x: b, at }; else if (what === 'machine') shown.machine = { v: a, x: b, at, m: 1 };
    else if (what === 'glue') { const p = shown[a], q = shown[b], n = ease(seg(k, 0, 0.45)), mid = (p.x + q.x) / 2; if (n < 1) { p.dx = (mid - 0.42 - p.x) * n; q.dx = (mid + 0.42 - q.x) * n; } else { delete shown[a]; delete shown[b]; shown.sum = { v: c, x: mid, at: at + 0.45 }; } }
    else if (what === 'feed') { const p = shown[a], M = shown.machine, n = seg(k, 0, 0.7); if (n < 1) { p.dx = (M.x - p.x) * ease(n); p.dy = Math.sin(Math.min(1, n * 1.15) * Math.PI * 0.62) * 2.1; p.sc = 1 - ease(seg(n, 0.72, 1)) * 0.75; } else { delete shown[a]; M.shake = 1 - seg(k, 0.7, 1.5); if (k > 1.4) shown.made = { v: b, x: M.x + 1.62, at: at + 1.4, slide: 1 }; } }
    else if (what === 'burst') burst = [at, a, b, c];
  }
  brd.userData.paint(title, lines, t);
  const place = (o, X, y, s) => { o.visible = s > 0.002; o.position.set(X, y, 1.1); o.scale.setScalar(Math.max(0.001, s)); return o; };
  for (const [n, o] of [...Object.entries(boxes), ...gone.filter(q => q[0] === 'box' && t - q[3] < 0.3).map(q => [q[1], { ...q[2], end: q[3] }])]) {
    const s = o.end ? 1 - seg(t, o.end, o.end + 0.3) : back(seg(t, o.at, o.at + 0.4)), hit = o.v ? t - o.vat - 0.5 : -1, sq = hit > 0 ? Math.exp(-hit * 9) * Math.cos(hit * 26) * 0.12 : 0, g = add(id('box ' + n), () => carton(n)); place(g, o.x, TOP, s); g.scale.y *= 1 - sq;
    if (o.v) { const f = seg(t, o.vat, o.vat + 0.5), v = add(id('in ' + n + o.v), () => thing(o.v)); place(v, o.x, TOP + lerp(4.6, o.v === 'apple' ? 0.6 : 0.74, f * f) - sq * 0.4, s); v.rotation.set(0, 0, (1 - f) * 0.5); }
    if (o.tag) { const k = seg(t, o.tat, o.tat + 0.35), g2 = add(id('tag ' + n + o.tag), () => label(o.tag, { size: 130, color: TINT[o.tag] || '#ffd24a', stroke: '#16234f', h: 0.62, glowK: 0.95 })); place(g2, o.x, TOP + 1.86 + Math.sin(t * 2.4 + o.x) * 0.04, back(k) * s); g2.position.z = 1.5; }
  }
  for (const [v, n, X, at] of flying) { const k = (t - at) / 0.9; if (k < 1) { const g = add(id('fly ' + n + v), () => thing(v)); place(g, X + k * 2.6, TOP + 0.74 + 3.4 * k - 2.4 * k * k, 1 - k * 0.35); g.rotation.z = -k * 5; } }
  for (const [n, o] of [...Object.entries(shown), ...gone.filter(q => q[0] === 'show' && t - q[3] < 0.3).map(q => [q[1], { ...q[2], end: q[3] }])]) { const g = add(id('show ' + n + o.v), () => o.m ? converter(o.v) : thing(o.v)), s = o.end ? 1 - seg(t, o.end, o.end + 0.3) : back(seg(t, o.at, o.at + 0.35)); place(g, o.x + (o.dx || 0) - (o.slide ? (1 - out(seg(t, o.at, o.at + 0.4))) * 0.8 : 0), TOP + (o.dy || 0), s * (o.sc || 1)); g.rotation.z = o.shake > 0 ? Math.sin(t * 60) * 0.03 * o.shake : 0; }
  if (burst) st.burst([burst[1], burst[2], 1.7], t - burst[0], burst[3] || '#ffd24a', 2);

  // The teacher and the student. Whoever is quiet looks at whoever speaks.
  const pt = m('pyro'), bt = m('byte'), who = L.findLast(l => t >= l.a - 0.1)?.who, joy = py.joy ? 1 : 0;
  P.visible = Y.visible = true; P.position.set(-3.45, 0, 0.35); P.rotation.y = 0.3; P.scale.setScalar(1.06);
  P.userData.pose({ t, mouth: pt, brow: py.brow ?? 0.2 + 0.5 * pt, look: py.look || (who === 'byte' ? [0.9, -0.1] : [0.15, 0]), turn: py.turn ?? (who === 'byte' ? 0.35 : 0), sway: wob(t) * 0.22, fwd: 0.12 * pt, squint: joy, sad: py.sad || 0, nod: 0.04 * Math.sin(t * 3) * pt });
  const hopK = by.hop ? Math.abs(Math.sin((t - by.at) * 6)) * 0.32 * Math.exp(-(t - by.at) * 0.9) : 0;
  Y.position.set(3.35, 0.56, 0.5); Y.rotation.y = -0.32; Y.scale.setScalar(1.04); Y.userData.pose({ t, mouth: bt, mood: by.mood || 'blank', hands: by.hands ? ['rest', by.hands, ease(seg(t, by.at, by.at + 0.25))] : 'rest', text: by.text, hop: hopK, tilt: by.tilt || Math.sin(t * 1.3) * 0.03, look: who === 'pyro' ? [-0.7, 0.05] : [0, 0], yaw: who === 'pyro' ? -0.12 : 0 });
  const k = t - cam[0], drift = 1 - Math.exp(-k * 0.35), C = { wide: [[lerp(-0.5, 0.4, drift), 3.0, 10.3 - drift * 0.7], [0, 2.42, 0], 35], desk: [[lerp(0.6, -0.4, drift), 3.0, 6.9 - drift * 0.6], [0, 2.2, 0.9], 36], board: [[lerp(0.4, 0, drift), 3.3, 5.0 - drift * 0.4], [0, 3.6, -2.9], 37], pyro: [[-2.35, 2.9, 5.6 - drift * 0.5], [-3.1, 2.62, 0.4], 33], byte: [[2.5, 2.1, 5.3 - drift * 0.5], [3.15, 1.62, 0.5], 33] }[cam[1]];
  st.look(C[0], C[1], { fov: C[2], t });
  return { fade: Math.max(1 - seg(t, 0, 0.25), seg(t, d - 0.35, d)) };
}
