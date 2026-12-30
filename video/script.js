/* Who says what, in every film. Start here to change the words.
   A line is [who, words]. | is a short pause and || a longer one; the piece between two pauses is one caption. A shot is { id, lines, pre, post, sfx }.
   pre/post = quiet time before and after the lines. sfx(L, d) = sounds, timed from the lines: L[i] = { a: start, b: end, p: [start of each piece] }, d = length of the shot. */
const N = 'system', P = 'pyro', B = 'byte';
const CAST = {
  system: { name: 'The System', color: '#8fdcff' },
  pyro: { name: 'Pyro', color: '#ffd24a' },
  byte: { name: 'Byte', color: '#a9ccff' },
};
const welcome = { name: 'welcome', shots: [
  { id: 'arrive', pre: 1.6, post: 0.5, lines: [[N, 'Welcome, hunter. || The first gate has opened.']], sfx: (L, d) => [[0.1, 'wind'], [0.5, 'step'], [1.05, 'step'], [1.6, 'step'], [2.15, 'step'], [2.7, 'step'], [d - 1.1, 'rise']] },
  { id: 'drop', pre: 0.9, post: 0.25, lines: [[B, 'Error! | I do not understand you!']], sfx: L => [[0.55, 'boom'], [L[0].a, 'alarm']] },
  { id: 'byte', pre: 0.2, post: 0.4, lines: [[N, 'This is Byte. | It is fast. | It is strong. || And it has no idea what you are saying.']], sfx: L => [[L[0].a + 1.2, 'whoosh'], [L[0].a + 2.2, 'thud']] },
  { id: 'pyro', pre: 0.75, post: 0.35, lines: [[P, "Hi! | Don't panic! || It doesn't speak Hindi. | It doesn't speak English. || But it does speak Python!"]], sfx: L => [[0.3, 'pop'], [L[0].b - 0.7, 'sparkle']] },
  { id: 'joke', pre: 0.15, post: 0.7, lines: [[P, "And no, it's not named after me. | It's named after a comedy show."], [P, "I'm fine. || It's fine."]], sfx: () => [] },
  { id: 'code', pre: 0.3, post: 1.3, lines: [[P, 'Now watch. | You write one line.'], [B, 'Hello, hunter!'], [P, 'And the machine does it!']], gaps: [2.7, 0.35], sfx: L => [...Array.from({ length: 15 }, (_, i) => [L[0].b + 0.15 + i * 0.085, 'key']), [L[0].b + 1.6, 'whoosh'], [L[0].b + 2.2, 'happy']] },
  { id: 'uses', pre: 0.4, post: 0.7, lines: [[N, 'People use Python to build websites, and games. | To study the stars. | And to teach machines how to learn.']], sfx: (L, d) => [[0.2, 'rise'], [d * 0.2, 'whoosh'], [d * 0.43, 'whoosh'], [d * 0.68, 'whoosh']] },
  { id: 'climb', pre: 0.3, post: 0.5, lines: [[N, 'Eleven modules stand between you and the next rank. || Learn. | Practise. | Pass the exam. | Earn the badge.']], sfx: (L, d) => Array.from({ length: 11 }, (_, i) => [0.35 + i * (d - 1.6) / 11, 'chime']) },
  { id: 'ready', pre: 0.25, post: 2.1, lines: [[P, "Ready? | Your first word, is print. || Let's go, hunter!"]], sfx: L => [[L[0].b + 0.15, 'boom'], [L[0].b + 0.3, 'sparkle']] },
] };

