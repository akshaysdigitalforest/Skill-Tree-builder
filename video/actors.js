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

export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.62, metalness: 0.05, ...o });
export const glow = (color, k = 2.2, o = {}) => { const m = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), ...o }); return m; };
export const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const group = (...kids) => { const g = new T.Group(); g.add(...kids); return g; };

/* ---------- The hunter ---------- */
export function hunter(scarf = '#ff5c46') {
  const dark = mat('#1d2645'), coat = mat('#2f3d6e', { side: T.DoubleSide }), hair = mat('#141a30'), skin = mat('#d9a27c'), red = mat(scarf, { side: T.DoubleSide, roughness: 0.8, emissive: scarf, emissiveIntensity: 0.12 });
  const leg = x => { const g = group(mesh(new T.CylinderGeometry(0.1, 0.075, 0.62, 6).translate(0, -0.31, 0), dark), mesh(new T.BoxGeometry(0.15, 0.1, 0.27).translate(0, -0.64, 0.05), hair)); g.position.set(x, 0.7, 0); return g; };
  const L = leg(-0.12), R = leg(0.12);
  const body = mesh(new T.CylinderGeometry(0.2, 0.38, 0.92, 9, 3, true).translate(0, 1.0, 0), coat);
  const chest = mesh(new T.CylinderGeometry(0.17, 0.25, 0.5, 8).translate(0, 1.2, 0), coat);
  const arm = s => { const g = group(mesh(new T.CylinderGeometry(0.085, 0.07, 0.56, 6).translate(0, -0.28, 0), coat), mesh(new T.IcosahedronGeometry(0.075, 0).translate(0, -0.6, 0), skin)); g.position.set(s * 0.25, 1.4, 0); return g; };
  const A = arm(-1), B = arm(1);
  const head = new T.Group(); head.position.set(0, 1.66, 0);
  head.add(mesh(new T.IcosahedronGeometry(0.19, 1), skin));
  head.add(mesh(new T.IcosahedronGeometry(0.225, 1).scale(1, 0.95, 1).translate(0, 0.05, -0.045), hair));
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

/* ---------- Byte: a cube with a screen for a face ---------- */
export function byte(tint = '#5b8df0') {
  const shell = mat(tint, { roughness: 0.4, metalness: 0.25 }), dark = mat('#1a2550'), pale = mat('#cfe0ff');
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const c = cv.getContext('2d');
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const cube = mesh(new RoundedBoxGeometry(1.4, 1.4, 1.4, 1, 0.14), shell); cube.position.y = 0.95;
  const visor = mesh(new RoundedBoxGeometry(1.14, 0.88, 0.12, 1, 0.05), dark, 0, 0.02, 0.68);
  const face = mesh(new T.PlaneGeometry(1.02, 0.765), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.02, 0.746); face.castShadow = false;
  const plate = mesh(new T.BoxGeometry(0.5, 0.06, 0.5), pale, 0, 0.71, 0), ant = mesh(new T.CylinderGeometry(0.025, 0.025, 0.3, 5), dark, 0, 0.86, 0), bulbM = glow('#ffd24a'), bulb = mesh(new T.IcosahedronGeometry(0.08, 0), bulbM, 0, 1.04, 0);
  const ears = [-1, 1].map(s => mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 6).rotateZ(Math.PI / 2), pale, s * 0.72, 0, 0));
  cube.add(visor, face, plate, ant, bulb, ...ears);
  const legs = [[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]].map(([x, z]) => mesh(new T.CylinderGeometry(0.13, 0.17, 0.3, 6), dark, x, 0.15, z));
  const hands = [-1, 1].map(() => mesh(new RoundedBoxGeometry(0.34, 0.34, 0.34, 1, 0.07), pale));
  const g = group(cube, ...legs, ...hands);
  // mood: angry, blank, happy, wow, scared. mouth: 0 to 1. text: words on the face instead of eyes.
  g.userData.pose = ({ t = 0, mood = 'blank', mouth = 0, tilt = 0, yaw = 0, nod = 0, squash = 0, walk = 0, hands: h = 'rest', text, blink = true, hop = 0 }) => {
    const col = { angry: '#ff7a45', scared: '#ff7a45', blank: '#8fdcff', happy: '#74f0b8', wow: '#ffe07a' }[mood];
    c.fillStyle = '#070b1c'; c.fillRect(0, 0, 256, 192);
    c.fillStyle = c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round';
    const shut = blink && (t * 0.37 + 0.2) % 1 > 0.955;
    if (text) { c.font = `${text.length > 4 ? 58 : 120}px Dela`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 128, 100); }
    else {
      for (const s of [-1, 1]) {
        const x = 128 + s * 56, y = 74;
        c.beginPath();
        if (shut) { c.moveTo(x - 20, y); c.lineTo(x + 20, y); c.stroke(); }
        else if (mood === 'angry') { c.moveTo(x - s * 30, y - 6 + 22); c.lineTo(x + s * 32, y - 30); c.lineTo(x + s * 32, y + 22); c.closePath(); c.fill(); }
        else if (mood === 'happy') { c.arc(x, y + 12, 23, Math.PI, 0); c.stroke(); }
        else if (mood === 'scared') { c.moveTo(x - s * 22, y - 20); c.lineTo(x + s * 14, y); c.lineTo(x - s * 22, y + 20); c.stroke(); }
        else { const r = mood === 'wow' ? 29 : 23; c.ellipse(x, y, r * 0.85, r, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 7, y - 8, 7, 0, 7); c.fill(); c.fillStyle = col; c.shadowBlur = 14; }
      }
      const w = 34 - mouth * 8, o = mouth * 30; c.beginPath();
      if (mouth > 0.08) { c.ellipse(128, 142, w, 6 + o, 0, 0, 7); c.fill(); }
      else if (mood === 'happy' || mood === 'wow') { c.arc(128, 126, 26, 0.35, Math.PI - 0.35); c.stroke(); }
      else if (mood === 'angry' || mood === 'scared') { c.moveTo(94, 148); for (let i = 1; i < 5; i++) c.lineTo(94 + i * 17, 148 - (i % 2) * 14); c.stroke(); }
      else { c.moveTo(108, 144); c.lineTo(148, 144); c.stroke(); }
    }
    tex.needsUpdate = true;
    bulbM.color.set(col).multiplyScalar(1.6 + mouth * 1.6 + 0.3 * Math.sin(t * 6));
    const breathe = Math.sin(t * 2.4) * 0.012, sq = squash + breathe - mouth * 0.03;
    cube.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
    cube.position.y = 0.95 - sq * 0.7 + Math.sin(t * 2.4) * 0.015 + hop; cube.rotation.set(nod - mouth * 0.05, yaw, tilt);
    ant.rotation.z = Math.sin(t * 9) * 0.06 - tilt; bulb.position.x = Math.sin(t * 9) * 0.03;
    legs.forEach((l, i) => { const p = walk ? Math.max(0, Math.sin((walk + (i === 0 || i === 3 ? 0 : 0.5)) * Math.PI * 2)) : 0; l.position.y = 0.15 + p * 0.16 + hop * 0.8; });
    const H = { rest: [[-1.02, 0.62, 0.1], [1.02, 0.62, 0.1]], up: [[-1.05, 1.95, 0.1], [1.05, 1.95, 0.1]], wave: [[-1.02, 0.62, 0.1], [1.1, 1.85 + Math.sin(t * 13) * 0.05, 0.15]], fists: [[-1.02, 1.05, 0.55], [1.02, 1.05, 0.55]], think: [[-1.0, 0.62, 0.1], [0.42, 0.42, 0.95]], face: [[-0.62, 1.12, 0.85], [0.62, 1.12, 0.85]], out: [[-1.25, 1.05, 0.45], [1.25, 1.05, 0.45]] };
    const [a, b, k] = Array.isArray(h) ? h : [h, h, 1];
    hands.forEach((m, i) => { const p = H[a][i], q = H[b][i]; m.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k) + Math.sin(t * 2.4 + i) * 0.03 + hop, lerp(p[2], q[2], k)); m.rotation.set(0.2 * Math.sin(t * 1.7 + i), 0, (b === 'wave' && i ? Math.sin(t * 13) * 0.4 * k : 0)); });
  };
  return g;
}

