/* The world around the cast: sky, city, gate, hall, light, dust, labels, badges and the camera. */
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, mesh, glow, clamp, lerp } from './actors.js';

export const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const GATE = [[200, 60], [232, 92], [256, 84], [276, 150], [304, 196], [286, 262], [300, 330], [268, 400], [250, 500], [150, 500], [134, 400], [98, 332], [112, 262], [92, 200], [122, 146], [132, 82], [162, 94]].map(([x, y]) => [(x - 200) / 85, (500 - y) / 85]);
const shape = (pts, k = 1, oy = 2.6) => { const s = new T.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k, (y - oy) * k + oy)); s.closePath(); return s; };

const SWIRL = { v: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  f: `uniform float t,k;uniform vec3 a,b;varying vec2 p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 q){return n(q)*.55+n(q*2.1+3.)*.28+n(q*4.3+7.)*.17;}
void main(){vec2 q=p-vec2(0.,2.7);float r=length(q*vec2(1.25,.72)),an=atan(q.y,q.x);vec2 s=vec2(cos(an+r*1.5-t*.55),sin(an+r*1.5-t*.55))*r;float v=fb(s*2.1+t*.13),w=smoothstep(.38,.72,v);float core=exp(-r*r*.75);vec3 c=mix(b,a,w*.75+core*.55);c+=core*vec3(.75,.85,.9)*(.55+.2*sin(t*1.7));gl_FragColor=vec4(c*k,1.);}` };

