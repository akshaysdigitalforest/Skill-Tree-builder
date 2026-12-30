/* The teaching films: one for each lesson. Copy one to make a new one. How it works is explained in README.md.
   words: who speaks, and what. | is a short pause, || a longer one; the piece between two pauses is one caption.
   todo(at): what happens. at(line, piece, extra) gives the second at which that piece of that line starts. See teach.js for every action.
   sounds are added by build.js, from the actions. */
const P = 'pyro', B = 'byte';
module.exports = [
  { name: 'teach-2-1', module: 1, title: 'What is a variable?',
    words: [[P, 'Byte, how many points do we have?'], [B, 'Points? | I forgot.'],
      [P, 'Of course you did. || A computer forgets everything, | unless you store it.'], [P, 'Think of a box, | with a name on it. | I put an apple inside.'], [B, 'Snack is apple!'],
      [P, 'That is a variable. | A name, with a value inside.'], [P, 'In Python, we write score equals ten. || The equals sign means, | put this value into this box.'], [P, 'Now print the score.'], [B, 'Ten!'],
      [P, 'We win a gem. | Now store twenty five. || The new value goes in, | and the old one is thrown out.'], [B, 'Goodbye, ten.'],
      [P, 'So why do we need variables? || So your program can remember, | change, | and use a value again and again.']],
    todo: at => [[at(0), 'cam', 'wide'], [at(1) - 0.15, 'cam', 'byte'], [at(1) - 0.15, 'byte', { mood: 'blank', hands: 'think', text: null }], [at(1, 1), 'byte', { mood: 'scared', hands: 'face' }], [at(2) - 0.1, 'cam', 'pyro'], [at(2) - 0.1, 'byte', {}],
      [at(3) - 0.1, 'cam', 'desk'], [at(3), 'box', 'snack', 0], [at(3, 2) + 0.3, 'put', 'apple', 'snack'], [at(4), 'byte', { mood: 'happy', hands: 'up', hop: 1 }], [at(4) - 0.1, 'cam', 'wide'],
      [at(6) - 0.3, 'off', 'snack'], [at(6), 'byte', {}], [at(6), 'cam', 'wide'], [at(6) + 0.8, 'code', 'score = 10'], [at(6) + 0.9, 'box', 'score', 0], [at(6, 2), 'cam', 'desk'], [at(6, 2) + 0.1, 'put', '10', 'score'],
      [at(7) - 0.05, 'cam', 'wide'], [at(7), 'code', 'print(score)'], [at(8) - 0.1, 'code', '10', 'out'], [at(8) - 0.1, 'byte', { mood: 'happy', hands: 'wave' }],
      [at(9) - 0.1, 'clear'], [at(9) - 0.1, 'code', 'score = 10', ''], [at(9, 1), 'code', 'score = 25'], [at(9, 1), 'byte', {}], [at(9, 2) - 0.2, 'cam', 'desk'], [at(9, 2) + 0.1, 'put', '25', 'score'], [at(10) - 0.1, 'cam', 'byte'], [at(10) - 0.1, 'byte', { mood: 'blank', hands: 'wave' }],
      [at(11) - 0.1, 'cam', 'pyro'], [at(11, 1), 'cam', 'wide'], [at(11, 1), 'byte', { mood: 'happy' }], [at(11, 3), 'pyro', { joy: 1 }], [at(11, 3), 'burst', 0, 2.6]] },

  { name: 'teach-2-2', module: 1, title: 'Whole and decimal numbers',
    words: [[P, 'How many apples are on the desk?'], [B, 'Three!'], [P, 'Three is a whole number. | Python calls it an int, | short for integer.'],
      [P, 'And what does one apple cost? | Two and a half coins. || A number with a decimal point | is called a float.'], [B, 'Can I buy half a robot?'], [P, 'No! || Count things with int. | Measure things with float.'],
      [P, 'Not sure which one you have? | Ask type, | and Python will tell you.'], [B, 'It is a float!']],
    todo: at => [[at(0) + 0.1, 'show', 'apple', -0.9, 'a'], [at(0) + 0.35, 'show', 'apple', 0, 'b'], [at(0) + 0.6, 'show', 'apple', 0.9, 'c'], [at(0) + 0.1, 'cam', 'wide'], [at(1), 'byte', { mood: 'happy', hands: 'up', hop: 1 }],
      [at(2) - 0.2, 'off', 'a'], [at(2) - 0.15, 'off', 'b'], [at(2) - 0.1, 'off', 'c'], [at(2) - 0.05, 'byte', {}], [at(2), 'code', 'apples = 3'], [at(2) + 0.1, 'box', 'apples', -1.1], [at(2) + 0.6, 'put', '3', 'apples'], [at(2, 1), 'cam', 'desk'], [at(2, 1) + 0.2, 'tag', 'int', 'apples'],
      [at(3) - 0.05, 'cam', 'wide'], [at(3, 1), 'code', 'price = 2.5'], [at(3) + 0.3, 'box', 'price', 1.1], [at(3, 1) + 0.3, 'put', '2.5', 'price'], [at(3, 2), 'cam', 'desk'], [at(3, 3), 'tag', 'float', 'price'],
      [at(4) - 0.1, 'cam', 'byte'], [at(4) - 0.1, 'byte', { mood: 'wow', hands: 'think', tilt: 0.12 }], [at(5) - 0.1, 'cam', 'pyro'], [at(5) - 0.1, 'byte', {}], [at(5, 1) - 0.05, 'cam', 'desk'],
      [at(6) - 0.05, 'cam', 'wide'], [at(6) - 0.05, 'clear'], [at(6) - 0.05, 'off', 'apples'], [at(6) - 0.05, 'off', 'price'], [at(6) + 0.2, 'show', '2.5', 0], [at(6, 0) + 0.2, 'code', 'price = 2.5'], [at(6, 1), 'code', 'print(type(price))'], [at(6, 2) + 0.4, 'code', "<class 'float'>", 'out'], [at(7), 'byte', { mood: 'happy', hands: 'up', hop: 1 }], [at(7), 'pyro', { joy: 1 }]] },

  { name: 'teach-2-3', module: 1, title: 'Text goes in quotes',
    words: [[P, 'How do we store a word? | We put it inside quotes.'], [P, 'Text is called a string, | or str.'], [P, 'Watch what happens | when I forget the quotes.'], [B, 'Looking for a box named Nyx. || There is no box named Nyx!'],
      [P, 'Without quotes, | Python thinks the word is the name of a box.'], [P, 'One more trap. | This fifteen is a number. | This fifteen is text.'], [B, 'They look like twins!'], [P, 'Look for the quotes. | You can add numbers. | Text, you can only read and join.']],
    todo: at => [[at(0) + 0.1, 'cam', 'wide'], [at(0) + 0.3, 'box', 'name', 0], [at(0, 1), 'code', 'name = "Nyx"'], [at(0, 1) + 0.5, 'put', '"Nyx"', 'name'], [at(1) - 0.05, 'cam', 'desk'], [at(1, 1) - 0.1, 'tag', 'str', 'name'],
      [at(2) - 0.05, 'cam', 'wide'], [at(2) + 0.2, 'clear'], [at(2) + 0.2, 'off', 'name'], [at(2, 1), 'code', 'name = Nyx'], [at(3) - 0.1, 'cam', 'byte'], [at(3) - 0.1, 'byte', { mood: 'blank', hands: 'think', tilt: 0.1 }], [at(3, 1) - 0.1, 'cam', 'wide'], [at(3, 1) - 0.1, 'byte', { mood: 'scared', hands: 'face' }], [at(3, 1), 'code', 'NameError', 'err'], [at(3, 1), 'code', "name 'Nyx' is not defined", 'err'],
      [at(4) - 0.05, 'cam', 'pyro'], [at(4, 1) + 0.2, 'cam', 'wide'], [at(4, 1), 'byte', {}], [at(5) - 0.05, 'clear'], [at(5) - 0.05, 'cam', 'desk'], [at(5, 1) + 0.1, 'show', '15', -1], [at(5, 2) + 0.1, 'show', '"15"', 1], [at(5, 1), 'code', 'a = 15'], [at(5, 2), 'code', 'b = "15"'],
      [at(6) - 0.1, 'cam', 'byte'], [at(6) - 0.1, 'byte', { mood: 'wow', hands: 'out' }], [at(7) - 0.1, 'cam', 'wide'], [at(7) - 0.1, 'byte', {}], [at(7, 1), 'cam', 'desk'], [at(7, 2) + 0.6, 'cam', 'wide'], [at(7, 2) + 0.6, 'byte', { mood: 'happy' }]] },

  { name: 'teach-2-4', module: 1, title: 'True and False',
    words: [[P, 'Some questions have only two answers. | Is the light on? | True. | Is it on now? | False.'], [P, 'This type is called a bool. | It is always True, or False.'], [P, 'Now, look closely. | I write true with a small t.'],
      [B, 'Looking for a box named true. || There is no such box!'], [P, 'To Python, | capital T and small t are different letters.'], [P, 'True, with a capital T, | is a word Python already knows. || With a small t, | it is only a name, | and nobody made that box.'],
      [B, 'So I am not broken?'], [P, 'You are perfect. | Just remember. || Capital letter, | and no quotes.']],
    todo: at => [[at(0) + 0.1, 'cam', 'wide'], [at(0, 1) - 0.3, 'show', 'switch-off', 0, 'sw'], [at(0, 1) + 0.6, 'off', 'sw'], [at(0, 1) + 0.6, 'show', 'switch-on', 0, 's2'], [at(0, 1), 'cam', 'desk'], [at(0, 2), 'code', 'light_on = True'], [at(0, 3) + 0.4, 'off', 's2'], [at(0, 3) + 0.4, 'show', 'switch-off', 0, 's3'], [at(0, 4), 'code', 'light_on = False'],
      [at(1) - 0.05, 'cam', 'wide'], [at(1) - 0.05, 'off', 's3'], [at(1), 'box', 'light_on', 0], [at(1) + 0.3, 'put', 'False', 'light_on'], [at(1, 0) + 0.9, 'tag', 'bool', 'light_on'], [at(1, 1) + 0.3, 'put', 'True', 'light_on'],
      [at(2) - 0.05, 'cam', 'pyro'], [at(2) - 0.05, 'clear'], [at(2) - 0.05, 'off', 'light_on'], [at(2, 1) - 0.05, 'cam', 'wide'], [at(2, 1), 'code', 'light_on = true'], [at(3) - 0.1, 'cam', 'byte'], [at(3) - 0.1, 'byte', { mood: 'blank', hands: 'think', tilt: 0.1 }], [at(3, 1) - 0.1, 'cam', 'wide'], [at(3, 1) - 0.1, 'byte', { mood: 'scared', hands: 'face' }], [at(3, 1), 'code', 'NameError', 'err'], [at(3, 1), 'code', "name 'true' is not defined", 'err'],
      [at(4) - 0.05, 'cam', 'pyro'], [at(4, 1), 'cam', 'desk'], [at(4) - 0.05, 'clear'], [at(4, 1) + 0.2, 'show', 'T', -0.8], [at(4, 1) + 0.9, 'show', 't', 0.8], [at(5) - 0.1, 'off', 'T'], [at(5) - 0.1, 'off', 't'], [at(5) - 0.05, 'cam', 'board'], [at(5), 'code', 'True', 'ok'], [at(5, 2), 'code', 'true', 'no'], [at(4), 'byte', {}],
      [at(6) - 0.1, 'cam', 'byte'], [at(6) - 0.1, 'byte', { mood: 'blank', hands: 'out' }], [at(7) - 0.1, 'cam', 'wide'], [at(7) - 0.1, 'pyro', { joy: 0 }], [at(7), 'byte', { mood: 'happy', hop: 1 }], [at(7, 2) - 0.1, 'cam', 'board'], [at(7, 3), 'code', '"True"', 'no']] },

  { name: 'teach-2-5', module: 1, title: 'Changing the type',
    words: [[P, 'Someone typed their age. | It arrives as text.'], [P, 'Now add one more.'], [B, 'One hundred and fifty one!'], [P, "That's one old student. || With text, | plus means join."],
      [P, 'So first, we change the type. | Int turns text into a whole number.'], [P, 'Now, plus really adds.'], [B, 'Sixteen!'], [P, 'Float gives you a decimal, | and str turns a number back into text. || Three little machines. | You will use them every day.']],
    todo: at => [[at(0) + 0.1, 'cam', 'wide'], [at(0) + 0.2, 'box', 'age', 0], [at(0) + 0.3, 'code', 'age = "15"'], [at(0) + 0.8, 'put', '"15"', 'age'], [at(0, 1), 'cam', 'desk'], [at(0, 1) + 0.4, 'tag', 'str', 'age'],
      [at(1) - 0.1, 'cam', 'wide'], [at(1) - 0.05, 'off', 'age'], [at(1), 'code', 'print(age + "1")'], [at(1), 'show', '"15"', -1, 'p'], [at(1) + 0.5, 'show', '"1"', 0.9, 'q'], [at(2) - 0.5, 'glue', 'p', 'q', '"151"'], [at(2) - 0.05, 'code', '151', 'out'], [at(2) - 0.05, 'byte', { mood: 'wow', hands: 'up' }],
      [at(3) - 0.05, 'cam', 'pyro'], [at(3, 1), 'cam', 'desk'], [at(3), 'byte', {}], [at(4) - 0.05, 'cam', 'wide'], [at(4) - 0.05, 'off', 'sum'], [at(4) - 0.05, 'clear'], [at(4), 'code', 'age = "15"'], [at(4) + 0.2, 'machine', 'int()', 0], [at(4) + 0.5, 'show', '"15"', -1.75, 'r'], [at(4, 1) - 0.05, 'cam', 'desk'], [at(4, 1) + 0.3, 'feed', 'r', '15'], [at(4, 1) + 1.75, 'burst', 1.6, 1.5],
      [at(5) - 0.05, 'cam', 'wide'], [at(5), 'code', 'print(int(age) + 1)'], [at(6) - 0.1, 'code', '16', 'out'], [at(6) - 0.1, 'byte', { mood: 'happy', hands: 'up', hop: 1 }], [at(6), 'pyro', { joy: 1 }],
      [at(7) - 0.1, 'pyro', {}], [at(7) - 0.05, 'clear'], [at(7) - 0.05, 'byte', {}], [at(7) - 0.05, 'cam', 'board'], [at(7), 'code', 'float("2.5")  # 2.5'], [at(7, 1), 'code', 'str(7)  # "7"'], [at(7, 2), 'cam', 'wide'], [at(7, 3), 'byte', { mood: 'happy', hands: 'wave' }], [at(7, 3), 'pyro', { joy: 1 }]] },
];
