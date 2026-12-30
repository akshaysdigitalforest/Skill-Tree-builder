/* Makes a teaching film out of ready clips, such as the ones from Google Flow. Usage: node clips.js [film ...]
   Put the clips in video/clips. For each clip choose one:
     own   [[start, end, caption]...]   keep the clip's own voice, and say when each caption shows
     say   [who, words]                 our own voice speaks over it (| short pause, || longer pause).
   code  { x, y, size, lines: [[piece, text]...] }   code on the board, each line from the piece of the words with that number.
   slow: 1.5 plays the clip one and a half times as long.
   sound: how loud the clip's own sound stays under our voice, 0 to 1. A clip freezes on its last picture if the words need longer. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), { chromium } = require('playwright'), { CAST } = require('./script.js');
const P = 'pyro';
const FILMS = [
  { name: 'teach-7-1', clips: [
    { file: 'list-row-of-boxes', own: [[0.2, 2.75, 'Think of a list like a row of boxes.'], [2.75, 5.9, 'We can store anything we want inside them.']] },
    { file: 'list-index-numbers', sound: 0, say: [P, 'Every box has a number. | And the first box is number zero! || Zero is the apple, | one is the controller, | two is the pencils.'] },
    { file: 'list-print-first', sound: 0.3, say: [P, 'To look inside a box, | write the name of the list, | then the number in square brackets. || Box zero gives you the apple. | And it stays in the list, too.'] }] },
  { name: 'teach-7-2', clips: [
    { file: 'list-append', sound: 0.3, say: [P, 'Need more space? | Append adds a new box, | always at the end. || Zero, one, two, | and now the juice sits in box three. || Nothing else had to move.'] }] },
];
// A first try of the lesson films made from the owner's Pyro and Byte clips.
FILMS.push({ name: 'try-3-1', clips: [{ file: '3-1-a', sound: 0.25, slow: 1.9, code: { x: 92, y: 62, size: 36, lines: [[2, 'print(2 + 1)'], [3, '3']] }, say: [P, 'Two apples here, | and one apple there. || Plus puts them together. || Now we have three!'] }] });
const here = f => path.join(__dirname, f), out = here('build'), media = here('../game/media'), TTS = process.env.KOKORO || here('kokoro'), PY = process.env.KOKORO_PYTHON || 'python3';
const run = (c, a) => { const r = spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1e8 }); if (r.status !== 0) throw new Error(`${c}\n${(r.stderr || '').slice(-1500)}`); return r.stdout + r.stderr; };
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(here('fonts/' + f)).toString('base64');
(async () => {
  fs.mkdirSync(path.join(out, 'voices'), { recursive: true });
  const only = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } });
  await p.setContent(`<style>@font-face{font-family:Dela;src:url(${font('dela.woff2')})}@font-face{font-family:Plus;font-weight:800;src:url(${font('plus.woff2')})}*{margin:0}body{width:960px;height:540px;position:relative;background:linear-gradient(transparent 70%,#070a1acc)}div{position:absolute;inset:auto 130px 26px;display:grid;justify-items:center;font:800 27px/1.32 Plus}b{font:400 17px/1 Dela;color:#0b0e1c;padding:.38em .7em .42em;clip-path:polygon(.5em 0,100% 0,calc(100% - .5em) 100%,0 100%);margin-bottom:.35em}span{color:#fff;text-shadow:0 2px 0 #0b0e1c,0 0 14px #0b0e1c,0 0 5px #0b0e1c;text-align:center;text-wrap:balance}pre{position:absolute;font:700 50px/1.3 DejaVu Sans Mono;color:#fff;text-shadow:0 2px 6px #0008}</style><pre></pre><div><b></b><span></span></div>`);
  for (const f of FILMS) {
    if (only.length && !only.includes(f.name)) continue;
    const parts = [];
    for (const [i, c] of f.clips.entries()) {
      const base = path.join(out, `${f.name}-part${i}`), len = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', here(`clips/${c.file}.mp4`)]) * (c.slow || 1);
      let caps = c.own, D = len, v = null;
      if (c.say) {
        fs.writeFileSync(base + '.json', JSON.stringify([c.say])); v = JSON.parse(fs.readFileSync(run(PY, [here('voices.py'), base + '.json', path.join(out, 'voices'), path.join(TTS, 'kokoro-v1.0.onnx'), path.join(TTS, 'voices-v1.0.bin')]).split('\n').find(l => l.endsWith('.json')).trim()));
        const words = c.say[1].split(/\s*\|\|?\s*/); caps = words.map((w, k) => [0.4 + v.p[k], 0.4 + (v.p[k + 1] ?? v.len + 0.5), w]); D = Math.max(len, v.len + 1.1); if (c.code) caps[caps.length - 1][1] = D;
      }
      const pics = [];
      for (const [k, [, , text]] of caps.entries()) { await p.evaluate(([n, col, t, code, k]) => { const e = document.querySelector('pre'); e.textContent = code ? code.lines.filter(l => l[0] <= k).map(l => l[1]).join('\n') : ''; if (code) Object.assign(e.style, { left: code.x + 'px', top: code.y + 'px', fontSize: code.size + 'px' }); const x = document.querySelector('b'); x.textContent = n; x.style.background = col; x.hidden = !n; x.style.display = n ? '' : 'none'; document.querySelector('span').textContent = t; return document.fonts.ready; }, [v ? CAST[c.say[0]].name : '', v ? CAST[c.say[0]].color : '', text, c.code, k]); await p.waitForTimeout(120); const s = `${base}-${k}.png`; await p.screenshot({ path: s, omitBackground: true }); pics.push(s); }
      const at = pics.length + 1; let g = `[0:v]setpts=${c.slow || 1}*PTS,fps=24,scale=960:540,setsar=1,tpad=stop_mode=clone:stop_duration=${(D - len + 0.5).toFixed(2)}[v0]`;
      caps.forEach(([a, z], k) => { g += `;[v${k}][${k + 1}:v]overlay=0:0:enable='between(t,${a.toFixed(2)},${z.toFixed(2)})'[v${k + 1}]`; });
      g += `;[v${caps.length}]fade=in:0:5,fade=out:st=${(D - 0.25).toFixed(2)}:d=0.25,format=yuv420p[v];[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=${c.sound ?? 1},apad[a0]` + (v ? `;[${at}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=400:all=1,apad[a1];[a0][a1]amix=2:duration=longest:normalize=0[a]` : ';[a0]anull[a]');
      run('ffmpeg', ['-v', 'error', '-y', '-i', here(`clips/${c.file}.mp4`), ...pics.flatMap(s => ['-i', s]), ...(v ? ['-i', v.wav] : []), '-filter_complex', g, '-map', '[v]', '-map', '[a]', '-t', D.toFixed(3), '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-c:a', 'pcm_s16le', base + '.mov']);
      // Every part gets the same loudness, so that one voice is not louder than the next.
      const I = run('ffmpeg', ['-hide_banner', '-nostats', '-i', base + '.mov', '-af', 'ebur128', '-f', 'null', '-']), now = +I.slice(I.lastIndexOf('Integrated')).match(/I:\s+(-?[\d.]+)/)[1]; parts.push([base + '.mov', -16 - now]);
    }
    const m = path.join(media, f.name + '.mp4'), n = parts.length;
    run('ffmpeg', ['-v', 'error', '-y', ...parts.flatMap(([q]) => ['-i', q]), '-filter_complex', parts.map(([, dB], i) => `[${i}:a]volume=${dB.toFixed(2)}dB,alimiter=limit=0.82:level=false[a${i}]`).join(';') + ';' + parts.map((_, i) => `[${i}:v][a${i}]`).join('') + `concat=n=${n}:v=1:a=1[v][a]`, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', m]);
    run('ffmpeg', ['-v', 'error', '-y', '-ss', '1', '-i', m, '-frames:v', '1', '-q:v', '5', m.replace('.mp4', '.jpg')]);
    console.log(f.name, run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', m]).trim());
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
