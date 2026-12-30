/* The 3D cast: the hunter, Byte and Pyro. Every pose is set from plain numbers, so a frame can be drawn on its own. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));                      // 0 before a, 1 after b
export const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const out = k => 1 - Math.pow(1 - k, 3);
export const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);  // overshoots, then settles
export const bounce = k => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + 0.75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + 0.9375 : n * (k -= 2.625 / d) * k + 0.984375; };
export const wob = (t, s = 0) => Math.sin(t * 1.7 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.1) * 0.4;

// Soft, rounded, a little shiny: like a film made of clay and plastic.
export const mat = (color, { flatShading, ...o } = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.6, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.5, ...o, ...(o.metalness > 0.3 ? { metalness: 0.2 } : {}) });
export const glow = (color, k = 2.2, o = {}) => { const m = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), ...o }); return m; };
export const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const group = (...kids) => { const g = new T.Group(); g.add(...kids); return g; };

/* ---------- The hunter ---------- */
export function hunter(scarf = '#ff5c46') {
  const dark = mat('#1d2645'), coat = mat('#34478a'), hair = mat('#141a30'), skin = mat('#d9a27c'), red = mat(scarf, { side: T.DoubleSide, roughness: 0.8, emissive: scarf, emissiveIntensity: 0.12 });
  const leg = x => { const g = group(mesh(new T.CylinderGeometry(0.1, 0.075, 0.62, 6).translate(0, -0.31, 0), dark), mesh(new T.BoxGeometry(0.15, 0.1, 0.27).translate(0, -0.64, 0.05), hair)); g.position.set(x, 0.7, 0); return g; };
  const L = leg(-0.12), R = leg(0.12);
  const body = mesh(new T.CylinderGeometry(0.2, 0.38, 0.92, 20, 3).translate(0, 1.0, 0), coat);
  const chest = mesh(new T.CylinderGeometry(0.17, 0.25, 0.5, 8).translate(0, 1.2, 0), coat);
  const arm = s => { const g = group(mesh(new T.CylinderGeometry(0.085, 0.07, 0.56, 6).translate(0, -0.28, 0), coat), mesh(new T.IcosahedronGeometry(0.075, 0).translate(0, -0.6, 0), skin)); g.position.set(s * 0.25, 1.4, 0); return g; };
  const A = arm(-1), B = arm(1);
  const head = new T.Group(); head.position.set(0, 1.66, 0);
  head.add(mesh(new T.IcosahedronGeometry(0.19, 4), skin));
  head.add(mesh(new T.IcosahedronGeometry(0.225, 3).scale(1, 0.95, 1).translate(0, 0.05, -0.045), hair));
  [[0, 0.3, 0, 0, 0.3], [-0.13, 0.24, 0.02, 0.6, 0.27], [0.14, 0.25, 0.02, -0.55, 0.27], [-0.17, 0.1, -0.1, 1.2, 0.24], [0.17, 0.1, -0.1, -1.2, 0.24], [0.02, 0.25, 0.12, 0, 0.2], [0, 0.1, -0.2, 0, 0.24]].forEach(([x, y, z, r, h], i) => { const c = mesh(new T.ConeGeometry(0.095, h, 5), hair, x, y, z); c.rotation.z = r; c.rotation.x = i === 6 ? -1.5 : z * 4; head.add(c); });
  [-0.075, 0.075].forEach(x => { const e = mesh(new T.BoxGeometry(0.035, 0.06, 0.02), hair, x, 0.0, 0.18); head.add(e); });
  const ring = mesh(new T.TorusGeometry(0.2, 0.085, 6, 11).rotateX(Math.PI / 2).scale(1, 0.9, 1), red, 0, 1.47, 0);
  const SEG = 14, cloth = new T.PlaneGeometry(1, 1, SEG, 1), tail = mesh(cloth, red), tail2 = mesh(cloth.clone(), red);
  const g = group(L, R, body, chest, A, B, head, ring, tail, tail2);
  g.userData.pose = ({ t = 0, walk = 0, look = 0, nod = 0, wind = 1, side = 1 }) => {
    const s = Math.sin(walk * Math.PI * 2);
    L.rotation.x = s * 0.55; R.rotation.x = -s * 0.55; A.rotation.x = -s * 0.4; B.rotation.x = s * 0.4;
    A.rotation.z = -0.12; B.rotation.z = 0.12;
    g.position.y = (g.userData.y || 0) + Math.abs(Math.cos(walk * Math.PI * 2)) * 0.035 * (walk % 1 ? 1 : 0) + Math.sin(t * 2) * 0.006;
    head.rotation.set(nod, look, 0);
    [[tail, 0, 1.45], [tail2, 1.3, 1.02]].forEach(([m, ph, len]) => {
      const p = m.geometry.attributes.position;
      for (let i = 0; i <= SEG; i++) for (let j = 0; j < 2; j++) {
        const k = i / SEG, a = 0.12 * k * wind, w = 0.105 * (1 - k * 0.25);
        const cx = side * (0.12 + k * len * 0.94), cy = 1.47 - k * 0.28 + Math.sin(t * 5.2 - k * 6.5 + ph) * a * 1.5 + 0.1 * Math.sin(k * 3), cz = -0.17 - k * 0.42 + Math.cos(t * 4.1 - k * 5 + ph) * a;
        p.setXYZ(j * (SEG + 1) + i, cx, cy + (j ? -w : w), cz + (j ? 0.03 : -0.03));
      }
      p.needsUpdate = true; m.geometry.computeVertexNormals();
    });
  };
  return g;
}

