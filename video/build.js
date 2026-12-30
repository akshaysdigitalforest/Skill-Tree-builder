/* Makes the films in game/media. Usage: node build.js [film ...] [--still 1.5,4]   See README.md. */
const fs = require('fs'), path = require('path'), { spawnSync, spawn } = require('child_process');
const { chromium } = require('playwright');
const { films, CAST } = require('./script.js');
// A teaching film is one long shot. Its sounds follow from what happens in it.
const SOUND = { box: 'pop', show: 'pop', put: 'thud', tag: 'chime', machine: 'thud', glue: 'whoosh', feed: 'whoosh', off: null, burst: 'sparkle' }, LATER = { put: 0.42 };
for (const f of require('./lessons.js')) films.push({ name: f.name, module: f.module, shots: [{ id: 'teach', title: f.title, lines: f.words, pre: 1.3, post: 1.2, gaps: f.words.slice(1).map((w, i) => w[0] === f.words[i][0] ? 0.55 : 0.3), todo: f.todo, sfx: () => [] }] });
const args = process.argv.slice(2), sx = args.indexOf('--still'), still = sx >= 0 ? args[sx + 1] : null, only = args.filter((a, i) => !a.startsWith('--') && (sx < 0 || i !== sx + 1));
const here = f => path.join(__dirname, f), out = here('build'), media = here('../game/media'), FPS = 24;
const TTS = process.env.KOKORO || here('kokoro'), PY = process.env.KOKORO_PYTHON || 'python3';
const SIZE = { tall: [720, 1280], wide: [1280, 720], small: [960, 540] };
const run = (c, a, o = {}) => { const r = spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1e8, ...o }); if (r.status !== 0) throw new Error(`${c} ${a.join(' ').slice(0, 300)}\n${(r.stdout || '').slice(-900)}\n${(r.stderr || '').slice(-1500)}`); return r.stdout; };

// The badges come straight from the game's own drawings.
const win = {}; win.window = win; for (const f of ['ai', 'art', 'art-academy', 'py', 'academy']) new Function('window', 'module', 'globalThis', `with(window){${fs.readFileSync(here(`../game/js/${f}.js`), 'utf8')}}`)(win, undefined, win);
const BADGES = win.Academy.MODULES.map(m => ({ color: m.color, src: 'data:image/svg+xml;base64,' + Buffer.from(win.Art.badge(m, true, 384).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).toString('base64') }));
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(here('fonts/' + f)).toString('base64');

function plan(film) {
  const all = film.shots.flatMap(s => s.lines), list = path.join(out, film.name + '.lines.json'); fs.writeFileSync(list, JSON.stringify(all));
  const files = run(PY, [here('voices.py'), list, path.join(out, 'voices'), path.join(TTS, 'kokoro-v1.0.onnx'), path.join(TTS, 'voices-v1.0.bin')]).trim().split('\n').map(f => JSON.parse(fs.readFileSync(f)));
  let t = 0, n = 0; const voice = [], sfx = [], cuts = [];
  const shots = film.shots.map(s => { let at = s.pre; const L = s.lines.map(([who, text], i) => { const v = files[n++]; if (i) at += s.gaps?.[i - 1] ?? 0.32; const a = at; at += v.len; voice.push([t + a, v.wav, who]); return { who, ...CAST[who], a, b: at, p: v.p.map(q => a + q), env: v.env, pieces: text.split(/\s*\|\|?\s*/) }; }); const d = Math.round((at + s.post) * FPS) / FPS; if (t) cuts.push(t); s.sfx(L, d).forEach(([q, k]) => sfx.push([t + q, k])); const todo = s.todo?.((i, p = 0, x = 0) => L[i].p[p] + x).sort((a, b) => a[0] - b[0]);
    todo?.forEach(([q, what, a, kind]) => { if (SOUND[what]) sfx.push([t + q + (LATER[what] || 0), SOUND[what]]); if (what === 'code') { if (kind === 'err') { if (a === 'NameError') sfx.push([t + q, 'alarm']); } else if (kind === 'out') sfx.push([t + q, 'happy']); else for (let i = 0; i < a.length; i += 2) sfx.push([t + q + i * 0.045, 'key']); } }); const r = { id: s.id, title: s.title, num: s.num, key: film.name, todo, t, d, lines: L }; t = Math.round((t + d) * FPS) / FPS; return r; });
  return { name: film.name, module: film.module, color: BADGES[film.module || 0].color, length: t, shots, voice, sfx, cuts };
}
const page = (W, H) => `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Dela;src:url(${font('dela.woff2')})}@font-face{font-family:Plus;font-weight:800;src:url(${font('plus.woff2')})}@font-face{font-family:Mono;font-weight:700;src:local("DejaVu Sans Mono Bold"),local("DejaVuSansMono-Bold")}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;background:#0b0e1c;position:relative}canvas{position:absolute;inset:0;width:100%;height:100%}#white,#black,#vig{position:absolute;inset:0;pointer-events:none}#white{background:#eaf7ff;opacity:0}#black{background:#0b0e1c;opacity:0}#vig{background:radial-gradient(ellipse at 50% 45%,transparent 55%,#05081899 118%),linear-gradient(transparent 68%,#070a1acc)}
#cap{position:absolute;left:${H > W ? 36 : W * 0.14}px;right:${H > W ? 36 : W * 0.14}px;bottom:${H > W ? 110 : H * 0.055}px;display:grid;justify-items:${H > W ? 'start' : 'center'};font:800 ${H > W ? 41 : H * 0.05}px/1.32 Plus}#cap b{font:400 ${H > W ? 25 : H * 0.031}px/1 Dela;color:#0b0e1c;padding:.38em .7em .42em;clip-path:polygon(.5em 0,100% 0,calc(100% - .5em) 100%,0 100%);margin-bottom:.35em}#cap span{color:#fff;text-shadow:0 2px 0 #0b0e1c,0 0 14px #0b0e1c,0 0 5px #0b0e1c;text-align:${H > W ? 'left' : 'center'};text-wrap:balance}</style><canvas></canvas><div id="vig"></div><div id="cap"><b></b><span></span></div><div id="white"></div><div id="black"></div>`;

