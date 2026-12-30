/* All pictures are drawn here as SVG. Original characters, no image files. */
(function (root) {
  const INK = '#0b0e1c';
  const FUR = ['#5b8def', '#f2c14e', '#ef7fa4', '#7fd1ae'];
  const FURD = ['#3c63b8', '#c08f22', '#bd5278', '#4d9a7b'];

  // A critter's picture shows exactly what the AI sees: horn length and body size.
  function critter(c, px = 84) {
    const s = 17 + c.size * 17, h = 6 + c.horns * 34, cy = 92 - s, f = FUR[c.hue], d = FURD[c.hue];
    const top = cy - s * 0.75, x = s * 0.55;
    const horn = k => `<path d="M${50 + k * (x - 6)} ${top + 6}Q${50 + k * (x + 5)} ${top - h * 0.4} ${50 + k * (x + 1)} ${top - h}Q${50 + k * (x + 13)} ${top - h * 0.35} ${50 + k * (x + 6)} ${top + 9}Z" fill="#f4ead8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    return `<svg viewBox="0 0 100 100" width="${px}" height="${px}" aria-hidden="true"><ellipse cx="50" cy="93" rx="${s * 1.05}" ry="4" fill="${INK}" opacity=".3"/>${horn(-1)}${horn(1)}
<path d="M${50 - s} ${cy + s * 0.9}Q${50 - s * 1.15} ${cy - s} 50 ${cy - s}Q${50 + s * 1.15} ${cy - s} ${50 + s} ${cy + s * 0.9}L${50 + s * 0.5} ${cy + s * 0.72}L50 ${cy + s * 0.95}L${50 - s * 0.5} ${cy + s * 0.72}Z" fill="${f}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M${50 + s * 0.35} ${cy - s * 0.85}Q${50 + s * 1.08} ${cy - s * 0.6} ${50 + s * 0.93} ${cy + s * 0.72}L${50 + s * 0.5} ${cy + s * 0.58}Q${50 + s * 0.7} ${cy - s * 0.3} ${50 + s * 0.35} ${cy - s * 0.85}Z" fill="${d}"/>
<path d="M${50 - s * 0.6} ${cy - s * 0.25}l${s * 0.45} ${s * 0.2}l${-s * 0.38} ${s * 0.16}Z M${50 + s * 0.6} ${cy - s * 0.25}l${-s * 0.45} ${s * 0.2}l${s * 0.38} ${s * 0.16}Z" fill="${INK}"/></svg>`;
  }

  /* The six wild machines. Same body wild or tamed, only the eyes change. */
  const eyes = (x1, x2, y, tame, c = '#ff5c46') => tame
    ? `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M${x1 - 7} ${y + 3}q7 -9 14 0M${x2 - 7} ${y + 3}q7 -9 14 0"/></g>`
    : `<path d="M${x1 - 10} ${y - 6}l19 7l-15 6Z M${x2 + 10} ${y - 6}l-19 7l15 6Z" fill="${c}"/>`;
  const BODY = [
    // Sorter: a walking chest with a jaw
    t => `<path d="M24 52L34 30H86L96 52Z" fill="#a9683c"/><path d="M62 30H86L96 52H66Z" fill="#7f4a28"/><rect x="22" y="52" width="76" height="16" fill="#241a22"/><path d="M26 52l6 10l6 -10l6 10l6 -10l6 10l6 -10l6 10l6 -10l6 10l6 -10l6 10l6 -10Z" fill="#f4ead8"/><path d="M20 68H100L94 100H26Z" fill="#a9683c"/><path d="M66 68H100L94 100H68Z" fill="#7f4a28"/><path d="M50 68h20v14l-10 6l-10 -6Z" fill="#e9b949"/><path d="M32 100v10M88 100v10" stroke="#241a22" stroke-width="9" stroke-linecap="round"/>${eyes(48, 72, 42, t)}`,
    // Echo: a big-mouthed bird
    t => `<path d="M60 16Q96 18 94 62Q92 104 60 106Q28 104 26 62Q24 18 60 16Z" fill="#e58b3a"/><path d="M66 16Q96 20 94 62Q92 102 64 106Q82 60 66 16Z" fill="#b8621f"/><path d="M26 60Q4 70 12 100Q28 92 32 84Z M94 60Q116 70 108 100Q92 92 88 84Z" fill="#8a4414"/><path d="M42 54L60 46L78 54L60 92Z" fill="#f7d774"/><path d="M48 58H72L60 84Z" fill="#3a1220"/><path d="M52 16L46 2L60 10L70 0L68 16Z" fill="#b8621f"/><path d="M48 106v8M72 106v8" stroke="#f7d774" stroke-width="6" stroke-linecap="round"/>${eyes(43, 77, 40, t, '#8f1420')}`,
    // Silt: a dripping mud giant
    t => `<path d="M18 108Q10 60 34 40Q40 14 62 16Q88 16 90 42Q112 62 102 108Q92 98 84 108Q74 98 62 108Q50 98 40 108Q30 98 18 108Z" fill="#8c7a66"/><path d="M66 16Q88 16 90 42Q112 62 102 108Q92 98 84 108Q80 102 76 104Q92 60 66 16Z" fill="#655644"/><path d="M42 74Q60 ${t ? 90 : 62} 78 74" fill="none" stroke="#2c241c" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="88" r="5" fill="#655644"/><circle cx="54" cy="92" r="3.5" fill="#655644"/>${eyes(47, 73, 50, t)}`,
    // Volt: a stone golem around one glowing neuron
    t => `<path d="M38 12H82L90 40H30Z" fill="#7d8ea6"/><path d="M62 12H82L90 40H64Z" fill="#59687f"/><path d="M22 44H98L90 92H30Z" fill="#7d8ea6"/><path d="M66 44H98L90 92H68Z" fill="#59687f"/><path d="M4 48L20 44L26 84L10 92Z M116 48L100 44L94 84L110 92Z" fill="#59687f"/><path d="M36 92h18v20H32Z M66 92h18l4 20H66Z" fill="#46536a"/><circle cx="60" cy="68" r="15" fill="#241a22"/><circle cx="60" cy="68" r="10" fill="${t ? '#b9f3ff' : '#ff5c46'}"/><path d="M60 53V44M47 75L34 84M73 75L86 84" stroke="#241a22" stroke-width="4"/>${eyes(49, 71, 28, t)}`,
    // Dash: a lean runner
    t => `<path d="M16 92Q2 70 14 50Q24 72 40 78Z" fill="#2f8f83"/><path d="M34 60Q60 40 92 62L88 92H40Z" fill="#46b8a8"/><path d="M70 50Q90 56 92 62L88 92H72Q82 70 70 50Z" fill="#2f8f83"/><path d="M52 14L64 32H92L108 10L104 52Q90 68 76 66Q56 62 54 46Z" fill="#46b8a8"/><path d="M92 32L108 10L104 52Q96 62 86 66Q96 50 92 32Z" fill="#2f8f83"/><path d="M42 90L30 112M58 90L62 112M76 90L70 112M88 88L102 108" stroke="#1f645b" stroke-width="8" stroke-linecap="round"/><path d="M80 58l8 5l6 -6Z" fill="#0b0e1c"/>${eyes(70, 92, 46, t)}`,
    // Oracle: a crowned owl in a robe
    t => `<path d="M60 14Q96 14 98 58L108 112H12L22 58Q24 14 60 14Z" fill="#e9e4f5"/><path d="M64 14Q96 16 98 58L108 112H74Q84 60 64 14Z" fill="#b7aed0"/><path d="M34 18L40 0L52 12L60 -4L68 12L80 0L86 18Z" fill="#e9b949"/><circle cx="44" cy="46" r="17" fill="#4a3f6b"/><circle cx="76" cy="46" r="17" fill="#4a3f6b"/><path d="M54 58H66L60 74Z" fill="#e9b949"/><path d="M40 90l8 6l8 -6l8 6l8 -6l8 6" fill="none" stroke="#8a7fae" stroke-width="4" stroke-linecap="round"/>${eyes(44, 76, 46, t)}`,
  ];
  const machine = (i, tame, px = 120, extra = '') =>
    `<svg viewBox="-4 -6 128 124" width="${px}" height="${px}" class="mach ${tame ? '' : 'wild'}" aria-hidden="true" ${extra}>${BODY[i](tame)}</svg>`;

  // You, seen from behind, coat and scarf in the wind.
  const hero = scarf => `<g class="hero"><ellipse cx="60" cy="232" rx="54" ry="8" fill="#05070f" opacity=".6"/>
<path d="M44 150L38 230H54L62 168L72 230H88L80 150Z" fill="#141a30"/>
<path d="M34 78Q60 64 88 78L104 186Q84 176 74 190Q60 176 48 192Q36 178 18 190Z" fill="#232c4d"/><path d="M34 78L18 190Q26 184 34 184Q36 130 46 74Z" fill="#6f9fce"/>
<path d="M88 80Q108 104 104 142L94 140Q96 112 80 92Z" fill="#1a2140"/><path d="M34 80Q16 104 18 142L28 142Q28 112 42 92Z" fill="#8fc4ec"/>
<circle cx="61" cy="46" r="21" fill="#101528"/><path d="M38 50Q34 20 52 24Q56 10 72 20Q90 22 84 50Q78 66 62 66Q44 66 38 50Z" fill="#101528"/><path d="M38 50Q34 22 50 24Q42 36 46 62Q40 58 38 50Z" fill="#5d8dbd"/>
<path class="scarf" d="M40 66Q62 80 84 66L86 78Q108 76 128 90Q146 100 164 90Q150 114 126 106Q104 98 84 88Q60 94 38 80Z" fill="${scarf}"/><path d="M40 66Q62 80 84 66L85 73Q62 87 39 74Z" fill="#fff" opacity=".25"/></g>`;

  // The home scene: a torn-open gate over a ruined city.
  function scene(color, dark, i, tame, scarf) {
    const ruin = (x, w, h, f) => `<path d="M${x} 520V${520 - h}l${w * 0.3} -${14}l${w * 0.25} 22l${w * 0.45} -${10}V520Z" fill="${f}"/>`;
    const far = [[-20, 90, 210], [62, 60, 280], [130, 80, 190], [560, 70, 230], [624, 84, 300], [716, 110, 220]].map(a => ruin(...a, '#1d2647')).join('');
    const near = [[-30, 100, 130], [90, 70, 90], [640, 80, 110], [724, 110, 160]].map(a => ruin(...a, '#121831')).join('');
    const win = [[80, 280], [92, 300], [650, 260], [672, 290], [650, 320], [24, 350], [742, 340]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="10" fill="${color}" opacity=".5"/>`).join('');
    const bits = [[250, 90, 14], [566, 130, 18], [222, 250, 10], [590, 280, 11], [300, 40, 9], [520, 46, 12], [204, 160, 8], [612, 200, 8]].map(([x, y, s], k) => `<path class="bit" style="animation-delay:-${k * 0.7}s" d="M${x} ${y}l${s} ${-s * 0.6}l${s * 0.7} ${s}l${-s} ${s * 0.6}Z" fill="${k % 2 ? '#2a3560' : color}"/>`).join('');
    return `<svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMax slice" class="scene" role="img" aria-label="You stand before a glowing gate with a machine inside">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1226"/><stop offset="1" stop-color="#2d3b70"/></linearGradient><linearGradient id="gate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
<rect width="800" height="520" fill="url(#sky)"/>
<g fill="${color}" opacity=".1"><path d="M400 240L-60 20V130Z M400 240L860 10V140Z M400 240L180 -20H300Z M400 240L520 -20H650Z M400 240L-60 300V400Z M400 240L860 300V420Z"/></g>
${far}${win}${near}
<path d="M396 18L446 52L478 40L500 120L540 176L516 250L534 330L492 400L470 456H330L306 396L268 330L286 250L258 180L302 122L318 44L356 56Z" fill="${INK}"/>
<path d="M398 40L440 72L468 66L484 130L518 180L496 250L512 326L476 392L456 456H344L322 390L290 326L306 250L280 184L318 132L332 68L362 78Z" fill="url(#gate)"/>
<path d="M344 456L322 390L290 326L306 250L280 184L318 132L332 68L350 74L336 140L304 188L326 250L312 324L344 388L366 456Z" fill="#fff" opacity=".45"/>
<svg x="312" y="190" width="176" height="176" viewBox="-4 -6 128 124" class="mach ${tame ? '' : 'wild'}">${BODY[i](tame)}</svg>
<path d="M0 470Q200 436 400 446Q600 436 800 474V520H0Z" fill="#0b0e1c"/><path d="M322 449Q400 440 478 449L560 520H240Z" fill="${color}" opacity=".35"/>
${bits}<g transform="translate(196 262) scale(1.02)">${hero(scarf)}</g></svg>`;
  }

  // A small picture for gate S: some critters in a place.
  function picture(p, w = 150) {
    const bg = { Snow: ['#cfe6f5', '#ffffff'], Swamp: ['#5a7a52', '#34502f'], Cave: ['#4b4460', '#2b2639'] }[p.place];
    const deco = { Snow: '<path d="M10 62L40 18L70 62ZM90 62L128 10L168 62Z" fill="#9fc0d8"/><path d="M31 31L40 18L49 31ZM116 27L128 10L141 27Z" fill="#fff"/>', Swamp: '<path d="M20 0Q30 34 18 70H34Q38 34 34 0ZM140 0Q132 34 146 70H160Q152 34 156 0Z" fill="#34502f"/><ellipse cx="90" cy="92" rx="46" ry="6" fill="#86a86a"/>', Cave: '<path d="M0 0H180L168 26L156 6L138 40L120 6L96 24L78 4L54 36L40 8L20 28L0 6Z" fill="#2b2639"/>' }[p.place];
    const c = { kind: p.kind, hue: p.colour, horns: p.kind === 'Wisp' ? 0.78 : 0.2, size: p.kind === 'Wisp' ? 0.2 : 0.85 };
    const xs = { 1: [60], 2: [28, 92], 3: [0, 60, 120] }[p.count];
    return `<svg viewBox="0 0 180 110" width="${w}" class="pic" role="img" aria-label="${p.count} ${['blue', 'yellow', 'pink'][p.colour]} ${p.kind}${p.count > 1 ? 's' : ''}, ${p.place}"><rect width="180" height="110" fill="${bg[0]}"/>${deco}<path d="M0 72Q90 58 180 72V110H0Z" fill="${bg[1]}"/>${xs.map(x => `<g transform="translate(${x} 38)">${critter(c, 60)}</g>`).join('')}</svg>`;
  }
  const star = on => `<svg viewBox="0 0 24 24" class="star ${on ? 'on' : ''}" aria-hidden="true"><path d="M12 1.5L15 8.6L22.8 9.3L16.9 14.4L18.7 22L12 18L5.3 22L7.1 14.4L1.2 9.3L9 8.6Z"/></svg>`;
  const heart = on => `<svg viewBox="0 0 24 24" class="hp ${on ? 'on' : ''}" aria-hidden="true"><path d="M12 21L2.5 11.5V6L7 2.5L12 6L17 2.5L21.5 6V11.5Z"/></svg>`;
  root.Art = { critter, machine, scene, picture, star, heart };
})(window);