/* ---------- Pyro: a small golden python with a monocle ---------- */
export function pyro() {
  const RAD = 9, N = 84, gold = new T.Color('#ffb81f'), deep = new T.Color('#c46f00'), belly = new T.Color('#fff0b8');
  const skinM = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55 });
  const geo = new T.BufferGeometry(), pos = new Float32Array((N + 1) * RAD * 3), col = new Float32Array((N + 1) * RAD * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD, c = a + RAD, d = b + RAD; idx.push(a, b, c, b, d, c); }
  for (let i = 0; i <= N; i++) for (let j = 0; j < RAD; j++) { const under = j === 0 || j === RAD - 1 || j === 1, spot = (i % 6 < 2) && (j === 4 || j === 5) || (i % 6 === 2 && (j === 3 || j === 6)); (under ? belly : spot ? deep : gold).toArray(col, (i * RAD + j) * 3); }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
  const body = mesh(geo, skinM); body.frustumCulled = false;
  const Y = mat('#ffbe26', { roughness: 0.5 }), Y2 = mat('#f09a08', { roughness: 0.5 }), W = mat('#ffffff', { roughness: 0.25, flatShading: false }), K = mat('#0b0e1c', { roughness: 0.2, flatShading: false }), R = mat('#ff5c46', { emissive: '#ff5c46', emissiveIntensity: 0.2 }), Br = mat('#7a3f0c', { metalness: 0.6, roughness: 0.3 }), in_ = mat('#7c1626');
  const head = new T.Group();
  const skull = mesh(new T.IcosahedronGeometry(0.5, 2).scale(1.12, 0.82, 1.0), Y, 0, 0.12, 0);
  const snout = mesh(new T.IcosahedronGeometry(0.34, 2).scale(1.18, 0.55, 1.05), Y, 0, -0.02, 0.4);
  const nose = [-1, 1].map(s => mesh(new T.IcosahedronGeometry(0.025, 0), K, s * 0.08, 0.06, 0.74));
  const jaw = new T.Group(); jaw.position.set(0, -0.12, 0.05); jaw.add(mesh(new T.IcosahedronGeometry(0.36, 1).scale(1.05, 0.32, 1.05).translate(0, -0.06, 0.3), Y2), mesh(new T.IcosahedronGeometry(0.29, 1).scale(1.05, 0.2, 1.05).translate(0, 0.012, 0.32), in_));
  const tongue = mesh(new T.BoxGeometry(0.09, 0.02, 0.42).translate(0, 0, 0.21), R, 0, 0.06, 0.45), fork = [-1, 1].map(s => { const f = mesh(new T.BoxGeometry(0.035, 0.02, 0.14).translate(0, 0, 0.07), R, s * 0.02, 0, 0.4); f.rotation.y = s * 0.5; tongue.add(f); return f; }); jaw.add(tongue);
  const eyes = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * 0.27, 0.36, 0.3); const ball = mesh(new T.SphereGeometry(0.2, 18, 14), W); const pup = new T.Group(); pup.add(mesh(new T.SphereGeometry(0.122, 16, 12).scale(1, 1.12, 0.45), K, 0, 0, 0.16), mesh(new T.SphereGeometry(0.034, 8, 6), glow('#fff', 1.3), 0.035, 0.05, 0.215)); const lid = mesh(new T.SphereGeometry(0.212, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), Y2), low = mesh(new T.SphereGeometry(0.21, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), Y); e.add(ball, pup, lid, low); e.traverse(o => { o.castShadow = o.receiveShadow = false; }); e.userData = { pup, lid, low }; return e; });
  const brows = [-1, 1].map(s => mesh(new T.BoxGeometry(0.28, 0.07, 0.09), Br, s * 0.27, 0.66, 0.42));
  const mono = mesh(new T.TorusGeometry(0.225, 0.028, 6, 18), Br, 0.27, 0.36, 0.44), chain = mesh(new T.TorusGeometry(0.24, 0.012, 4, 14, 2.2), Br, 0.5, 0.18, 0.28); chain.rotation.set(0.3, 0.9, -1.4);
  const crest = [[-0.16, 0.5, 0], [0, 0.58, -0.02], [0.16, 0.5, 0], [0, 0.46, -0.24]].map(([x, y, z], i) => { const m = mesh(new T.ConeGeometry(0.1, i === 1 ? 0.36 : 0.28, 4), R, x, y + 0.03, z); m.rotation.z = -x * 2; m.rotation.x = z * 1.6; m.position.y += 0.08; return m; });
  head.add(skull, snout, ...nose, jaw, ...eyes, ...brows, mono, chain, ...crest);
  const g = group(body, head), V = (x, y, z) => new T.Vector3(x, y, z);
  /* rise: 0 curled up, 1 standing. lean/sway bend the neck. look: [x, y]. brow: -1 angry to 1 surprised. lid: how closed the eyes are. */
  g.userData.pose = ({ t = 0, rise = 1, mouth = 0, lean = 0, sway = 0, fwd = 0, look = [0, 0], turn = 0, nod = 0, roll = 0, brow = 0, browR = null, lid = 0.12, squint = 0, lick = 0, bob = 1 }) => {
    const h = lerp(0.35, 1.5, rise), b = Math.sin(t * 2.2) * 0.03 * bob;
    const pts = [];
    const turns = 1.9; for (let i = 0; i <= 18; i++) { const k = i / 18, a = -k * turns * Math.PI * 2 + 0.6, r = lerp(0.98, 0.42, k); pts.push(V(Math.cos(a) * r, 0.2 + k * 0.34 + (k > 0.5 ? (k - 0.5) * 0.24 : 0), Math.sin(a) * r)); }
    const sx = sway * 0.5 + Math.sin(t * 1.3) * 0.03 * bob;
    pts.push(V(-0.12, 0.72, -0.22), V(sx * 0.25, 0.72 + h * 0.36, -0.26 + fwd * 0.1), V(sx * 0.7 + lean * 0.12, 0.7 + h * 0.7 + b, -0.1 + fwd * 0.45), V(sx + lean * 0.3, 0.68 + h + b, 0.06 + fwd * 0.9));
    const curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), P = curve.getPoints(N), up = V(0, 1, 0);
    let nrm = V(0, 1, 0);
    for (let i = 0; i <= N; i++) {
      const p = P[i], tan = (P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)])).normalize();
      nrm = nrm.sub(tan.clone().multiplyScalar(nrm.dot(tan))).normalize();
      const side = tan.clone().cross(nrm), k = i / N, r = 0.235 * Math.min(1, 0.12 + k * 5) * (k > 0.72 ? lerp(1, 0.82, (k - 0.72) / 0.28) : 1);
      for (let j = 0; j < RAD; j++) { const a = j / RAD * Math.PI * 2 + Math.PI, q = nrm.clone().multiplyScalar(Math.cos(a) * r).add(side.clone().multiplyScalar(Math.sin(a) * r * 1.08)).add(p); q.toArray(pos, (i * RAD + j) * 3); }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    const top = P[N]; head.position.set(top.x, top.y + 0.1, top.z + 0.04);
    head.rotation.set(nod - mouth * 0.09 + Math.sin(t * 2.2 + 1) * 0.02, turn + Math.sin(t * 0.9) * 0.05 * bob, roll + sx * -0.2);
    const sq = 1 + mouth * 0.035; head.scale.set(1.28 / Math.sqrt(sq), 1.28 * sq, 1.28);
    jaw.rotation.x = 0.04 + mouth * 0.52; jaw.scale.x = 1 - mouth * 0.12;
    tongue.scale.set(1, 1, 0.001 + lick); tongue.rotation.x = 0.15 + Math.sin(t * 38) * 0.18 * lick; tongue.visible = lick > 0.02;
    const bl = (t * 0.31 + 0.55) % 1, shut = bl > 0.965 ? 1 : 0;
    eyes.forEach((e, i) => { const { pup, lid: l, low } = e.userData; pup.rotation.set(-look[1] * 0.5, look[0] * 0.55, 0); const c = Math.max(shut, lid); l.rotation.x = lerp(-0.75, 1.15, c); low.rotation.x = Math.PI + lerp(0.75, 0.05, Math.max(shut * 0.7, squint)); });
    brows.forEach((m, i) => { const v = i && browR !== null ? browR : brow; m.position.y = 0.645 + v * 0.06; m.rotation.z = (i ? 1 : -1) * -v * 0.22 + (i ? -0.08 : 0.08); });
  };
  return g;
}
