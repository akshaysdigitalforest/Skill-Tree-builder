/* Part 3, many AIs: the data and rules behind choosing, combining and equipping AIs. No screen code. */
(function (root) {
  // name, what goes in, what comes out
  const TYPES = {
    lang: ['Language model', 'text', 'text'], vision: ['Vision model', 'image', 'label'], draw: ['Image generator', 'text', 'image'],
    speech: ['Speech recogniser', 'audio', 'text'], rec: ['Recommender', 'past choices', 'suggestions'], fore: ['Forecaster', 'past numbers', 'next number'],
  };
  const JOBS = [
    ['Turn a recorded lecture into written notes.', 'speech', 'Sound goes in and words come out.'],
    ['Explain photosynthesis in simpler words.', 'lang', 'Text goes in and new text comes out.'],
    ['Say if a leaf in a photo is healthy or sick.', 'vision', 'A picture goes in and a label comes out.'],
    ['Make a poster picture from a description.', 'draw', 'Words go in and a new picture comes out.'],
    ['Pick which song to play next for you.', 'rec', 'It compares your past choices with those of similar listeners.'],
    ["Estimate tomorrow's power use from past days.", 'fore', 'Past numbers go in and the next number comes out.'],
    ['Find the number plate in a traffic photo.', 'vision', 'It looks for something inside a picture.'],
    ['Translate a letter from Hindi to English.', 'lang', 'Text in one language goes in and text in another comes out.'],
    ['Write captions while someone is talking.', 'speech', 'Live sound goes in and words come out.'],
    ['Suggest videos based on what you watched.', 'rec', 'Your history goes in and suggestions come out.'],
  ];
  // 0 plain code, 1 small trained model, 2 language model
  const TOOLS = ['Plain Python code', 'Small trained model', 'Language model'];
  const FITS = [
    ['Add up the marks of 10,000 students.', 0, 'The rule is exact. Code is right every time, and nearly free.'],
    ['Decide if an email is spam, a million times a day.', 1, 'There are plenty of labelled examples, and it must be fast and cheap.'],
    ['Chat with a student about why their essay is weak.', 2, 'Open-ended language needs a model that can read and write it.'],
    ['Check that a password has at least 12 characters.', 0, 'One if statement does it. Never send a password to a chatbot.'],
    ['Predict rainfall from 20 years of weather tables.', 1, 'It is a number pattern in a table, which small models handle well.'],
    ['Summarise a 40-page report in five lines.', 2, 'It must understand and rewrite long text. You still check the result.'],
    ['Sort a class list by surname.', 0, 'Sorting is a solved problem. No learning is needed.'],
  ];
  // The market: cover every need without going over budget.
  const NEEDS = ['Read photos of notes', 'Understand voice questions', 'Answer questions in text', 'Add up marks exactly', 'Suggest the next exercise'];
  const MARKET = [
    ['Vision model', 3, [0]], ['Speech recogniser', 3, [1]], ['Language model', 4, [2]], ['Multimodal model', 8, [0, 1, 2]],
    ['Plain Python code', 1, [3]], ['Recommender', 2, [4]], ['Image generator', 4, []],
  ];
  const BUDGET = 11;
  const market = picks => ({ cost: picks.reduce((s, i) => s + MARKET[i][1], 0), missing: NEEDS.filter((_, n) => !picks.some(i => MARKET[i][2].includes(n))) });

  // Chains: every block takes one kind of thing and gives another.
  const BLOCKS = {
    stt: ['Speech to text', 'audio, Hindi', 'text, Hindi'], tr: ['Translate', 'text, Hindi', 'text, English'], ocr: ['Read text in image', 'image', 'text, Hindi'],
    tts: ['Text to speech', 'text, English', 'audio, English'], cap: ['Describe image', 'image', 'text, English'], gen: ['Draw image', 'text, English', 'image'], sum: ['Shorten', 'text, English', 'text, English, short'],
  };
  const CHAINS = [
    { from: 'audio, Hindi', to: 'text, English, short', story: 'Turn a long Hindi voice note into a short English text.', blocks: ['stt', 'tr', 'sum', 'tts', 'gen', 'ocr'] },
    { from: 'image', to: 'audio, English', story: 'Read a Hindi street sign out loud in English. It must say what the sign says, not what it looks like.', blocks: ['ocr', 'tr', 'tts', 'cap', 'stt', 'gen'], needs: 'ocr' },
  ];
  function chain(c, ids) {
    let now = c.from;
    const steps = [];
    for (const id of ids) {
      const ok = BLOCKS[id][1] === now;
      steps.push({ id, got: now, ok });
      if (!ok) return { ok: false, steps, why: `${BLOCKS[id][0]} needs ${BLOCKS[id][1]}. It was handed ${now}.` };
      now = BLOCKS[id][2];
    }
    if (now !== c.to) return { ok: false, steps, why: `The chain ends with ${now}. You need ${c.to}.` };
    if (c.needs && !ids.includes(c.needs)) return { ok: false, steps, why: 'It described the sign: "a blue board on a pole". Nobody learned what is written on it.' };
    return { ok: true, steps };
  }
  // The boss chain: [seconds, share right] for the fast and the careful version of each step.
  const STAGES = [['Speech to text', [1, 0.8], [5, 0.97]], ['Translate', [1, 0.94], [5, 0.98]], ['Text to speech', [1, 0.97], [5, 0.99]]];
  const LIMIT = { time: 8, right: 0.85 };
  const relay = careful => STAGES.reduce((a, s, i) => { const [t, r] = s[careful[i] ? 2 : 1]; return { time: a.time + t, right: a.right * r }; }, { time: 0, right: 1 });

  // The agent's kit: needed, harmless or dangerous.
  const KIT = [
    ['Read the calendar', 'need'], ['Use a calculator', 'need'], ['Message the class', 'need'], ['Search the web', 'ok'],
    ['Delete files', 'risk'], ['Spend money', 'risk'], ['Read private chats', 'risk'],
  ];
  const kit = picks => ({ missing: KIT.filter((k, i) => k[1] === 'need' && !picks.includes(i)).map(k => k[0]), risky: KIT.filter((k, i) => k[1] === 'risk' && picks.includes(i)).map(k => k[0]) });

  const api = { TYPES, JOBS, TOOLS, FITS, NEEDS, MARKET, BUDGET, market, BLOCKS, CHAINS, chain, STAGES, LIMIT, relay, KIT, kit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Many = api;
})(typeof window !== 'undefined' ? window : globalThis);
