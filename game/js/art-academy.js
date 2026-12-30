/* Drawings for the Python Academy: Pyro the guide and the module badges. */
(function (root) {
  const INK = '#0b0e1c';
  // Pyro: a small golden python who grew up in a library.
  const pyro = (px = 120, mood = '') => `<svg viewBox="-4 -6 128 124" width="${px}" height="${px}" class="pyro ${mood}" aria-hidden="true">
<path d="M8 96Q8 80 34 78H92Q114 80 114 96Q114 112 60 112Q8 112 8 96Z" fill="#d99a16"/><path d="M60 78H92Q114 80 114 96Q114 112 60 112Z" fill="#a86f0b"/>
<path d="M20 78Q20 64 42 62H84Q102 64 102 78Q102 91 60 91Q20 91 20 78Z" fill="#ffcf4a"/><path d="M62 62H84Q102 64 102 78Q102 91 60 91Q78 78 62 62Z" fill="#d99a16"/>
<path d="M28 80l8 6h-14ZM46 84l8 6h-15ZM66 84l8 6h-15ZM20 98l9 7h-16ZM42 101l9 8h-17ZM66 101l9 8h-17Z" fill="#fff3c4" opacity=".75"/>
<path d="M106 92Q124 86 118 70Q132 92 108 104Z" fill="#a86f0b"/>
<g class="pyro-head"><path d="M46 70Q38 52 48 40H74Q84 54 74 70Q60 78 46 70Z" fill="#ffcf4a"/><path d="M62 40H74Q84 54 74 70Q68 74 62 74Q72 56 62 40Z" fill="#d99a16"/>
<path d="M26 26L38 6H82L96 26L88 46L60 54L32 46Z" fill="#ffdf7c"/><path d="M60 6H82L96 26L88 46L60 54Z" fill="#f0b428"/><path d="M38 6L46 -5L54 6L60 -6L67 6L76 -5L82 6Z" fill="#ff5c46"/>
<circle cx="45" cy="26" r="12" fill="#fff"/><circle cx="77" cy="26" r="12" fill="#fff"/><g class="pyro-eye"><circle cx="47" cy="27" r="6" fill="${INK}"/><circle cx="75" cy="27" r="6" fill="${INK}"/></g>
<circle cx="77" cy="26" r="14" fill="none" stroke="#8a4a10" stroke-width="3.5"/><path d="M90 31Q98 44 92 60" fill="none" stroke="#8a4a10" stroke-width="2.5"/>
<path d="M50 43Q60 50 71 43" fill="none" stroke="#8a4a10" stroke-width="3.5" stroke-linecap="round"/><path class="pyro-tongue" d="M60 47V58L55 64M60 58L65 64" fill="none" stroke="#ff5c46" stroke-width="3" stroke-linecap="round"/></g></svg>`;

  const line = (d, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="square"/>`;
  const ICONS = {
    speech: `<path d="M28 36H92V78H62L46 94V78H28Z" fill="${INK}"/><path d="M40 49L50 57L40 65" fill="none" stroke="#ffd24a" stroke-width="6"/><path d="M56 66H76" stroke="#ffd24a" stroke-width="6"/>`,
    boxes: `<path d="M44 30H76V56H44Z" fill="${INK}"/><path d="M26 60H57V88H26ZM63 60H94V88H63Z" fill="${INK}"/><path d="M53 43H67M35 74H48M72 74H85" stroke="#fff" stroke-width="5"/>`,
    gauge: `${line('M34 46H54M44 36V56M66 46H86')}${line('M37 68L51 82M51 68L37 82M66 75H86')}<circle cx="76" cy="64" r="4.5" fill="${INK}"/><circle cx="76" cy="86" r="4.5" fill="${INK}"/>`,
    quotes: `<path d="M28 62V44L40 32H52V46H44V50H56V74H28ZM64 62V44L76 32H88V46H80V50H92V74H64Z" fill="${INK}"/><path d="M34 86H86" stroke="${INK}" stroke-width="6"/>`,
    fork: `${line('M60 94V68L38 48V36M60 68L82 48V36', 9)}<path d="M26 42L38 24L50 42ZM70 42L82 24L94 42Z" fill="${INK}"/>`,
    loop: `<path d="M60 30A30 30 0 1 1 32 50" fill="none" stroke="${INK}" stroke-width="10"/><path d="M20 58L30 34L48 52Z" fill="${INK}"/><path d="M60 46V62L72 70" fill="none" stroke="${INK}" stroke-width="6"/>`,
    shelf: `<path d="M44 30H30V90H44M76 30H90V90H76" fill="none" stroke="${INK}" stroke-width="8"/><path d="M42 40H78V51H42ZM42 55H78V66H42ZM42 70H78V81H42Z" fill="${INK}"/>`,
    key: `<path d="M44 34A17 17 0 1 1 43.9 34ZM44 44A7 7 0 1 0 44.1 44Z" fill="${INK}" fill-rule="evenodd"/><path d="M54 60L88 88M76 78L84 68M86 87L94 77" stroke="${INK}" stroke-width="8" fill="none"/>`,
    wand: `<path d="M32 92L66 54" stroke="${INK}" stroke-width="10"/><path d="M74 22L80 38L97 40L84 51L88 67L74 58L60 67L64 51L51 40L68 38Z" fill="${INK}"/><path d="M34 40L38 48L46 50L38 53L34 61L30 53L22 50L30 48Z" fill="${INK}"/>`,
    blueprint: `<path d="M60 26L90 42V76L60 94L30 76V42Z" fill="${INK}"/><path d="M60 38L79 48L60 59L41 48ZM41 57L55 65V81L41 73ZM79 57L65 65V81L79 73Z" fill="#c9d4ff"/>`,
    bug: `<path d="M44 46Q60 34 76 46V74Q60 98 44 74Z" fill="${INK}"/><path d="M48 40Q60 22 72 40ZM40 52L26 44M40 64H24M42 76L28 86M80 52L94 44M80 64H96M78 76L92 86" fill="${INK}" stroke="${INK}" stroke-width="6"/><path d="M60 46V88" stroke="#ff8f7d" stroke-width="4"/>`,
  };
  // A module badge. Until it is earned, only its outline shows.
  function badge(m, got = true, px = 96) {
    const [c, d] = got ? [m.color, m.dark] : ['#2c3765', '#232c52'];
    return `<svg viewBox="0 0 120 128" width="${px}" height="${px * 128 / 120}" class="badge ${got ? 'got' : ''}" aria-hidden="true"><path d="M60 0L114 22V78L60 128L6 78V22Z" fill="${got ? '#ffd24a' : '#46548a'}"/><path d="M60 0L114 22V78L60 128Z" fill="${got ? '#d99a16' : '#3a4677'}"/><path d="M60 9L106 28V74L60 116L14 74V28Z" fill="${c}"/><path d="M60 9L106 28V74L60 116Z" fill="${d}" opacity="${got ? 0.38 : 1}"/><g ${got ? '' : 'opacity=".45"'}>${ICONS[m.icon]}</g>${got ? '<path class="shine" d="M20 30L44 20L30 88L20 78Z" fill="#fff" opacity=".35"/>' : ''}</svg>`;
  }
  Object.assign(root.Art, { pyro, badge });
})(window);
