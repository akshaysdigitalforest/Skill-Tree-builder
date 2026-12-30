/* Draws the still pictures of Pyro that the game's screens use, from the same 3D model as the films. Usage: node portrait.js */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), { chromium } = require('playwright');
const here = f => path.join(__dirname, f), S = 480;
const code = `import * as T from 'three'; import { pyro } from './actors.js';
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(${S * 2}, ${S * 2}); document.body.append(R.domElement); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true;
const W = new T.Scene(), h = new T.HemisphereLight('#ffffff', '#b8a797', 2.1), k = new T.DirectionalLight('#fff3e2', 2), r = new T.DirectionalLight('#9fd0ff', 0.8), P = pyro(), c = new T.PerspectiveCamera(24, 1, 0.1, 50); k.position.set(-4, 8, 8); r.position.set(5, 6, -6); k.castShadow = true; k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; k.shadow.mapSize.set(2048, 2048); W.add(h, k, r, P);
window.pic = o => { P.rotation.y = 0.08; P.userData.pose({ t: 1, rise: 0.62, ...o }); c.position.set(0.5, 1.9, 8.1); c.lookAt(0.16, 1.32, 0); R.render(W, c); };`;
(async () => {
  const js = require('esbuild').buildSync({ stdin: { contents: code, resolveDir: __dirname }, bundle: true, write: false, nodePaths: [here('node_modules')], logLevel: 'error' }).outputFiles[0].text;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: S * 2, height: S * 2 } }); p.on('pageerror', e => console.log(e.stack));
  await p.setContent('<style>*{margin:0;background:transparent}</style>'); await p.addScriptTag({ content: js });
  fs.mkdirSync(here('build'), { recursive: true });
  for (const [n, o] of [['pyro', { mouth: 0.15, brow: 0.3 }], ['pyro-talking', { mouth: 0.75, brow: 0.7, turn: 0.18, look: [0.4, 0] }]]) {
    await p.evaluate(o => pic(o), o); const f = here(`build/${n}.png`); await p.screenshot({ path: f, omitBackground: true });
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-vf', `scale=${S}:${S}:flags=lanczos`, '-c:v', 'libwebp', '-quality', '86', here(`../game/media/${n}.webp`)], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