export function makeStage(canvas, W, H) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(38, W / H, 0.1, 140); S.fog = new T.Fog('#1a2350', 14, 60); S.background = new T.Color('#121a3c');
  const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }), comp = new EffectComposer(R, rt); comp.addPass(new RenderPass(S, cam));
  const bloom = new UnrealBloomPass(new T.Vector2(W / 2, H / 2), 0.5, 0.6, 1.12); comp.addPass(bloom); comp.addPass(new OutputPass());

  const hemi = new T.HemisphereLight('#a9c4ff', '#33284f', 1.1), key = new T.DirectionalLight('#fff0d8', 2.6), rim = new T.DirectionalLight('#7fb8ff', 1.8), point = new T.PointLight('#8fdcff', 30, 22, 1.7);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -9, right: 9, top: 10, bottom: -5, near: 0.5, far: 40 });
  S.add(hemi, key, key.target, rim, point);

  const dc = document.createElement('canvas'); dc.width = dc.height = 32; { const c = dc.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#ffffffaa'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
  const dot = new T.CanvasTexture(dc);

  // Outside: a roof in a ruined city, under the moon.
  const outside = new T.Group(), r = rnd(5);
  { const far = mat('#232f63', { roughness: 1 }), near = mat('#18214a', { roughness: 1 }), lit = glow('#ffcf7a', 1.3), dim = glow('#5a70c4', 0.8);
    for (let i = 0; i < 90; i++) { const a = (i / 90) * Math.PI * 2 + r() * 0.05, d = 19 + r() * 24, h = 3 + r() * 12 + d * 0.1, w = 2 + r() * 2.6; if (Math.abs(Math.sin(a / 2 - Math.PI / 4)) < 0) continue; const b = mesh(new T.BoxGeometry(w, h, w), d > 29 ? far : near, Math.sin(a) * d, h / 2 - 8, -Math.cos(a) * d); b.rotation.y = -a; b.castShadow = false; outside.add(b);
      if (r() > 0.4) { const top = mesh(new T.BoxGeometry(w * 0.5, 1 + r() * 2, w * 0.5), b.material, 0, h / 2 + 0.7, 0); top.castShadow = false; b.add(top); }
      for (let k = 0; k < 8; k++) if (r() > 0.45) { const m = mesh(new T.PlaneGeometry(0.2, 0.34), r() > 0.3 ? lit : dim, (Math.floor(r() * 4) - 1.5) * w / 4.6, h / 2 - 1 - Math.floor(r() * 7) * 0.8, w / 2 + 0.02); m.castShadow = false; b.add(m); } }
    const slab = mat('#46548f', { roughness: 0.9 }), slab2 = mat('#3b4780', { roughness: 0.9 });
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 5; z++) { const s = mesh(new T.BoxGeometry(1.94, 0.5, 1.94), (x + z) % 2 ? slab : slab2, x * 2, -0.25 - r() * 0.05, z * 2 - 1); s.rotation.set((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.02); outside.add(s); }
    outside.add(mesh(new T.BoxGeometry(18, 9, 20), near, 0, -5, 0));
    for (let i = 0; i < 26; i++) { const s = 0.15 + r() * 0.45, a = r() * 7, d = 2.6 + r() * 5; const m = mesh(new T.IcosahedronGeometry(s, 0), i % 2 ? slab : slab2, Math.cos(a) * d, s * 0.3, -4.4 + Math.sin(a) * d * 0.32); m.rotation.set(r() * 6, r() * 6, 0); outside.add(m); }
    const moon = mesh(new T.IcosahedronGeometry(3.4, 3), new T.MeshBasicMaterial({ color: '#f7ecd2', fog: false }), 17, 23, -62); moon.castShadow = false; outside.add(moon);
    const st = new Float32Array(900); for (let i = 0; i < 300; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.2; st.set([Math.cos(a) * Math.cos(e) * 95, Math.sin(e) * 95, Math.sin(a) * Math.cos(e) * 95], i * 3); }
    outside.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(st, 3)), new T.PointsMaterial({ map: dot, transparent: true, color: '#dfe9ff', size: 0.6, fog: false }))); }

  // The gate: a torn frame of rock around a swirl of light.
  const gate = new T.Group(), swirl = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 1 }, a: { value: new T.Color('#c9f3ff') }, b: { value: new T.Color('#1f6fd0') } }, vertexShader: SWIRL.v, fragmentShader: SWIRL.f, side: T.DoubleSide, toneMapped: true });
  const shards = [];
  { const s = shape(GATE, 1.17); s.holes.push(new T.Path(GATE.map(([x, y]) => new T.Vector2(x, y))));
    const rock = mesh(new T.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.14, bevelSegments: 1 }), mat('#2a3364', { roughness: 0.85 }), 0, 0, -0.3);
    const inner = new T.Mesh(new T.ShapeGeometry(shape(GATE, 1)), swirl); gate.add(rock, inner);
    const ice = mat('#a8e4ff', { emissive: '#3aa0e8', emissiveIntensity: 0.9, roughness: 0.2 }), stone = mat('#39457e');
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 1.5 + r() * 2.1; const m = mesh(new T.IcosahedronGeometry(0.07 + r() * 0.17, 0).scale(1, 1.5, 0.7), i % 3 ? ice : stone); m.userData = { a, d, y: 2.8 + Math.sin(a) * d * 1.35, s: r() * 9, x: Math.cos(a) * (d + 0.9) }; shards.push(m); gate.add(m); }
    gate.position.z = -4.4; }

  // Inside: a round stone hall lit from above.
  const hall = new T.Group();
  { const a1 = mat('#5a69ae', { roughness: 0.9 }), a2 = mat('#4a5899', { roughness: 0.9 }), wall = mat('#2b376e', { roughness: 1 }), trim = glow('#8fdcff', 0.9);
    const disc = mesh(new T.CylinderGeometry(6.6, 7, 0.5, 14), a2, 0, -0.27, 0); hall.add(disc, mesh(new T.CylinderGeometry(4.6, 4.7, 0.08, 14), a1, 0, 0.01, 0));
    const ringM = mesh(new T.TorusGeometry(4.75, 0.035, 4, 14).rotateX(Math.PI / 2), trim, 0, 0.06, 0); ringM.rotation.y = Math.PI / 14; hall.add(ringM, mesh(new T.CylinderGeometry(40, 40, 0.2, 20), mat('#222c5c'), 0, -0.75, 0));
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.22, x = Math.sin(a) * 9.4, z = -Math.cos(a) * 9.4, h = i % 4 === 1 ? 3.2 : 9; if (z > 5.6) continue; const p = mesh(new T.CylinderGeometry(0.62, 0.78, h, 7), wall, x, h / 2 - 0.6, z); p.add(mesh(new T.CylinderGeometry(0.98, 0.98, 0.5, 7), a2, 0, -h / 2 + 0.3, 0)); if (h > 5) { const l = mesh(new T.BoxGeometry(0.16, 1.1, 0.16), glow('#ffcf7a', 1.8)); l.position.set(-Math.sin(a) * 0.72, -1.2, Math.cos(a) * 0.72); l.castShadow = false; p.add(l); } hall.add(p); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = Math.sin(a) * 17, z = -Math.cos(a) * 17; if (z > 6) continue; const b = mesh(new T.BoxGeometry(6.6, 16 + r() * 6, 1), mat('#26316a', { roughness: 1 }), x, 6, z); b.rotation.y = -a; hall.add(b); } }
  const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { o: { value: 0.2 }, c: { value: new T.Color('#9fc6ff') } }, vertexShader: 'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float o;uniform vec3 c;varying vec2 u;varying vec3 n,e;void main(){float f=pow(abs(dot(n,e)),1.6);gl_FragColor=vec4(c,o*f*smoothstep(0.,.35,u.y)*smoothstep(1.,.75,u.y));}' });
  const beam = new T.Mesh(new T.CylinderGeometry(1.5, 3.6, 10, 24, 1, true), beamM); beam.position.set(0, 4.8, -0.5);

  // Dust and sparks, all from one formula of time.
  const ND = 170, dp = new Float32Array(ND * 3), dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(dp, 3)), new T.PointsMaterial({ map: dot, color: '#cfe8ff', size: 0.075, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false })); dust.frustumCulled = false;
  const seeds = Array.from({ length: ND }, () => [r(), r(), r(), r()]);
  const NS = 90, sp = new Float32Array(NS * 3), sparkM = new T.PointsMaterial({ color: new T.Color('#ffd24a').multiplyScalar(2), map: dot, size: 0.2, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), sparks = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sp, 3)), sparkM); sparks.frustumCulled = false;
  const dir = Array.from({ length: NS }, () => { const a = r() * 6.283, u = r() * 2 - 1, q = Math.sqrt(1 - u * u); return [Math.cos(a) * q, u, Math.sin(a) * q, 0.4 + r()]; });
  S.add(outside, gate, hall, beam, dust, sparks);

  const api = {
    S, cam, R, dust, gate, hall, outside, beam, key, rim, hemi, point, bloom, swirl, W, H, tall: H > W,
    // Hide everything a shot might have used; the shot turns on what it needs.
    reset() { S.children.forEach(o => { if (!o.isLight) o.visible = false; }); key.position.set(4, 9, 6); key.target.position.set(0, 0.5, 0); rim.position.set(-6, 5, -7); key.intensity = 2.0; rim.intensity = 1.5; hemi.intensity = 1.5; point.intensity = 0; S.fog.color.set('#1a2350'); S.background.set('#121a3c'); S.fog.near = 14; S.fog.far = 60; bloom.strength = 0.5; beamM.uniforms.o.value = 0.2; dust.visible = true; gate.position.set(0, 0, -4.4); gate.scale.setScalar(1); swirl.uniforms.k.value = 1; cam.fov = 38; },
    air(t, wind = 0.25) { seeds.forEach(([a, b, c, d], i) => dp.set([((a + t * wind * 0.05 * (0.5 + d)) % 1 - 0.5) * 13 + Math.sin(t * 0.8 + d * 9) * 0.15, ((b + t * 0.02 * (0.4 + d)) % 1) * 6, (c - 0.5) * 12], i * 3)); dust.geometry.attributes.position.needsUpdate = true;
      swirl.uniforms.t.value = t; shards.forEach(m => { const u = m.userData; m.position.set(u.x + Math.sin(t * 0.5 + u.s) * 0.08, u.y + Math.sin(t * 0.8 + u.s) * 0.16, Math.sin(u.s) * 0.7); m.rotation.set(t * 0.4 + u.s, t * 0.3 + u.s, 0); }); },
    // A burst of sparks at a point, k seconds after it started.
    burst(at, k, color = '#ffd24a', size = 2.2) { sparks.visible = k > 0 && k < 1.6; if (!sparks.visible) return; const q = 1 - Math.pow(1 - clamp(k / 1.6), 3); dir.forEach(([x, y, z, v], i) => sp.set([at[0] + x * v * q * size, at[1] + y * v * q * size - k * k * 0.9, at[2] + z * v * q * size], i * 3)); sparks.geometry.attributes.position.needsUpdate = true; sparkM.color.set(color).multiplyScalar(2); sparkM.opacity = 1 - clamp((k - 0.5) / 1.1); },
    // Tall phones get a wider lens and a little more room, so the same shot fits both screens.
    look(from, to, { fov = 38, t = 0, shake = 0, roll = 0, tall = 1.28, lift = 0 } = {}) {
      const k = api.tall ? tall : 1, f = new T.Vector3(...from), o = new T.Vector3(...to); f.sub(o).multiplyScalar(k).add(o);
      f.x += Math.sin(t * 0.7) * 0.02 + Math.sin(t * 47) * shake; f.y += Math.sin(t * 0.9 + 2) * 0.02 + Math.sin(t * 59 + 1) * shake; cam.position.copy(f); cam.fov = api.tall ? Math.min(76, fov * 1.42) : fov; cam.updateProjectionMatrix(); cam.lookAt(o.x, o.y - (api.tall ? lift : 0), o.z); cam.rotateZ(roll + Math.sin(t * 61) * shake * 0.12);
    },
    draw() { comp.render(); },
  };
  return api;
}