(async () => {
  fs.mkdirSync(path.join(out, 'voices'), { recursive: true }); fs.mkdirSync(media, { recursive: true });
  const js = path.join(out, `film.${process.pid}.js`); require('esbuild').buildSync({ entryPoints: [here('film.js')], bundle: true, outfile: js, logLevel: 'error', nodePaths: [here('node_modules')] });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const f of films) for (const shape of f.name === 'welcome' ? ['tall', 'wide'] : ['small']) {
    const name = shape === 'small' ? f.name : `${f.name}-${shape}`; if (only.length && !only.includes(name)) continue;
    const pl = plan(f), [W, H] = SIZE[shape], p = await browser.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => console.log(name, e.stack.slice(0, 500)));
    await p.setContent(page(W, H)); await p.evaluate(b => { window.BADGES = b; }, BADGES); await p.addScriptTag({ path: js }); await p.evaluate(x => { start(x); }, { ...pl, W, H }); await p.waitForFunction('window.ready', null, { timeout: 60000 });
    if (still) { for (const t of still === 'all' ? pl.shots.flatMap(s => [s.t + s.d * 0.3, s.t + s.d * 0.62, s.t + s.d - 0.2]) : still.split(',').map(Number)) { await p.evaluate(t => draw(t), t); await p.screenshot({ path: path.join(out, `${name}-${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 90 }); } console.log(name, pl.length + 's', pl.shots.map(s => `${s.id}@${s.t.toFixed(1)}`).join(' ')); await p.close(); continue; }
    const base = path.join(out, name); fs.writeFileSync(base + '.plan.json', JSON.stringify(pl)); run(PY, [here('mix.py'), base + '.plan.json', base + '.mix.wav']);
    const m = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', base + '.mix.wav', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, now = +m.slice(m.lastIndexOf('Integrated')).match(/I:\s+(-?[\d.]+)/)[1];
    run('ffmpeg', ['-v', 'error', '-y', '-i', base + '.mix.wav', '-af', `volume=${(-16 - now).toFixed(2)}dB,alimiter=limit=0.82:level=false`, '-ar', '48000', base + '.wav']); if (args.includes('--sound')) { console.log(name, 'sound', now); await p.close(); continue; }
    const enc = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-i', base + '.wav', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', base + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise(r => enc.on('close', r));
    const N = Math.round(pl.length * FPS); for (let i = 0; i < N; i++) { await p.evaluate(t => draw(t), i / FPS); const b = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!enc.stdin.write(b)) await new Promise(r => enc.stdin.once('drain', r)); if (i % 120 === 0) console.log(name, `${i}/${N}`); }
    enc.stdin.end(); if (await done) throw new Error('ffmpeg failed'); await p.close();
    fs.copyFileSync(base + '.mp4', path.join(media, name + '.mp4')); if (/^teach/.test(name)) run('ffmpeg', ['-v', 'error', '-y', '-ss', '1', '-i', base + '.mp4', '-frames:v', '1', '-q:v', '5', path.join(media, name + '.jpg')]); console.log(name, pl.length + 's', Math.round(fs.statSync(base + '.mp4').size / 1024) + ' KB');
  }
  await browser.close(); fs.unlinkSync(js);
})().catch(e => { console.error(e); process.exit(1); });
