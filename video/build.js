/* Makes the films in game/media. Usage: node build.js [film name ...] [--snap]   See README.md. */
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const { films } = require('./films.js');
const args = process.argv.slice(2), snap = args.includes('--snap'), only = args.filter(a => !a.startsWith('--'));
const css = fs.readFileSync(path.join(__dirname, 'film.css'), 'utf8'), out = path.join(__dirname, 'build'), media = path.join(__dirname, '../game/media');
const gsap = require.resolve('gsap/dist/gsap.min.js'), hf = path.join(path.dirname(require.resolve('hyperframes/package.json')), 'dist/cli.js');
const SHAPES = { wide: { W: 1280, H: 720, cap: 124, fs: 35, k: 0.98 }, tall: { W: 720, H: 1280, cap: 300, fs: 42, k: 0.97 }, small: { W: 960, H: 540, cap: 86, fs: 28, k: 0.76 } };
const run = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { encoding: 'utf8', ...o }); if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')}\n${(r.stdout || '').slice(-1500)}\n${(r.stderr || '').slice(-1500)}`); return r.stdout; };
const GATE = 'M200 60L232 92L256 84L276 150L304 196L286 262L300 330L268 400L250 500H150L134 400L98 332L112 262L92 200L122 146L132 82L162 94Z';

function back(kind, c, W, H) {
  const rays = `<g fill="#fff" opacity=".13">${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6, p = d => `${W / 2 + Math.cos(a + d) * 1600} ${H * 0.42 + Math.sin(a + d) * 1600}`; return `<path d="M${W / 2} ${H * 0.42}L${p(-0.11)}L${p(0.11)}Z"/>`; }).join('')}</g>`;
  const s = Math.min(W, H) / 330;
  return `<svg class="bgr" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${kind === 'rays' ? c : kind === 'ice' ? '#8fdcff' : '#141a33'}"/>${kind === 'rays' ? `<rect width="${W}" height="${H}" fill="#141a33" opacity=".12"/>` : ''}${kind ? rays : ''}${kind === 'gate' ? `<g transform="translate(${W / 2 - 200 * s} ${H * 0.4 - 280 * s}) scale(${s})"><path d="${GATE}" fill="#8fdcff" stroke="#0b0e1c" stroke-width="22" stroke-linejoin="round"/><path d="M150 500L134 400L98 332L112 262L92 200L122 146L132 82L148 90L142 150L116 204L132 264L120 330L154 398L168 500Z" fill="#fff" opacity=".6"/></g>` : ''}</svg>`;
}

function make(film, shape) {
  const S = SHAPES[shape], name = shape === 'small' ? film.name : `${film.name}-${shape}`, dir = path.join(out, name);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let t = 0; const voice = [], cuts = [], hits = [], shots = [];
  film.shots.forEach((s, i) => {
    const wav = path.join(dir, `v${i}.wav`), raw = path.join(dir, `r${i}.wav`);
    run('pico2wave', ['-l', 'en-GB', '-w', raw, s.speak || s.say]);
    run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=90,aecho=0.9:0.6:28:0.18', '-ar', '44100', '-ac', '1', wav]);
    const len = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]);
    const d = Math.round((0.35 + len + 0.35 + (s.hold || 0)) * 30) / 30;
    voice.push([t + 0.3, wav]); if (i) cuts.push(t);
    if (/power3/.test(s.move)) hits.push(t + (/d-1\.[56]/.test(s.move) ? Math.max(0.2, d - (/d-1\.6/.test(s.move) ? 1.6 : 1.5)) + 0.3 : 0.4));
    if (/bdg/.test(s.move)) hits.push(t + 0.4);
    shots.push({ ...s, t, d }); t = Math.round((t + d) * 30) / 30;
  });
  const plan = path.join(dir, 'plan.json');
  fs.writeFileSync(plan, JSON.stringify({ length: t, voice, cuts, hits }));
  run('python3', [path.join(__dirname, 'mix.py'), plan, path.join(dir, 'sound.wav')]);
  for (const f of ['dela', 'plus']) fs.copyFileSync(path.join(__dirname, 'fonts', f + '.woff2'), path.join(dir, f + '.woff2'));
  fs.copyFileSync(gsap, path.join(dir, 'gsap.min.js'));
  const art = S.H - S.cap;
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=${S.W},height=${S.H}"><title>${name}</title><script src="gsap.min.js"></script><style>${css}
#root{width:${S.W}px;height:${S.H}px}.cap{height:${S.cap}px;font-size:${S.fs}px}.stage{top:${(art - 560) / 2}px;margin-left:-350px;transform:scale(${S.k})}.bgr{height:${S.H}px}</style></head><body>
<div id="root" data-composition-id="root" data-start="0" data-width="${S.W}" data-height="${S.H}" data-duration="${t}">
${shots.map((s, i) => `<div class="clip shot" id="s${i}" data-start="${s.t}" data-duration="${s.d}" data-track-index="1">${back(s.bg, film.color, S.W, S.H)}<div class="stage">${s.art}</div><div class="cap"><span>${s.cap || s.say}</span></div></div>`).join('\n')}
<audio id="snd" src="sound.wav" data-start="0" data-duration="${t}" data-track-index="2" data-volume="1"></audio></div>
<script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});
${shots.map((s, i) => `{const t=${s.t},d=${s.d},q=c=>c.split(",").map(x=>"#s${i} "+x).join(",");${s.move}tl.fromTo("#s${i} .bgr",{scale:1.08},{scale:1,duration:d,ease:"none"},t);}`).join('\n')}
window.__timelines["root"]=tl;</script></body></html>`);
  return { name, dir, length: t, shots };
}
(async () => {
  fs.mkdirSync(media, { recursive: true });
  for (const f of films) for (const shape of f.name === 'welcome' ? ['tall', 'wide'] : ['small']) {
    const n = shape === 'small' ? f.name : `${f.name}-${shape}`;
    if (only.length && !only.includes(n)) continue;
    const m = make(f, shape), hyper = a => run('node', [hf, ...a], { cwd: m.dir });
    if (snap) { hyper(['snapshot', '.', '--at', m.shots.map(s => (s.t + s.d - 0.25).toFixed(2)).join(',')]); console.log(n, m.length + 's'); continue; }
    hyper(['render', '.', '-o', 'raw.mp4', '-f', '30', '-q', 'standard', '--workers', '1']);
    // ffmpeg-skill sets the loudness, shrinks the file and checks its own result.
    const tool = process.env.FFMPEG_SKILL, dest = path.join(media, n + '.mp4');
    if (tool) console.log(run('node', [tool, 'edit', 'raw.mp4', '-o', 'final.mp4', '--lufs', '-16', '--smaller', '--no-tags'], { cwd: m.dir }).trim().split('\n').slice(0, 4).join(' | '));
    else run('ffmpeg', ['-v', 'error', '-y', '-i', 'raw.mp4', '-af', 'loudnorm=I=-16:TP=-1.5', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', 'final.mp4'], { cwd: m.dir });
    fs.copyFileSync(path.join(m.dir, 'final.mp4'), dest);
    console.log(n, m.length + 's', Math.round(fs.statSync(dest).size / 1024) + ' KB');
  }
})();