/* ---------- Painted faces: drawn like a cartoon on a canvas, then worn by the 3D head ---------- */
function eye(c, x, y, w, h, { iris, look = [0, 0], shut = 0, happy = false, wide = 1, side = 1, line = '#10142b', calm = line }) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = line;
  if (happy || shut > 0.85) { c.lineWidth = w * 0.17; c.beginPath(); c.strokeStyle = calm; if (happy) c.arc(0, h * 0.28, w * 0.72, Math.PI * 1.12, Math.PI * 1.88); else { c.moveTo(-w * 0.7, h * 0.1); c.quadraticCurveTo(0, h * 0.34, w * 0.7, h * 0.1); } c.stroke(); c.restore(); return; }
  const H = h * wide * (1 - shut * 0.85);
  c.beginPath(); c.ellipse(0, 0, w, H, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip();
  const px = look[0] * w * 0.36, py = -look[1] * h * 0.3 + h * 0.06, r = w * 0.74, g = c.createLinearGradient(0, py - h * 0.8, 0, py + h * 0.8); g.addColorStop(0, iris[0]); g.addColorStop(1, iris[1]);
  c.fillStyle = g; c.beginPath(); c.ellipse(px, py, r, h * 0.76, 0, 0, 7); c.fill(); c.fillStyle = line; c.beginPath(); c.ellipse(px, py, r * 0.6, h * 0.5, 0, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px - r * 0.34, py - h * 0.34, r * 0.32, h * 0.22, -0.3, 0, 7); c.fill(); c.beginPath(); c.arc(px + r * 0.36, py + h * 0.36, r * 0.15, 0, 7); c.fill(); c.restore();
  c.lineWidth = w * 0.15; c.beginPath(); c.ellipse(0, 0, w, H, 0, Math.PI * 1.04, Math.PI * 1.96); c.stroke(); c.lineWidth = w * 0.05; c.beginPath(); c.ellipse(0, 0, w, H, 0, 0, 7); c.stroke();
  c.lineWidth = w * 0.13; c.beginPath(); c.moveTo(side * w * 0.9, -H * 0.42); c.lineTo(side * w * 1.24, -H * 0.66); c.stroke(); c.restore();
}
function lips(c, x, y, w, open, { smile = 1, line = '#10142b', tongue = '#ff7d8f' }) {
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = w * 0.13;
  if (open > 0.08) { const o = w * (0.25 + open * 0.95); c.beginPath(); c.moveTo(-w, -w * 0.12 * smile); c.quadraticCurveTo(0, w * 0.18 * smile, w, -w * 0.12 * smile); c.bezierCurveTo(w * 0.85, o, -w * 0.85, o, -w, -w * 0.12 * smile); c.closePath(); c.fillStyle = '#7b1730'; c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = tongue; c.beginPath(); c.ellipse(0, o * 0.86, w * 0.6, o * 0.4, 0, 0, 7); c.fill(); c.restore(); }
  else { c.beginPath(); c.moveTo(-w, -w * 0.18 * smile); c.quadraticCurveTo(0, w * 0.75 * smile, w, -w * 0.18 * smile); c.stroke(); }
  c.restore();
}
const blush = (c, x, y, r, a = 0.5) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,110,130,${a})`); g.addColorStop(0.55, `rgba(255,110,130,${a * 0.75})`); g.addColorStop(1, 'rgba(255,110,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const board = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return [cv.getContext('2d'), tex]; };

/* ---------- Byte: a small, curious robot with a screen for a face ---------- */
export function byte(tint = '#35c4c0') {
  const shell = mat('#f1e4cb'), trim = mat(tint), dark = mat('#26315e'), warm = mat('#ff9a3d'), W = 512, HH = 384, [c, tex] = board(W, HH);
  const cube = mesh(new RoundedBoxGeometry(1.44, 1.36, 1.3, 6, 0.36), shell); cube.position.y = 0.98;
  const belt = mesh(new RoundedBoxGeometry(1.47, 0.36, 1.33, 5, 0.17), trim, 0, -0.42, 0), cap = mesh(new T.SphereGeometry(0.34, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), trim, 0, 0.66, 0);
  const visor = mesh(new RoundedBoxGeometry(1.2, 0.86, 0.12, 5, 0.06), dark, 0, 0.14, 0.62), face = mesh(new T.PlaneGeometry(1.08, 0.76), new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }), 0, 0.14, 0.687); face.castShadow = false;
  const ant = new T.Group(); ant.position.set(0, 0.8, 0); const bulbM = glow('#ffd24a'), bulb = mesh(new T.SphereGeometry(0.1, 14, 10), bulbM, 0.1, 0.4, 0); ant.add(mesh(new T.CylinderGeometry(0.028, 0.034, 0.24, 8), dark, 0, 0.12, 0)); { const m = mesh(new T.CylinderGeometry(0.026, 0.028, 0.2, 8), dark, 0.05, 0.3, 0); m.rotation.z = -0.5; ant.add(m, bulb); }
  const ears = [-1, 1].map(s => { const e = mesh(new T.CylinderGeometry(0.25, 0.25, 0.16, 20).rotateZ(Math.PI / 2), warm, s * 0.76, 0.12, 0); e.add(mesh(new T.CylinderGeometry(0.14, 0.14, 0.05, 16).rotateZ(Math.PI / 2), shell, s * 0.09, 0, 0)); return e; });
  // A sticking plaster: this robot has been through a few things.
  const patch = mesh(new RoundedBoxGeometry(0.3, 0.12, 0.03, 2, 0.015), mat('#ffc79a'), 0.42, -0.4, 0.67); patch.rotation.z = 0.5;
  cube.add(belt, cap, visor, face, ant, ...ears, patch);
  const legs = [-0.34, 0.34].map(x => { const l = mesh(new RoundedBoxGeometry(0.42, 0.26, 0.56, 4, 0.12), trim, x, 0.13, 0.06); l.add(mesh(new T.CylinderGeometry(0.1, 0.1, 0.3, 10), dark, 0, 0.2, -0.04)); return l; });
  const hands = [-1, 1].map(s => { const h = mesh(new T.SphereGeometry(0.19, 18, 14), warm); h.add(mesh(new T.SphereGeometry(0.075, 10, 8).scale(1, 1.3, 1), warm, -s * 0.13, 0.12, 0.05)); return h; });
  const g = group(cube, ...legs, ...hands);
  // mood: angry, blank, happy, wow, scared. mouth: 0 to 1. text: words on the face instead of eyes.
  g.userData.pose = ({ t = 0, mood = 'blank', mouth = 0, tilt = 0, yaw = 0, nod = 0, squash = 0, walk = 0, hands: h = 'rest', text, blink = true, hop = 0, look = [0, 0] }) => {
    const col = { angry: '#ff8a5c', scared: '#ffb45c', blank: '#8ff0ff', happy: '#8dffc4', wow: '#ffe07a' }[mood], bad = mood === 'angry' || mood === 'scared';
    c.clearRect(0, 0, W, HH); { const q = c.createLinearGradient(0, 0, 0, HH); q.addColorStop(0, '#1b2a63'); q.addColorStop(1, '#0d1538'); c.fillStyle = q; c.beginPath(); c.roundRect(0, 0, W, HH, 60); c.fill(); }
    const shut = blink && (t * 0.37 + 0.2) % 1 > 0.955 ? 1 : 0;
    if (text) { c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 22; c.font = `${text.length > 4 ? 112 : 230}px Dela`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, 200); c.shadowBlur = 0; }
    else {
      const shake = mood === 'scared' ? Math.sin(t * 46) * 3 : 0;
      for (const s of [-1, 1]) {
        blush(c, W / 2 + s * 178, 246, 46, mood === 'happy' || mood === 'wow' ? 0.75 : 0.42);
        eye(c, W / 2 + s * 104 + shake, 150, 52, 72, { iris: [col, bad ? '#ff5c46' : '#2f8fff'], look, shut, happy: mood === 'happy', wide: mood === 'wow' ? 1.16 : mood === 'angry' ? 0.78 : 1, side: s, line: '#050a20', calm: col });
        if (bad) { c.strokeStyle = col; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); const u = mood === 'angry' ? 1 : -1; c.moveTo(W / 2 + s * 52, 70 + u * 22 - (u < 0 ? 12 : 0)); c.lineTo(W / 2 + s * 152, 70 - u * 12); c.stroke(); }
      }
      c.save(); lips(c, W / 2, 280, bad ? 40 : 38, mouth, { smile: bad ? -0.8 : 1, line: col, tongue: '#ff9aa8' }); c.restore();
      if (mood === 'scared') { c.fillStyle = '#8fdcff'; c.beginPath(); c.moveTo(448, 60); c.quadraticCurveTo(478, 104, 448, 112); c.quadraticCurveTo(420, 104, 448, 60); c.fill(); }
    }
    tex.needsUpdate = true;
    bulbM.color.set(col).multiplyScalar(1.15 + mouth * 0.7 + 0.15 * Math.sin(t * 6));
    const breathe = Math.sin(t * 2.4) * 0.014, sq = squash + breathe - mouth * 0.03;
    cube.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
    cube.position.y = 0.98 - sq * 0.7 + Math.sin(t * 2.4) * 0.015 + hop; cube.rotation.set(nod - mouth * 0.05, yaw, tilt);
    ant.rotation.z = Math.sin(t * 7) * 0.09 - tilt - hop * 0.3; ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 1.4 + i) * 0.1; });
    legs.forEach((l, i) => { const p = walk ? Math.max(0, Math.sin((walk + i * 0.5) * Math.PI * 2)) : 0; l.position.y = 0.13 + p * 0.16 + hop * 0.85; l.rotation.x = hop * 0.3 + p * -0.4; });
    const H = { rest: [[-1.0, 0.68, 0.16], [1.0, 0.68, 0.16]], up: [[-1.05, 1.85, 0.15], [1.05, 1.85, 0.15]], wave: [[-1.0, 0.68, 0.16], [1.12, 1.75 + Math.sin(t * 13) * 0.05, 0.2]], fists: [[-0.95, 1.0, 0.62], [0.95, 1.0, 0.62]], think: [[-1.0, 0.68, 0.16], [0.4, 0.52, 0.9]], face: [[-0.62, 1.0, 0.86], [0.62, 1.0, 0.86]], out: [[-1.2, 1.05, 0.5], [1.2, 1.05, 0.5]], point: [[-1.35, 1.15, 0.6], [1.0, 0.68, 0.16]] };
    const [a, b, k] = Array.isArray(h) ? h : [h, h, 1];
    hands.forEach((m, i) => { const p = H[a][i], q = H[b][i]; m.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k) + Math.sin(t * 2.4 + i) * 0.03 + hop, lerp(p[2], q[2], k)); m.rotation.set(0.2 * Math.sin(t * 1.7 + i), 0, (b === 'wave' && i ? Math.sin(t * 13) * 0.4 * k : 0)); });
  };
  return g;
}

/* ---------- Pyro: a small, friendly green python in a teacher's cap ---------- */
/* Pyro's head is one smooth shape, worked out from a few round forms melted together. d(p) is how far a point is from the
   skin; every direction from the middle is followed inwards until it touches. The mouth is cut out of the same shape, so it
   opens like a real one. */
const melt = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2); return k1 < 1e-6 ? -rx : k0 * (k0 - 1) / k1; };
const EYE = [0.242, 0.25, 0.365], ER = 0.208;
const lipU = x => -0.205 + 0.62 * x * x, WIDE = 0.43;
function skin(x, y, z, open, smile) {
  const ax = Math.abs(x);
  let d = melt(egg(x, y, z, 0, 0.13, -0.02, 0.5, 0.47, 0.45), egg(x, y, z, 0, -0.14 - open * 0.02, 0.05, 0.57, 0.33, 0.45), 0.18);
  d = melt(d, egg(ax, y, z, 0.235, 0.28, 0.17, 0.265, 0.275, 0.25), 0.09);
  d = melt(d, egg(x, y, z, 0, -0.31 - open * 0.12, 0.24, 0.35, 0.2, 0.32), 0.14);
  let core = d + 0.17;
  d = melt(d, egg(x, y, z, 0, -0.05, 0.5, 0.3, 0.145, 0.25), 0.11);
  d = melt(d, egg(ax, y, z, 0.13, 0.02, 0.64, 0.1, 0.07, 0.09), 0.07);
  d = Math.max(d, -(Math.hypot(ax - EYE[0], y - EYE[1], z - EYE[2]) - ER * 1.05));   // room for the eyes
  const base = d; if (open > 0.03 && z > 0.05 && ax < WIDE + 0.03) {
    const q = ax / WIDE, u = lerp(-0.2, lipU(x), smile), gap = open * 0.34 * Math.max(0, 1 - q * q), l = u - gap * Math.max(0, 1 - q ** 4);
    const cut = Math.max(y - u, l - y, ax - WIDE);   // inside the mouth when below 0
    d = Math.min(Math.max(d, -cut), core);
  }
  return [d, Math.max(0, -base)];
}
function snakeHead(paint) {
  const A = 300, B = 210, n = (A + 1) * (B + 1), geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 4), dir = new Float32Array(n * 3), idx = [], live = [], c = new T.Color();
  // Points crowd together around the mouth and the eyes, where the shape has its edges.
  const crowd = (n, lo, hi, c, w, m) => { const F = 4000, sum = [0]; for (let i = 0; i < F; i++) { const x = lo + (hi - lo) * (i + 0.5) / F; sum.push(sum[i] + 1 + m * Math.exp(-(((x - c) / w) ** 2))); } const o = []; let i = 0; for (let k = 0; k <= n; k++) { const want = sum[F] * k / n; while (i < F && sum[i + 1] < want) i++; o.push(lo + (hi - lo) * Math.min(1, (i + (want - sum[i]) / (sum[i + 1] - sum[i] || 1)) / F)); } return o; };
  const across = crowd(A, -Math.PI, Math.PI, 0, 0.95, 5), upward = crowd(B, -Math.PI / 2, Math.PI / 2, -0.42, 0.5, 3.2);
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
    const a = across[i], e = upward[j], k = j * (A + 1) + i;
    dir.set([Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], k * 3); if (Math.abs(a) < 1.35 && e < 0.2) live.push(k); if (i < A && j < B) idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1);
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 4)); geo.setIndex(idx);
  const cast = (ks, open, smile) => { for (const k of ks) { const x = dir[k * 3], y = dir[k * 3 + 1], z = dir[k * 3 + 2]; let r = 1.02, q = 0; for (let i = 0; i < 90; i++) { const [d, m] = skin(x * r, y * r, z * r, open, smile); q = m; if (d < 0.00006) break; r -= Math.min(d * 0.8, 0.07); if (r < 0.1) break; } pos[k * 3] = x * r; pos[k * 3 + 1] = y * r; pos[k * 3 + 2] = z * r; paint(c, x * r, y * r, z * r, open, smile); c.toArray(col, k * 4); col[k * 4 + 3] = q; } };
  cast(Array.from({ length: n }, (_, k) => k), 0, 1); let was = '';
  const shapes = new Map();   // mouth shapes seen before
  geo.userData.mouth = (open, smile) => { open = Math.round(open * 40) / 40; smile = Math.round(smile * 20) / 20; const now = open + '/' + smile; if (now === was) return; was = now; const kept = shapes.get(now); if (kept) { pos.set(kept[0]); col.set(kept[1]); } else { cast(live, open, smile); shapes.set(now, [pos.slice(), col.slice()]); } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); };
  geo.userData.mouth(0.001, 1); geo.computeVertexNormals(); return geo;
}

export function pyro() {
  const soft = o => new T.MeshPhysicalMaterial({ roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5, ...o }), C = h => new T.Color(h);
  const green = C('#5cc446'), light = C('#a3d94e'), deep = C('#2b8450'), cream = C('#fbf6b4'), groove = C('#cfc97c'), red = C('#7d1a2c'), tmp = new T.Color(), mix = (c, d, k) => c.lerp(d, clamp(k));
  const SPOTS = [[0, 0.62, 0.2, 0.075], [0.1, 0.58, 0.3, 0.05], [-0.09, 0.5, 0.36, 0.04], [0.55, 0.1, 0.1, 0.09], [-0.55, 0.12, 0.12, 0.09], [0.6, -0.06, 0.05, 0.06], [-0.6, -0.04, 0.05, 0.07], [-0.44, 0.02, 0.36, 0.035], [0.46, 0.0, 0.34, 0.03], [0.4, 0.45, -0.2, 0.12], [-0.42, 0.42, -0.18, 0.13], [0, 0.55, -0.25, 0.14], [0.05, 0.12, 0.56, 0.028], [-0.06, 0.16, 0.54, 0.022]];
  const headGeo = snakeHead((c, x, y, z, open, smile) => {
    const ax = Math.abs(x), u = lerp(-0.2, lipU(x), smile), edge = (ax < WIDE ? u : lerp(-0.2, lipU(WIDE), smile)) + 0.012 + 0.07 * ease(seg(ax, 0.27, 0.46)) - 0.2 * ease(seg(z, 0.3, -0.3));
    c.copy(green); mix(c, light, seg(z, 0.42, 0.72) * 0.85 * seg(y, 0.16, 0.0)); for (const [a, b, d, r] of SPOTS) mix(c, deep, (1 - seg(Math.hypot(x - a, y - b, z - d), r * 0.85, r * 1.05)) * 0.8);
    mix(c, light, (1 - seg(y - edge, 0, 0.13)) * 0.6 * seg(z, -0.2, 0.2)); mix(c, cream, seg(edge - y, -0.014, 0.02) * seg(z, -0.36, -0.2));
    if (open <= 0.03 && ax < WIDE) mix(c, red, (1 - seg(Math.abs(y - u), 0.006, 0.016)) * seg(z, 0, 0.1)); const socket = Math.hypot(ax - EYE[0], y - EYE[1], z - EYE[2]); mix(c, deep, (1 - seg(socket, ER * 1.08, ER * 1.24)) * 0.85);
  });
  const G = soft({ color: '#5cc446' }), D = soft({ color: '#277a45', roughness: 0.7 }), head = new T.Group(), solid = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const faceM = soft({ vertexColors: true, side: T.DoubleSide });   // the fourth colour number says how deep inside the mouth a point lies
  faceM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `diffuseColor.rgb *= mix(vColor.rgb, vec3(${red.r.toFixed(4)}, ${red.g.toFixed(4)}, ${red.b.toFixed(4)}), smoothstep(0.004, 0.016, vColor.a));`); };
  const face = solid(headGeo, faceM); face.frustumCulled = false; head.add(face);
  const white = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.22, clearcoat: 0.8 }), black = new T.MeshBasicMaterial({ color: '#0d1016' }), ring = new T.MeshBasicMaterial({ color: '#2c3a34' }), shine = new T.MeshBasicMaterial({ color: '#ffffff' }), lidM = soft({ color: '#4fb23e', side: T.DoubleSide });
  const cap = (r, a) => new T.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, a).rotateX(Math.PI / 2);
  const eyes = [-1, 1].map(s => {
    const g = new T.Group(); g.position.set(s * EYE[0], EYE[1], EYE[2]); const ball = new T.Group(); ball.add(solid(new T.SphereGeometry(ER, 32, 24), white), solid(cap(ER * 1.012, 0.54), ring), solid(cap(ER * 1.022, 0.44), black));
    const a = solid(new T.SphereGeometry(0.036, 12, 10), shine, -0.045, 0.065, ER * 0.95), b = solid(new T.SphereGeometry(0.016, 10, 8), shine, 0.045, -0.05, ER * 0.985); a.castShadow = b.castShadow = false; ball.children.forEach(o => { o.receiveShadow = o.castShadow = false; });
    const up = solid(new T.SphereGeometry(ER * 1.075, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidM), low = solid(new T.SphereGeometry(ER * 1.065, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidM); g.add(ball, a, b, up, low); head.add(g);
    // Eyebrows like two leaves
    const brow = new T.Group(); for (let i = 0; i < 7; i++) { const k = i / 6, x = s * lerp(-0.15, 0.2, k), leaf = solid(new T.SphereGeometry(0.066, 14, 10).scale(1.3, 0.5 + 0.22 * Math.sin(k * 3.1), 0.5), D, x, 0.075 * Math.sin(k * Math.PI * 0.85) - k * k * 0.08, -0.03 * k); leaf.rotation.z = s * lerp(0.35, -0.95, k); brow.add(leaf); }
    [[-0.13, 0.035, 0.35], [0.05, 0.095, -0.5]].forEach(([x, y, r]) => { const c = solid(new T.ConeGeometry(0.032, 0.1, 10), D, s * x, y, 0); c.rotation.z = s * (r + 0.6); brow.add(c); }); head.add(brow);
    head.add(solid(new T.SphereGeometry(0.026, 14, 10).scale(1, 0.72, 0.6), new T.MeshStandardMaterial({ color: '#1c3a1c', roughness: 0.9 }), s * 0.115, 0.045, 0.715));
    return { s, ball, up, low, brow, a, b };
  });
  const tongue = solid(new T.SphereGeometry(0.2, 26, 18).scale(1, 0.42, 1.05), soft({ color: '#dd5f6c', roughness: 0.35 }), 0, -0.4, 0.4); head.add(tongue);
  // The body: one long tube from the tip of the tail to the neck
  const RAD = 30, N = 190, geo = new T.BufferGeometry(), pos = new Float32Array((N + 1) * RAD * 3), col = new Float32Array((N + 1) * RAD * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD, c = a + RAD, d = b + RAD; idx.push(a, b, c, b, d, c); }
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i <= N; i++) for (let j = 0; j < RAD; j++) {
    const a = Math.abs(j - RAD / 2) / (RAD / 2) * Math.PI, k = i / N, cell = Math.floor(i / 11), at = (i % 11) / 11 - 0.5; tmp.copy(green); const cx = 0.25 + hash(cell, 1) * 0.75, rr = 0.36 + hash(cell, 2) * 0.16, q = Math.hypot(at * 1.15, (a - cx) * 0.42) / rr; if (i > 14) mix(tmp, deep, (1 - seg(q, 0.72, 0.95)) * seg(q, 0.18, 0.4) * 0.8 + (cell % 3 === 0 ? (1 - seg(q, 0.4, 0.6)) * 0.8 : 0));
    const w = 1.98 - 0.12 * seg(k, 0.6, 1); if (a > w) { mix(tmp, light, 0.7); mix(tmp, cream, seg(a, w, w + 0.16)); if (i % 6 === 0) mix(tmp, groove, 1 * seg(a, w + 0.1, w + 0.3)); } tmp.toArray(col, (i * RAD + j) * 3);
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
  const body = solid(geo, soft({ vertexColors: true, side: T.DoubleSide })); body.frustumCulled = false;
  // The tip of the tail is a hand with one finger out
  const hand = new T.Group(), finger = (l, r) => solid(new T.CapsuleGeometry(r, l, 6, 14).translate(0, l / 2, 0), G); hand.add(solid(new T.SphereGeometry(0.135, 20, 16).scale(1, 1.05, 0.85), G, 0, 0.06, 0));
  const point = finger(0.24, 0.058); point.position.set(0.05, 0.14, 0); point.rotation.z = -1.15; hand.add(point); [0, 1, 2].forEach(i => { const f = finger(0.07, 0.056); f.position.set(0.1 - i * 0.012, 0.05 - i * 0.075, 0.05); f.rotation.set(0.35, 0, -1.2 - i * 0.1); hand.add(f); }); const thumb = finger(0.1, 0.05); thumb.position.set(-0.02, 0.06, 0.1); thumb.rotation.set(0.5, 0, -0.9); hand.add(thumb);
  const g = group(body, head, hand), V = (x, y, z) => new T.Vector3(x, y, z);
  /* rise: 0 curled up, 1 standing. lean/sway bend the neck. look: [x, y]. brow: -1 cross to 1 surprised. lid: how closed the eyes are. squint: over 0.5 is a big happy smile. tail: 0 down, 1 up and pointing. */
  g.userData.pose = ({ t = 0, rise = 1, mouth = 0, lean = 0, sway = 0, fwd = 0, look = [0, 0], turn = 0, nod = 0, roll = 0, brow = 0.2, browR = null, lid = 0, squint = 0, lick = 0, bob = 1, sad = 0, tail = 1 }) => {
    const h = lerp(0.35, 1.5, rise), b = Math.sin(t * 2.2) * 0.03 * bob, pts = [], turns = 1.62, w = Math.sin(t * 1.6) * 0.07 * bob, up = tail * rise;
    pts.push(V(1.3 + w, lerp(0.3, 1.5, up), 0.32), V(1.2 + w * 0.5, lerp(0.26, 1.12, up), 0.3), V(1.33, lerp(0.22, 0.66, up), 0.2), V(1.27, 0.27, 0.0));
    for (let i = 0; i <= 18; i++) { const k = i / 18, a = -k * turns * Math.PI * 2 - 0.42, r = lerp(1.0, 0.44, k); pts.push(V(Math.cos(a) * r, 0.24 + k * 0.34 + (k > 0.5 ? (k - 0.5) * 0.24 : 0), Math.sin(a) * r)); }
    const sx = sway * 0.5 + Math.sin(t * 1.3) * 0.03 * bob;
    pts.push(V(-0.1, 0.78, -0.12), V(sx * 0.25, 0.72 + h * 0.36, 0.0 + fwd * 0.1), V(sx * 0.7 + lean * 0.12, 0.7 + h * 0.7 + b, -0.02 + fwd * 0.45), V(sx + lean * 0.3, 0.68 + h + b, 0.0 + fwd * 0.9));
    const P = new T.CatmullRomCurve3(pts, false, 'centripetal').getPoints(N); let nrm = V(-0.4, 0.1, -1).normalize(), first = null;
    for (let i = 0; i <= N; i++) {
      const p = P[i], tan = (P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)])).normalize(), k = i / N; nrm = nrm.sub(tan.clone().multiplyScalar(nrm.dot(tan))).normalize();
      if (k > 0.1 && k < 0.72) nrm = nrm.lerp(V(p.x * 0.35, 1, p.z * 0.35), 0.12).sub(tan.clone().multiplyScalar(nrm.dot(tan))).normalize(); if (k > 0.76) nrm = nrm.lerp(V(-sx * 0.2, 0, -1), 0.12).sub(tan.clone().multiplyScalar(nrm.dot(tan))).normalize();
      const side = tan.clone().cross(nrm), r = k < 0.2 ? lerp(0.1, 0.3, Math.sqrt(k / 0.2)) : k > 0.7 ? 0.3 + 0.1 * Math.sin(seg(k, 0.7, 0.98) * Math.PI) - 0.02 * seg(k, 0.9, 1) : 0.3; first ??= tan.clone();
      for (let j = 0; j < RAD; j++) { const a = j / RAD * Math.PI * 2 + Math.PI, belly = Math.cos(a) < -0.45 && i % 6 === 0 ? 0.95 : 1; const q = nrm.clone().multiplyScalar(Math.cos(a) * r * belly).add(side.clone().multiplyScalar(Math.sin(a) * r * 1.06)).add(p); q.toArray(pos, (i * RAD + j) * 3); }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    hand.position.copy(P[0]); hand.quaternion.setFromUnitVectors(V(0, 1, 0), first.clone().negate()); hand.rotateZ(Math.sin(t * 2.3) * 0.12 * bob);
    const top = P[N]; head.position.set(top.x, top.y + 0.3, top.z + 0.1); head.rotation.set(nod - mouth * 0.06 + Math.sin(t * 2.2 + 1) * 0.02, turn + Math.sin(t * 0.9) * 0.05 * bob, roll + sx * -0.2);
    const sq = 1 + mouth * 0.03; head.scale.set(1.13 / Math.sqrt(sq), 1.13 * sq, 1.13);
    // The face
    const joy = squint > 0.5, smiling = clamp(1 - sad * 2), open = clamp(Math.max(mouth * 0.85 + 0.2 * smiling, joy ? 0.62 : 0)), blink = (t * 0.31 + 0.55) % 1 > 0.965 ? 1 : 0, smile = clamp(1 - sad * 1.4, -0.4, 1); headGeo.userData.mouth(open, smile);
    tongue.visible = open > 0.24 || lick > 0.05; const to = seg(open, 0.2, 0.8); tongue.position.set(0, lerp(-0.235, -0.4, to), lerp(0.3, 0.39, to) + lick * 0.25); tongue.scale.set(lerp(0.8, 1, to), lerp(0.4, 1, to), 1);
    for (const e of eyes) {
      e.ball.rotation.set(-look[1] * 0.42 + 0.04, look[0] * 0.32 - e.s * 0.08, 0); const l = Math.max(blink, Math.min(0.7, lid));
      e.a.visible = l < 0.3; e.b.visible = l < 0.62;
      e.up.rotation.set(lerp(-1.15, 1.32, l), 0, e.s * -0.1); e.low.rotation.set(Math.PI + lerp(1.15, joy ? 0.72 : 0.7, joy ? 1 : l), 0, 0);
      const v = e.s > 0 && browR !== null ? browR : brow; e.brow.position.set(e.s * 0.25, 0.5 + v * 0.055 - (joy ? 0.01 : 0), 0.38 - v * 0.03); e.brow.rotation.set(-0.25, 0, e.s * (v < 0 ? -v * 0.45 : 0) - e.s * sad * 0.45);
    }
  };
  return g;
}