/* ---------- Things made of words ---------- */
export function label(text, { font = 'Dela', size = 96, color = '#ffffff', bg = null, stroke = null, pad = 30, glowK = 0, h = 0.5, weight = '' } = {}) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), f = `${weight} ${size}px ${font}`; c.font = f; const lines = text.split('\n'), w = Math.max(...lines.map(l => c.measureText(l).width)) + pad * 2, hh = lines.length * size * 1.25 + pad;
  cv.width = Math.ceil(w); cv.height = Math.ceil(hh); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, hh); } c.font = f; c.textBaseline = 'middle'; c.textAlign = font === 'Mono' ? 'left' : 'center'; c.lineJoin = 'round';
  lines.forEach((l, i) => { const x = font === 'Mono' ? pad : w / 2, y = pad / 2 + size * 1.25 * (i + 0.5); if (stroke) { c.strokeStyle = stroke; c.lineWidth = size * 0.2; c.strokeText(l, x, y); } c.fillStyle = color; c.fillText(l, x, y); });
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const m = new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, toneMapped: false, fog: false }); if (glowK) m.color.setScalar(glowK);
  const o = new T.Mesh(new T.PlaneGeometry(w / hh * h * lines.length, h * lines.length), m); o.userData.w = w / hh * h * lines.length; return o;
}
// A block with a word on every face.
export function block(text, { color = '#ffb9ae', ink = '#0b0e1c', w = 0.8, h = 0.8, d = 0.5, size = 130, font = 'Mono' } = {}) {
  const px = 256, cv = document.createElement('canvas'); cv.width = px * w / h; cv.height = px; const c = cv.getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, cv.width, px); c.fillStyle = ink; let s = size; do { c.font = `${font === 'Mono' ? 'bold ' : ''}${s}px ${font}`; s -= 4; } while (c.measureText(text).width > cv.width * 0.86); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cv.width / 2, px / 2 + 6);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const g = new T.Group();
  const front = new T.Mesh(new T.PlaneGeometry(w * 0.9, h * 0.9), new T.MeshStandardMaterial({ map: tex, roughness: 0.6 })); front.position.z = d / 2 + 0.004; front.receiveShadow = true;
  g.add(mesh(new RoundedBoxGeometry(w, h, d, 1, 0.06), mat(color)), front); return g;
}
// The classroom: warm, bright and a little untidy.
export function makeRoom() {
  const g = new T.Group(), wood = mat('#c98a4b'), wood2 = mat('#a86d35'), wall = mat('#ffedcf'), r = rnd(11), B = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
  g.add(B(26, 12, 0.3, wall, 0, 5, -3.4), B(26, 1.5, 0.12, mat('#f3b978'), 0, 0.7, -3.2), B(26, 0.12, 0.2, wood2, 0, 1.5, -3.16));
  for (let i = -7; i < 8; i++) g.add(B(1.74, 0.2, 14, mat(i % 2 ? '#b87c47' : '#c48751'), i * 1.75, -0.1, 2));
  // Window with a sunny sky
  const sky = new T.MeshBasicMaterial({ color: '#8fd6ff' }), win = new T.Group(); win.add(mesh(new T.PlaneGeometry(2.6, 2.8), sky, 0, 0, 0), ...[[0, 1.45, 2.9, 0.16], [0, -1.45, 3.1, 0.2], [-1.36, 0, 0.16, 2.9], [1.36, 0, 0.16, 2.9], [0, 0, 0.09, 2.8], [0, 0.1, 2.6, 0.09]].map(([x, y, w, h]) => B(w, h, 0.18, mat('#fff6e4'), x, y, 0.05)));
  [[-0.5, 0.5, 0.34], [-0.15, 0.62, 0.42], [0.3, 0.5, 0.3]].forEach(([x, y, q]) => { const c = mesh(new T.CircleGeometry(q, 20), new T.MeshBasicMaterial({ color: '#ffffff' }), x, y, 0.02); c.castShadow = false; win.add(c); }); [[-0.9, 1.2, '#7fd07a'], [0.5, 1.5, '#5fbf6c']].forEach(([x, q, c]) => { const m = mesh(new T.CircleGeometry(q, 24, 0, Math.PI), new T.MeshBasicMaterial({ color: c }), x * 0.8, -1.4, 0.015); m.scale.set(0.75, 0.7, 1); m.castShadow = false; win.add(m); }); win.position.set(-5.3, 3.5, -3.2); g.add(win);
  // Shelf with books
  const sh = new T.Group(); for (let i = 0; i < 3; i++) { sh.add(B(2.5, 0.12, 0.6, wood, 0, i * 1.15, 0)); let x = -1.1; while (x < 1.0 && i < 3) { const w = 0.13 + r() * 0.13, h = 0.55 + r() * 0.3; if (r() > 0.14) { const b = B(w, h, 0.42, mat(['#ff7a62', '#3f7fe0', '#ffc93e', '#52c08a', '#b57ad8', '#f3efe2'][Math.floor(r() * 6)]), x + w / 2, 0.06 + h / 2 + i * 1.15, 0.02); b.rotation.z = r() > 0.85 ? -0.12 : 0; sh.add(b); } x += w + 0.02; } } [-1.25, 1.25].forEach(x => sh.add(B(0.12, 3.5, 0.62, wood2, x, 1.6, 0))); sh.position.set(5.2, 1.7, -2.85); g.add(sh);
  const pot = new T.Group(); pot.add(mesh(new T.CylinderGeometry(0.34, 0.25, 0.5, 18), mat('#e8764a'), 0, 0.25, 0)); for (let i = 0; i < 9; i++) { const l = mesh(new T.SphereGeometry(0.3, 12, 8).scale(0.42, 1.5, 0.16).translate(0, 0.45, 0), mat(i % 2 ? '#3fa862' : '#57c274'), 0, 0.45, 0); l.rotation.set(0.35 + r() * 0.5, i * 0.7, 0, 'YXZ'); pot.add(l); } pot.position.set(-4.5, 0, -1.6); pot.scale.setScalar(1.5); g.add(pot);
  // The desk
  g.add(B(5.1, 0.16, 1.5, wood, 0, 0.98, 1.1), B(4.7, 0.5, 0.1, wood2, 0, 0.66, 0.55), ...[-2.3, 2.3].flatMap(x => [0.55, 1.65].map(z => B(0.18, 0.9, 0.18, wood2, x, 0.45, z))));
  g.add(B(1.7, 0.55, 1.5, mat('#e79a4e'), 3.35, 0.27, 0.45), B(1.72, 0.12, 1.52, mat('#fff1cf'), 3.35, 0.3, 0.45));
  return g;
}

export function badge3d(img, color) {
  const s = new T.Shape(); [[0, 64], [54, 42], [54, -14], [0, -64], [-54, -14], [-54, 42]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x / 64, y / 64)); s.closePath();
  const tex = new T.CanvasTexture(img); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const g = new T.Group(), body = mesh(new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }), mat('#ffc93e', { metalness: 0.75, roughness: 0.28, emissive: '#6b4300', emissiveIntensity: 0.55 }), 0, 0, -0.07);
  const f = new T.Mesh(new T.PlaneGeometry(108 / 64 * 1.111, 2), new T.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.45, metalness: 0.1 })); f.position.z = 0.125; g.add(body, f); g.userData.color = color; return g;
}
export { lerp };