const talk = (id, title, lines, sfx) => ({ id, title, lines, sfx });
const IDEAS = [
  talk('boxes', 'Variables and data types', [[P, 'Imagine a box with a name on it. | Put a value in, and Python remembers it. | Words. | Numbers. | True or false. || Every value has a type.'], [B, 'I like boxes. || I am a box.']], L => [[L[0].a + 0.9, 'pop'], [L[0].a + 2.6, 'thud'], [L[0].a + 4.7, 'thud'], [L[0].a + 5.4, 'thud']]),
  talk('coins', 'Numbers and maths', [[P, 'Seventeen coins. | Five hunters. || How do we share them?'], [B, 'Fight?'], [P, 'No! | We divide. | Three each, and two left over. | Python gives you both answers.']], L => [[0.5, 'coin'], [0.8, 'coin'], [1.1, 'coin'], [L[2].a + 1.1, 'whoosh'], [L[2].a + 2, 'coin']]),
  talk('letters', 'Strings', [[P, 'This is text. | To Python, it is a row of letters. | You can make it loud. | Cut out a piece. | Even flip it around!'], [B, 'Whoa!']], L => [[0.4, 'pop'], [L[0].a + (L[0].b - L[0].a) * 0.46, 'thud'], [L[0].a + (L[0].b - L[0].a) * 0.66, 'whoosh'], [L[0].a + (L[0].b - L[0].a) * 0.86, 'whoosh']]),
  talk('fork', 'Making decisions', [[P, 'A fork in the road. | If the bridge is safe, go left. | Otherwise, go right. || Your program makes choices like this all the time.'], [B, 'What if I choose wrong?'], [P, 'Then you fix the question!']], L => [[L[0].a + 1.4, 'pop'], [L[0].a + 3.5, 'pop']]),
  talk('steps', 'Loops', [[B, 'One step. | Two steps. | Three steps. || Do I have to write all of them?'], [P, 'Nope! | Write it once, and loop it. | It can run a thousand times, and it never gets tired.']], (L, d) => [...[0.1, 1, 1.9].map(x => [L[0].a + x, 'step']), ...Array.from({ length: 12 }, (_, i) => [L[1].a + 1.6 + i * 0.32, 'step']).filter(x => x[0] < d)]),
  talk('bag', 'Lists and tuples', [[P, 'One shelf, many things, and every one has a number. || But careful! | Python starts counting at zero.'], [B, 'Zero? | Who starts at zero?'], [P, 'Computers. | Every single time.']], L => [[0.5, 'thud'], [0.8, 'thud'], [1.1, 'thud'], [1.4, 'thud'], [L[0].b - 1, 'chime']]),
  talk('lockers', 'Dictionaries and sets', [[P, "In a dictionary, you don't ask for number three. | You ask by name. || Gold, please!"], [B, 'Two hundred and fifty.'], [P, 'See? | Fast and simple.']], L => [[0.4, 'pop'], [L[1].a - 0.2, 'thud'], [L[1].a, 'coin']]),
  talk('spell', 'Functions', [[P, 'A function is a spell you write yourself. | Give it a name. | Say what it does. | Then cast it whenever you like.'], [B, 'Fireball!'], [P, 'Indoors? || Really?']], L => [[L[0].a + 2.6, 'sparkle'], [L[1].a + 0.35, 'whoosh'], [L[1].a + 0.9, 'boom']]),
  talk('army', 'Classes and objects', [[P, 'This is a class. | It is a blueprint. | Build one from it. | Or two. | Or a whole army! || Each one is called an object.'], [B, 'There are so many of me.']], L => [[0.4, 'rise'], ...[0.45, 0.56, 0.68, 0.71, 0.74, 0.77].map(k => [L[0].a + (L[0].b - L[0].a) * k, 'pop'])]),
  talk('bug', 'Errors and debugging', [[B, 'Red text! | We are doomed!'], [P, 'Relax. || Red text is a clue. | It tells you what broke, and where. | Read it. | Find the bug. | Fix it!'], [B, 'We are not doomed.']], L => [[0.3, 'alarm'], [L[1].b - 0.45, 'boom'], [L[1].b - 0.1, 'happy']]),
];
const BADGES = ['Memory Keeper', 'Number Smith', 'Word Weaver', 'Path Chooser', 'Time Bender', 'Pack Leader', 'Vault Master', 'Spell Maker', 'World Builder', 'Bug Slayer'];
const NUM = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
const modules = IDEAS.map((s, i) => ({ name: `module-${i + 2}`, module: i + 1, shots: [
  { id: 'title', title: s.title, num: i + 2, pre: 0.35, post: 0.35, lines: [[N, `Module ${NUM[i]}. ${s.title}.`]], sfx: () => [[0.15, 'boom'], [0.3, 'sparkle']] },
  { id: s.id, pre: 0.5, post: 0.5, lines: s.lines, sfx: s.sfx },
  { id: 'badge', title: BADGES[i], pre: 0.35, post: 0.9, lines: [[N, `Pass the exam, and become a ${BADGES[i]}.`]], sfx: () => [[0.1, 'rise'], [0.7, 'sparkle']] },
] }));
module.exports = { CAST, films: [welcome, ...modules] };
