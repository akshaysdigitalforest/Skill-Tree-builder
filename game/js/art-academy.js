/* Drawings for the Python Academy: Pyro the guide and the module badges. */
(function (root) {
  const INK = '#0b0e1c';
  // Pyro: a green python who grew up in a library. The pictures come from the same 3D model as the films (video/portrait.js).
  const pyro = (px = 120, mood = '') => `<img src="media/pyro${mood ? '-' + mood : ''}.webp" width="${px}" height="${px}" class="pyro" alt="">`;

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
