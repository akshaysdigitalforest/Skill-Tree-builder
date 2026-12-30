/* The Python Academy: 11 modules. Each has short lessons (learn, then practise) and an exam that earns a badge.
   Edit wording and questions here. The tests run every piece of code in this file, also in real Python.

   A lesson is  { name, say, teach, code, tries: [[button, code]...], task }
   teach is optional: [[heading, one or two short sentences, example, 'wrong' if the example is a mistake]...]. With it, the lesson starts with its film,
   media/teach-<module>-<lesson>.mp4 (counting from 1), and these key points. The films are made in video/.
   A task is one of
     out(lesson, code, wrong answers)                what does this print? The right answer is worked out by running it
     pick(lesson, question, options, right, why)     choose one
     fill(lesson, ask, code with ___, tiles, answer) put tiles in the blanks
     write(lesson, ask, start, answer, rule?)        type it. rule: [pattern the code must contain, message]
   The number in front is the lesson it belongs to, so a missed exam question can point back to it. */
(function (root) {
  const out = (l, code, wrong) => ({ l, q: 'out', code, wrong });
  const pick = (l, ask, opts, right, why) => ({ l, q: 'pick', ask, opts, right, why });
  const fill = (l, ask, code, tiles, sol) => ({ l, q: 'fill', ask, code, tiles, sol });
  const write = (l, ask, start, answer, must) => ({ l, q: 'write', ask, start, answer, must });

  const MODULES = [
    { name: 'Welcome to Python', badge: 'First Word', icon: 'speech', color: '#ffd24a', dark: '#b97d0a',
      pitch: 'Meet the language that machines understand.',
      lessons: [
        { name: 'Your first word', say: 'Python is a language. You use English or Hindi to talk to people, and Python to talk to a computer. The first word to learn is print. It shows something on the screen. Text goes inside quotes.',
          code: 'print("Hello, Python!")', tries: [['Say something else', 'print("I am Rank E, for now")'], ['Print a number', 'print(100)']],
          task: fill(0, 'Make the machine say: I am ready', '___("I am ready")', ['print', 'Print', 'say', 'show'], ['print']) },
        { name: 'One line at a time', say: 'A program is a list of instructions. Python starts at the top, finishes one line, then moves to the next. If you change the order of the lines, you change what happens.',
          code: 'print("Open the gate")\nprint("Walk in")\nprint("Close the gate")', tries: [['Swap two lines', 'print("Close the gate")\nprint("Walk in")\nprint("Open the gate")']],
          task: fill(1, 'Count down 3, 2, 1, Go!', 'print("3")\n___\n___\nprint("Go!")', ['print("1")', 'print("2")', 'print("4")'], ['print("2")', 'print("1")']) },
        { name: 'Notes to yourself', say: 'Python ignores everything after a # sign. These notes are called comments. Programmers use them to explain what the code is for.',
          code: '# This line is for people, not for Python\nprint("Hunter")  # so is this part', tries: [['Hide a line', 'print("You can see me")\n# print("You cannot see me")']],
          task: out(2, 'print("A")\n# print("B")\nprint("C")', ['A\nB\nC', 'A', 'B']) },
        { name: 'What is it for?', say: 'People use Python to build websites, study data, automate boring work and train AI. This program finds the average of three marks. You do not need to know every word yet. Change a mark and run it again.',
          code: 'marks = [72, 85, 91]\nprint("Average:", sum(marks) / len(marks))', tries: [['Add two more marks', 'marks = [72, 85, 91, 64, 98]\nprint("Average:", sum(marks) / len(marks))']],
          task: pick(3, 'Which of these can people build with Python?', ['Websites', 'AI models', 'Programs that sort thousands of files', 'All of these'], 3, 'Python is a general-purpose language, so it is used for all of them.') }],
      exam: [
        out(1, 'print("Learn")\nprint("Level up")', ['Level up\nLearn', 'Learn Level up', 'print("Learn")']),
        pick(0, 'What does print do?', ['Sends the page to a paper printer', 'Shows something on the screen', 'Saves the program'], 1, 'It writes to the screen. No paper is involved.'),
        fill(0, 'Print the word: Python', 'print(___)', ['"Python"', 'Python', '#Python'], ['"Python"']),
        pick(2, 'What does Python do with a line that starts with #?', ['Prints it', 'Runs it twice', 'Ignores it'], 2, 'It is a comment, a note for people.'),
        write(1, 'Print two lines: Welcome, then hunter.', '', 'print("Welcome")\nprint("hunter")')] },

    { name: 'Variables and data types', badge: 'Memory Keeper', icon: 'boxes', color: '#a9ccff', dark: '#345cab',
      pitch: 'Give things a name, and know what kind of thing they are.',
      lessons: [
        { name: 'Variables', say: 'A variable is a name for a value. The = sign means "store this under that name". When you store something new, the old value is gone.',
          teach: [['A box with a name', 'A variable keeps a value for you, under a name you choose.', 'score = 10'], ['= means "store"', 'It does not mean "is equal to". Python takes the value on the right and puts it into the name on the left.', 'score = 25'], ['Why use one?', 'So the program can remember a value, change it, and use it again as often as it likes.', 'print(score)']],
          code: 'hero = "Nyx"\nhp = 100\nhp = 80\nprint(hero, hp)', tries: [['Store it again', 'hp = 100\nhp = hp + 50\nprint(hp)']],
          task: out(0, 'coins = 5\ncoins = 9\nprint(coins)', ['5', '14', '5\n9']) },
        { name: 'Whole and decimal numbers', say: 'A whole number is an int, short for integer. A number with a decimal point is a float. Neither one has quotes.',
          teach: [['int counts things', 'Whole numbers, like 3 apples or 40 students.', 'apples = 3'], ['float measures things', 'Numbers with a decimal point, like a price or a height.', 'price = 2.5'], ['Not sure? Ask type()', 'It tells you what kind of value you have.', 'print(type(price))']],
          code: 'level = 3\nspeed = 2.5\nprint(type(level))\nprint(type(speed))', tries: [['Mix them', 'level = 3\nspeed = 2.5\nprint(level + speed)\nprint(type(level + speed))']],
          task: pick(1, 'Which of these is a float?', ['7', '"7.0"', '7.0'], 2, '7.0 has a decimal point and no quotes. "7.0" is text.') },
        { name: 'Text goes in quotes', say: 'Text is called a string, or str. It always lives in quotes. Without quotes, Python thinks the word is the name of a variable.',
          teach: [['Quotes make it text', 'Anything inside quotes is a string, or str. Even a number.', 'name = "Nyx"'], ['No quotes means a name', 'Python goes looking for a variable called Nyx. If you never made one, you get a NameError.', 'name = Nyx', 'wrong'], ['"15" is not 15', 'You can do sums with 15. "15" is only two characters that look like a number.', 'age = "15"']],
          code: 'name = "Orin"\nprint(name)\nprint(type(name))\nprint(type("15"))\nprint(type(15))', tries: [['Forget the quotes', 'name = Orin\nprint(name)'], ['Join two texts', 'first = "Shadow"\nsecond = "Hunter"\nprint(first + " " + second)']],
          task: fill(2, 'Store the word Byte in robot, then print it.', 'robot = ___\nprint(___)', ['"Byte"', 'Byte', 'robot', 'byte'], ['"Byte"', 'robot']) },
        { name: 'True and False', say: 'A bool has only two values, True and False. Both start with a capital letter and have no quotes. Python cares about capitals, so true is just a name it does not know.',
          teach: [['Only two values', 'A bool answers a yes or no question. Is the gate open? Is the hero alive?', 'gate_open = True'], ['Why not true?', 'To Python, T and t are different letters. True is a word it knows. true is only a name, and nobody made a variable called true.', 'gate_open = true', 'wrong'], ['No quotes', '"True" in quotes is text. Python will not treat it as a yes or no.', 'print(type("True"))']],
          code: 'light_on = True\nprint(light_on)\nprint(type(light_on))\nprint(5 > 3)', tries: [['Use a small t', 'light_on = true\nprint(light_on)'], ['Put it in quotes', 'a = "True"\nb = True\nprint(type(a))\nprint(type(b))'], ['Capitals in names', 'score = 10\nScore = 99\nprint(score)\nprint(Score)']],
          task: fill(3, 'The gate is open. Store that as a bool.', 'is_open = ___\nprint(type(is_open))\nprint(is_open)', ['True', 'true', '"True"', 'TRUE'], ['True']) },
        { name: 'Changing the type', say: 'Data often arrives as text. int() turns it into a whole number, float() into a decimal and str() into text. With text, + joins. With numbers, + adds.',
          teach: [['Plus has two jobs', 'With text, + joins. With numbers, + adds.', '"15" + "1"  # "151"'], ['int() makes a whole number', 'Put the text inside the brackets and a number comes out.', 'int("15") + 1  # 16'], ['float() and str()', 'float() makes a decimal number. str() turns a number back into text.', 'str(7)  # "7"']],
          code: 'age = "15"\nprint(age + "1")\nprint(int(age) + 1)', tries: [['Number into text', 'level = 7\nprint("Level " + str(level))'], ['Cut the decimals', 'print(int(9.99))']],
          task: fill(4, 'The score is text. Add 10 to it and print 50.', 'score = "40"\nprint(___(score) + ___)', ['int', 'str', '10', '"10"'], ['int', '10']) }],
      exam: [
        out(0, 'x = 4\ny = x\nx = 10\nprint(y)', ['10', '14', 'x']),
        pick(0, 'Why do programs use variables?', ['To keep a value and use it again later', 'To make the program run faster', 'Because print() only works with variables'], 0, 'A variable remembers a value for you, under a name you choose.'),
        out(4, 'print("2" + "3")', ['5', '2 + 3', '"23"']),
        pick(2, 'What type is "False"?', ['bool', 'str', 'int'], 1, 'It is in quotes, so it is text.'),
        pick(3, 'You write alive = true and get a NameError. Why?', ['A bool must be in quotes', 'Python looks for a variable named true and finds none', 'alive is not allowed as a name'], 1, 'Python knows True with a capital T. With a small t it is only a name, and nobody made it.'),
        fill(1, 'Print the type of a decimal number.', 'print(___(___))', ['type', 'print', '3', '3.0'], ['type', '3.0']),
        write(4, 'price is text. Turn it into a whole number, double it, and print the result.', 'price = "25"\n', 'price = "25"\nprint(int(price) * 2)', ['int\\s*\\(', 'Use int() to turn the text into a number.'])] },

    { name: 'Numbers and maths', badge: 'Number Smith', icon: 'gauge', color: '#8ff0d8', dark: '#2b8f7d',
      pitch: 'Make Python do the sums, exactly.',
      lessons: [
        { name: 'The four basics', say: 'Use +, -, * for times and / for divide. Dividing with / always gives a float, even when the answer is whole.',
          code: 'print(7 + 3)\nprint(7 * 3)\nprint(12 / 4)', tries: [['Divide unevenly', 'print(7 / 2)'], ['Divide by zero', 'print(7 / 0)']],
          task: out(0, 'print(10 / 5)', ['2', '5', '10 / 5']) },
        { name: 'Sharing and leftovers', say: 'With // you divide and throw away the part after the point. With % you get what is left over. If a number % 2 is 0, the number is even.',
          code: 'coins = 17\nprint(coins // 5)\nprint(coins % 5)', tries: [['Even or odd', 'print(8 % 2)\nprint(9 % 2)'], ['Minutes to hours', 'm = 135\nprint(m // 60, "hours", m % 60, "minutes")']],
          task: fill(1, '20 potions, 6 hunters. Print how many each gets, then how many are left.', 'potions = 20\nprint(potions ___ 6)\nprint(potions ___ 6)', ['//', '%', '/', '*'], ['//', '%']) },
        { name: 'Which goes first', say: 'Brackets go first, then ** for powers, then * and /, then + and -. When in doubt, add brackets.',
          code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(2 ** 5)', tries: [['Average of two', 'print(80 + 90 / 2)\nprint((80 + 90) / 2)']],
          task: out(2, 'print(10 - 2 * 3)', ['24', '4.0', '2']) },
        { name: 'Update and round', say: 'hp -= 20 is short for hp = hp - 20. There are also += and *=. round(x, 2) keeps two decimal places.',
          code: 'hp = 100\nhp -= 20\nhp += 5\nprint(hp)\nprint(round(3.14159, 2))', tries: [['Double it', 'xp = 50\nxp *= 2\nprint(xp)']],
          task: write(3, 'Start from xp = 40. Add 25 using +=, then print xp.', 'xp = 40\n', 'xp = 40\nxp += 25\nprint(xp)', ['\\+=', 'Use += to add to xp.']) }],
      exam: [
        out(1, 'print(23 % 10)', ['2', '2.3', '13']),
        out(2, 'print((4 + 2) * 2 ** 2)', ['144', '16', '12']),
        out(0, 'print(9 / 3)', ['3', '9 / 3', '0']),
        fill(3, 'Print the price with one decimal place: 12.3', 'price = 12.345\nprint(___(price, ___))', ['round', 'int', '1', '2', '3'], ['round', '1']),
        write(1, 'seconds is 200. Print the full minutes, then the seconds left over, on two lines.', 'seconds = 200\n', 'seconds = 200\nprint(seconds // 60)\nprint(seconds % 60)', ['%', 'Use % to get the seconds left over.'])] },

    { name: 'Strings', badge: 'Word Weaver', icon: 'quotes', color: '#ffb9ae', dark: '#b8433a',
      pitch: 'Cut, clean, join and reshape text.',
      lessons: [
        { name: 'Text is a row of letters', say: 'A string is a row of characters. len() counts them, and spaces count too. + joins strings and * repeats them.',
          code: 'word = "gate"\nprint(len(word))\nprint(word + "way")\nprint(word * 3)', tries: [['Count a space', 'print(len("two words"))']],
          task: out(0, 'print(len("AI bot"))', ['5', '2', '7']) },
        { name: 'upper, lower, title', say: 'Strings come with built-in tools called methods. Write a dot, the name and brackets. They hand you a new string. The old one does not change.',
          code: 'name = "nyx The HUNTER"\nprint(name.upper())\nprint(name.lower())\nprint(name.title())\nprint(name)', tries: [['Keep the change', 'name = "NYX"\nname = name.lower()\nprint(name)']],
          task: fill(1, 'Both should count as the same answer. Make this print True.', 'answer = "YES"\nprint(answer.___ == ___)', ['lower()', 'upper', '"yes"', '"Yes"'], ['lower()', '"yes"']) },
        { name: 'replace and strip', say: 'replace(old, new) swaps every match. strip() removes spaces from both ends. This is how messy data gets cleaned.',
          code: 'text = "  I like cats  "\ntext = text.strip()\ntext = text.replace("cats", "robots")\nprint(text)', tries: [['Remove dashes', 'phone = "98-76-54"\nprint(phone.replace("-", ""))'], ['Chain them', 'print("  LOUD noise ".strip().lower())']],
          task: write(2, 'Change every "bad" in the message to "good", and print it.', 'msg = "bad data, bad model"\n', 'msg = "bad data, bad model"\nprint(msg.replace("bad", "good"))', ['\\.replace\\s*\\(', 'Use replace() to swap the word.']) },
        { name: 'Picking letters', say: 'Every letter has a position, starting at 0. [-1] is the last one. A slice [1:4] takes positions 1, 2 and 3. It stops before 4.',
          code: 'word = "PYTHON"\nprint(word[0])\nprint(word[-1])\nprint(word[1:4])\nprint(word[:2])', tries: [['Go backwards', 'word = "PYTHON"\nprint(word[::-1])'], ['Go too far', 'word = "PYTHON"\nprint(word[10])']],
          task: out(3, 'word = "HUNTER"\nprint(word[0:4])', ['HUNTE', 'UNTE', 'HUN']) },
        { name: 'split, join, find, count', say: 'split() cuts a string into a list of pieces. join() glues pieces together. find() gives the position of a match, or -1 if there is none. count() counts matches.',
          code: 'line = "sword,shield,potion"\nitems = line.split(",")\nprint(items)\nprint(" + ".join(items))\nprint(line.find("shield"))\nprint(line.count(","))', tries: [['Count words', 'text = "the quick brown fox"\nprint(len(text.split()))'], ['Not found', 'print("robot".find("z"))']],
          task: fill(4, 'Turn the date into pieces and print the year, 2008.', 'date = "14/09/2008"\nparts = date.___("/")\nprint(parts[___])', ['split', 'join', 'find', '2', '3'], ['split', '2']) },
        { name: 'f-strings', say: 'Put an f before the quotes, and anything inside { } is worked out and dropped into the text. It is the easiest way to mix words and values.',
          code: 'name = "Nyx"\nhp = 80\nprint(f"{name} has {hp} hp")\nprint(f"Half is {hp / 2}")', tries: [['Two decimals', 'pi = 3.14159\nprint(f"Pi is about {pi:.2f}")'], ['Forget the f', 'hp = 80\nprint("{hp} hp")']],
          task: write(5, 'Print Level 5 mage, using an f-string with both variables.', 'level = 5\nrole = "mage"\n', 'level = 5\nrole = "mage"\nprint(f"Level {level} {role}")', ['f["\'].*\\{', 'Use an f-string: f"... {level} ..."']) }],
      exam: [
        out(1, 's = "Robot"\ns.upper()\nprint(s)', ['ROBOT', 'robot', 'None']),
        out(3, 's = "MACHINE"\nprint(s[-1] + s[0])', ['ME', 'EC', 'NM']),
        out(4, 'print("a b c".split())', ['a b c', "['a b c']", 'abc']),
        fill(2, 'Clean the name so it prints exactly: Asha', 'name = "  asha "\nname = name.___()\nprint(name[0].___() + name[1:])', ['strip', 'upper', 'lower', 'replace'], ['strip', 'upper']),
        out(5, 'x = 4\nprint(f"{x} + {x} = {x + x}")', ['x + x = 8', '{x} + {x} = {x + x}', '4 + 4 = 44']),
        write(4, 'Print how many times the letter a appears in the word.', 'word = "banana"\n', 'word = "banana"\nprint(word.count("a"))', ['\\.count\\s*\\(|for |len', 'Let Python do the counting.'])] },

    { name: 'Making decisions', badge: 'Path Chooser', icon: 'fork', color: '#dcb6f2', dark: '#6f3f92',
      pitch: 'Teach your program to choose.',
      lessons: [
        { name: 'Questions with a yes or no', say: 'A comparison gives True or False. Use == for equal, != for not equal, and <, >, <=, >=. One = stores a value. Two == ask a question.',
          code: 'hp = 30\nprint(hp > 20)\nprint(hp == 100)\nprint(hp != 0)', tries: [['Compare text', 'print("cat" == "Cat")']],
          task: out(0, 'x = 5\nprint(x >= 5)', ['False', '5', 'x >= 5']) },
        { name: 'if and else', say: 'if runs its block only when the question is True. else catches everything left over. The colon and the four spaces show what belongs inside.',
          code: 'marks = 42\nif marks >= 40:\n    print("Pass")\nelse:\n    print("Try again")\nprint("Done")', tries: [['Fail the test', 'marks = 12\nif marks >= 40:\n    print("Pass")\nelse:\n    print("Try again")\nprint("Done")'], ['Forget the colon', 'marks = 42\nif marks >= 40\n    print("Pass")']],
          task: fill(1, 'Under 18, print junior. Otherwise print senior. The age is 18.', 'age = 18\nif age ___ 18:\n    print("junior")\n___:\n    print("senior")', ['<', '<=', 'else', 'if'], ['<', 'else']) },
        { name: 'elif, for more paths', say: 'elif means "otherwise, if". Python checks from the top and takes the first path that is True. The rest are skipped.',
          code: 'score = 75\nif score >= 90:\n    print("S")\nelif score >= 70:\n    print("A")\nelif score >= 50:\n    print("B")\nelse:\n    print("E")', tries: [['Score 95', 'score = 95\nif score >= 90:\n    print("S")\nelif score >= 70:\n    print("A")\nelse:\n    print("E")']],
          task: out(2, 'n = 15\nif n > 10:\n    print("big")\nelif n > 5:\n    print("medium")\nelse:\n    print("small")', ['big\nmedium', 'medium', 'small']) },
        { name: 'and, or, not', say: 'and needs both sides to be True. or needs at least one. not flips the answer.',
          code: 'has_key = True\ntrap = False\nprint(has_key and trap)\nprint(has_key or trap)\nprint(has_key and not trap)', tries: [['Between two numbers', 'age = 15\nprint(age >= 13 and age <= 19)']],
          task: write(3, 'Print enter if level is at least 10 and has_pass is True. Otherwise print wait.', 'level = 12\nhas_pass = True\n', 'level = 12\nhas_pass = True\nif level >= 10 and has_pass:\n    print("enter")\nelse:\n    print("wait")', ['if[\\s\\S]*else', 'Use an if and an else.']) }],
      exam: [
        out(0, 'print(3 != 3)', ['True', '0', '3']),
        out(3, 'a = True\nb = False\nprint(not a or b)', ['True', 'None', 'a']),
        out(1, 'x = 7\nif x > 10:\n    print("high")\nprint("end")', ['high\nend', 'high', 'nothing at all']),
        fill(2, '0 means empty. Under 50 means low. Anything else is ok.', 'fuel = 0\nif ___:\n    print("empty")\n___ fuel < 50:\n    print("low")\nelse:\n    print("ok")', ['fuel == 0', 'fuel = 0', 'elif', 'else'], ['fuel == 0', 'elif']),
        write(1, 'Print even if n is even, and odd if it is not.', 'n = 7\n', 'n = 7\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")', ['%', 'Use n % 2 to find out.'])] },

    { name: 'Loops', badge: 'Time Bender', icon: 'loop', color: '#a4e8c0', dark: '#2a784b',
      pitch: 'Do something a thousand times in two lines.',
      lessons: [
        { name: 'for and range', say: 'range(5) counts 0, 1, 2, 3, 4. A for loop runs its block once for each number. range(1, 4) starts at 1 and stops before 4.',
          code: 'for i in range(5):\n    print("Step", i)', tries: [['Start at 1', 'for i in range(1, 6):\n    print(i)'], ['Count in tens', 'for i in range(0, 50, 10):\n    print(i)']],
          task: out(0, 'for i in range(3):\n    print(i)', ['1\n2\n3', '0\n1\n2\n3', '3']) },
        { name: 'Walk through anything', say: 'A for loop can visit each letter of a string or each item in a list. You choose the name for the current one.',
          code: 'for letter in "AI":\n    print(letter)\nfor pet in ["cat", "owl"]:\n    print("Hello", pet)', tries: [['Shout each word', 'for word in ["learn", "train", "win"]:\n    print(word.upper())']],
          task: fill(1, 'Greet every hunter in the list.', 'team = ["Nyx", "Orin"]\nfor ___ in ___:\n    print("Hi", h)', ['h', 'team', 'range', '"team"'], ['h', 'team']) },
        { name: 'Keep a running total', say: 'Start a total at 0 before the loop, and add to it inside. The last print is not indented, so it runs once, at the end.',
          code: 'total = 0\nfor n in [5, 10, 20]:\n    total += n\nprint(total)', tries: [['Indent the print', 'total = 0\nfor n in [5, 10, 20]:\n    total += n\n    print(total)']],
          task: write(2, 'Add up the numbers from 1 to 10 with a loop, and print the total.', 'total = 0\n', 'total = 0\nfor i in range(1, 11):\n    total += i\nprint(total)', ['for |while ', 'Use a loop to do the adding.']) },
        { name: 'while, break, continue', say: 'while repeats as long as its question is True, so something inside must change. break leaves the loop at once. continue skips to the next round.',
          code: 'hp = 10\nwhile hp > 0:\n    print("hp", hp)\n    hp -= 4\nprint("Down")', tries: [['Leave early', 'for i in range(10):\n    if i == 3:\n        break\n    print(i)'], ['Skip one', 'for i in range(5):\n    if i == 2:\n        continue\n    print(i)'], ['Never ending', 'hp = 10\nwhile hp > 0:\n    x = "hp never changes"']],
          task: out(3, 'n = 1\nwhile n < 10:\n    n = n * 3\nprint(n)', ['9', '3', '10']) }],
      exam: [
        out(0, 'for i in range(2, 5):\n    print(i)', ['2\n3\n4\n5', '0\n1\n2', '2\n5']),
        out(3, 'for c in "hunt":\n    if c == "n":\n        break\n    print(c)', ['h\nu\nn', 'h\nu\nt', 'n']),
        fill(0, 'Print 10, 20 and 30.', 'for i in range(1, ___):\n    print(i ___ 10)', ['4', '3', '*', '+'], ['4', '*']),
        pick(3, 'This loop never stops: while x > 0:   Why?', ['x is never made smaller inside it', 'while loops always run forever', 'It should be a for loop'], 0, 'If x never changes, the question stays True.'),
        write(1, 'Print how many vowels (a, e, i, o, u) are in the word. The answer should be 3.', 'word = "machine"\ncount = 0\n', 'word = "machine"\ncount = 0\nfor c in word:\n    if c in "aeiou":\n        count += 1\nprint(count)', ['for ', 'Use a for loop to visit each letter.'])] },

    { name: 'Lists and tuples', badge: 'Pack Leader', icon: 'shelf', color: '#8fdcff', dark: '#2f7fb8',
      pitch: 'Keep many things together, in order.',
      lessons: [
        { name: 'Making a list', say: 'A list holds many values in order, inside square brackets. Positions start at 0, just as with strings. You can change an item by its position.',
          teach: [['A row of boxes', 'One name, many values, kept in order. Square brackets make a list.', 'items = ["apple", "controller", "pencils"]'], ['Counting starts at 0', 'The first box is number 0, the second is number 1.', 'items[0]'], ['Look inside one box', 'Write the name, then the box number in square brackets.', 'print(items[0])']],
          code: 'bag = ["sword", "map", "potion"]\nprint(bag[0])\nprint(len(bag))\nbag[1] = "compass"\nprint(bag)', tries: [['The last one', 'bag = ["sword", "map", "potion"]\nprint(bag[-1])'], ['Too far', 'bag = ["sword", "map"]\nprint(bag[2])']],
          task: out(0, 'a = [10, 20, 30]\nprint(a[1])', ['10', '30', '[20]']) },
        { name: 'Adding and removing', say: 'append() adds to the end. insert(0, x) adds at a position. remove(x) deletes the first match. pop() takes the last item out and hands it to you.',
          teach: [['append() adds to the end', 'The list grows by one box, and nothing else moves.', 'items.append("juice")'], ['insert() and remove()', 'insert(0, x) squeezes x in at box 0. remove(x) deletes the first x it finds.', 'items.remove("apple")'], ['pop() takes the last one out', 'It removes the item and hands it to you, so you can still use it.', 'last = items.pop()']],
          code: 'team = ["Nyx"]\nteam.append("Orin")\nteam.insert(0, "Dex")\nteam.remove("Nyx")\nprint(team)\nlast = team.pop()\nprint(last, team)', tries: [['Take the first', 'queue = ["a", "b", "c"]\nprint(queue.pop(0))\nprint(queue)']],
          task: fill(1, "End with ['fox', 'owl'].", 'pets = ["fox", "cat"]\npets.___("cat")\npets.___("owl")\nprint(pets)', ['remove', 'append', 'pop', 'add'], ['remove', 'append']) },
        { name: 'Useful tools', say: 'sum, max, min and len work on lists of numbers. sort() puts a list in order. in asks if something is there.',
          code: 'scores = [40, 95, 70]\nprint(max(scores), sum(scores))\nscores.sort()\nprint(scores)\nprint(70 in scores)', tries: [['Biggest first', 'scores = [40, 95, 70]\nscores.sort(reverse=True)\nprint(scores)']],
          task: write(2, 'Print the average of the marks. It should be 80.0.', 'marks = [70, 80, 90]\n', 'marks = [70, 80, 90]\nprint(sum(marks) / len(marks))', ['marks', 'Work it out from the list.']) },
        { name: 'Slices and short loops', say: 'Slices work on lists too. You can also build a new list in one line: [n * 2 for n in nums]. Read it as "n times 2, for each n in nums".',
          code: 'nums = [1, 2, 3, 4, 5]\nprint(nums[1:3])\nprint(nums[-2:])\nprint([n * 2 for n in nums])', tries: [['Keep only some', 'nums = [1, 2, 3, 4, 5]\nprint([n for n in nums if n > 2])']],
          task: out(3, 'a = [3, 6, 9, 12]\nprint(a[:2])', ['[3, 6, 9]', '[6, 9]', '[9, 12]']) },
        { name: 'Tuples', say: 'A tuple uses round brackets and can never be changed. Use one for things that belong together, like a position. You can unpack it into names.',
          code: 'spot = (4, 7)\nx, y = spot\nprint(x)\nprint(y)', tries: [['Try to change it', 'spot = (4, 7)\nspot[0] = 9'], ['Swap two values', 'a, b = 1, 2\na, b = b, a\nprint(a, b)']],
          task: pick(4, 'Which one can you NOT change after making it?', ['[1, 2, 3]', '(1, 2, 3)', 'Both can be changed'], 1, 'Round brackets make a tuple, and a tuple is fixed.') }],
      exam: [
        out(1, 'a = [1, 2, 3]\na.append(4)\na.pop(0)\nprint(a)', ['[1, 2, 3]', '[1, 2, 3, 4]', '[2, 3]']),
        out(0, 'a = ["x", "y", "z"]\nprint(a[len(a) - 1])', ['x', 'y', '3']),
        out(4, 'p = ("Nyx", 9)\nname, level = p\nprint(level)', ['Nyx', "('Nyx', 9)", '1']),
        fill(3, 'Make the list of squares: [1, 4, 9]', 'print([___ for n in ___])', ['n * n', 'n + n', '[1, 2, 3]', 'range(3)'], ['n * n', '[1, 2, 3]']),
        write(2, 'Sort the list from big to small, then print only the first item.', 'xp = [120, 450, 300]\n', 'xp = [120, 450, 300]\nxp.sort(reverse=True)\nprint(xp[0])', ['sort', 'Sort the list first.'])] },

    { name: 'Dictionaries and sets', badge: 'Vault Master', icon: 'key', color: '#ffc27a', dark: '#c0652a',
      pitch: 'Find anything by its name.',
      lessons: [
        { name: 'Look it up by name', say: 'A dictionary stores pairs: a key and its value. You look a value up by its key, not by its position. It uses curly brackets.',
          code: 'hero = {"name": "Nyx", "hp": 100}\nprint(hero["name"])\nprint(hero["hp"])', tries: [['A key that is not there', 'hero = {"name": "Nyx"}\nprint(hero["mana"])']],
          task: out(0, 'price = {"pen": 10, "book": 50}\nprint(price["book"])', ['10', 'book', '1']) },
        { name: 'Add, change, check', say: 'Storing to a key adds it, or changes it if it is already there. in checks the keys. get() is a safe look-up, with a backup value.',
          code: 'bag = {"potion": 2}\nbag["potion"] += 1\nbag["key"] = 1\nprint(bag)\nprint("map" in bag)\nprint(bag.get("map", 0))', tries: [['Remove a pair', 'bag = {"potion": 2, "key": 1}\nbag.pop("key")\nprint(bag)']],
          task: fill(1, 'Add 5 to the gold, and print 25.', 'bag = {"gold": 20}\nbag[___] ___ 5\nprint(bag["gold"])', ['"gold"', 'gold', '+=', '='], ['"gold"', '+=']) },
        { name: 'Loop through pairs', say: 'items() gives you each key with its value. keys() and values() give you one side only.',
          code: 'marks = {"Maths": 81, "AI": 95}\nfor subject, mark in marks.items():\n    print(subject, mark)\nprint(sum(marks.values()))', tries: [['Only the good ones', 'marks = {"Maths": 81, "Art": 60, "AI": 95}\nfor subject, mark in marks.items():\n    if mark > 80:\n        print(subject)']],
          task: write(2, 'Print each hunter and level on its own line, like: Nyx 9', 'team = {"Nyx": 9, "Orin": 4}\n', 'team = {"Nyx": 9, "Orin": 4}\nfor name, level in team.items():\n    print(name, level)', ['for ', 'Use a for loop with items().']) },
        { name: 'Sets', say: 'A set keeps each value only once. It is perfect for removing repeats and for asking "have I seen this before?". A set has no order.',
          code: 'seen = {"wisp", "brute", "wisp"}\nprint(len(seen))\nseen.add("drake")\nprint("drake" in seen)', tries: [['Shared by both', 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a & b))']],
          task: out(3, 'nums = [1, 1, 2, 2, 2, 3]\nprint(len(set(nums)))', ['6', '1', '2']) }],
      exam: [
        out(1, 'd = {"a": 1}\nd["a"] = 5\nd["b"] = 2\nprint(len(d))', ['3', '1', '7']),
        out(1, 'd = {"x": 3}\nprint(d.get("y", 0))', ['3', 'None', 'y']),
        pick(0, 'What is the best way to store a phone number for each friend?', ['A list of numbers', 'A dictionary with names as keys', 'One long string'], 1, 'You want to find a number by a name, and that is a key and its value.'),
        fill(2, 'Print the names only.', 'team = {"Nyx": 9, "Orin": 4}\nfor name in team.___():\n    print(___)', ['keys', 'values', 'name', 'team'], ['keys', 'name']),
        write(2, 'Count the letters. Finish the loop so it prints 3 for the letter a.', 'counts = {}\nfor c in "banana":\n    \nprint(counts["a"])', 'counts = {}\nfor c in "banana":\n    counts[c] = counts.get(c, 0) + 1\nprint(counts["a"])', ['counts\\[', 'Store each count in the dictionary.'])] },

    { name: 'Functions', badge: 'Spell Maker', icon: 'wand', color: '#ff9d7a', dark: '#b34a2a',
      pitch: 'Name a piece of work once, use it forever.',
      lessons: [
        { name: 'Define and call', say: 'def gives a name to a block of code. Nothing happens until you call it, with its name and brackets.',
          code: 'def warn():\n    print("Trap ahead!")\n\nwarn()\nwarn()', tries: [['Never call it', 'def warn():\n    print("Trap ahead!")\n\nprint("Silence")']],
          task: out(0, 'def hi():\n    print("hi")\n\nprint("start")\nhi()', ['hi\nstart', 'start', 'hi\nstart\nhi']) },
        { name: 'Give it inputs', say: 'Names inside the brackets are inputs, called parameters. You fill them in when you call the function, so one function can do many jobs.',
          code: 'def greet(name):\n    print("Welcome", name)\n\ngreet("Nyx")\ngreet("Orin")', tries: [['Two inputs', 'def add(a, b):\n    print(a + b)\n\nadd(2, 3)\nadd("fire", "ball")']],
          task: fill(1, 'Print: Slime has 30 hp', 'def show(name, hp):\n    print(name, "has", ___, "hp")\n\nshow(___, 30)', ['hp', '"hp"', '"Slime"', 'Slime'], ['hp', '"Slime"']) },
        { name: 'return an answer', say: 'print only shows a value. return hands it back, so the rest of your program can use it. The function also stops at return.',
          code: 'def double(n):\n    return n * 2\n\nx = double(5)\nprint(x + 1)', tries: [['Forget to return', 'def double(n):\n    n * 2\n\nprint(double(5))']],
          task: write(2, 'Write area(w, h) that returns the area of a rectangle.', 'def area(w, h):\n    \n\nprint(area(3, 4))\nprint(area(5, 5))', 'def area(w, h):\n    return w * h\n\nprint(area(3, 4))\nprint(area(5, 5))', ['return', 'Hand the answer back with return.']) },
        { name: 'Default values', say: 'An input can have a default, used when you leave it out. You can also name an input when you call, which makes the call easy to read.',
          code: 'def attack(name, power=10):\n    print(name, "hits for", power)\n\nattack("Nyx")\nattack("Orin", 25)\nattack("Dex", power=99)', tries: [['Miss an input', 'def attack(name, power=10):\n    print(name, "hits for", power)\n\nattack()']],
          task: out(3, 'def f(a, b=2):\n    return a * b\n\nprint(f(5), f(5, 3))', ['5 15', '10 10', '7 8']) }],
      exam: [
        out(2, 'def f(x):\n    return x + 1\n    print("hi")\n\nprint(f(1))', ['2\nhi', 'hi\n2', '1']),
        pick(2, 'What is the difference between print and return?', ['There is none', 'print shows a value, return hands it back to the program', 'return is faster'], 1, 'Only a returned value can be stored and used again.'),
        out(1, 'def f(a, b):\n    print(b, a)\n\nf(1, 2)', ['1 2', 'a b', '3']),
        fill(3, 'Make the default greeting "Hello".', 'def greet(name, word___):\n    return word + " " + ___\n\nprint(greet("Nyx"))', ['="Hello"', '=="Hello"', 'name', '"name"'], ['="Hello"', 'name']),
        write(2, 'Write is_even(n) that returns True or False.', 'def is_even(n):\n    \n\nprint(is_even(4))\nprint(is_even(7))', 'def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(4))\nprint(is_even(7))', ['return', 'Hand the answer back with return.'])] },

    { name: 'Classes and objects', badge: 'World Builder', icon: 'blueprint', color: '#c9d4ff', dark: '#46549c',
      pitch: 'Design a blueprint, then build as many as you like.',
      lessons: [
        { name: 'Blueprint and object', say: 'A class is a blueprint. An object is one thing built from it. __init__ runs when you build one, and self means "this one here".',
          code: 'class Hero:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\na = Hero("Nyx", 100)\nb = Hero("Orin", 70)\nprint(a.name, a.hp)\nprint(b.name, b.hp)', tries: [['Change only one', 'class Hero:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\na = Hero("Nyx", 100)\nb = Hero("Orin", 70)\na.hp = 5\nprint(a.hp, b.hp)']],
          task: fill(0, 'Store the pet name inside the object, and print Rex.', 'class Pet:\n    def __init__(self, name):\n        ___.name = ___\n\np = Pet("Rex")\nprint(p.name)', ['self', 'this', 'name', '"name"'], ['self', 'name']) },
        { name: 'Methods', say: 'A function inside a class is a method. It can read and change the object through self. You have used methods all along: "hi".upper() is one.',
          code: 'class Hero:\n    def __init__(self, name):\n        self.name = name\n        self.hp = 100\n\n    def hit(self, damage):\n        self.hp -= damage\n        print(self.name, "has", self.hp)\n\nh = Hero("Nyx")\nh.hit(30)\nh.hit(25)', tries: [['Forget self', 'class Hero:\n    def shout(self):\n        print(name)\n\nHero().shout()']],
          task: out(1, 'class Counter:\n    def __init__(self):\n        self.n = 0\n\n    def tick(self):\n        self.n += 1\n\nc = Counter()\nc.tick()\nc.tick()\nprint(c.n)', ['0', '1', 'n']) },
        { name: 'How it prints', say: 'If you add a method called __str__, print will use it to describe your object. Names with two underscores on each side are special to Python.',
          code: 'class Potion:\n    def __init__(self, power):\n        self.power = power\n\n    def __str__(self):\n        return f"Potion (+{self.power})"\n\nprint(Potion(20))\nprint(Potion(50))', tries: [['A list of objects', 'class Potion:\n    def __init__(self, power):\n        self.power = power\n\nbag = [Potion(20), Potion(50)]\nprint(sum([p.power for p in bag]))']],
          task: pick(2, 'What does __str__ do?', ['Turns text into numbers', 'Decides what print shows for the object', 'Deletes the object'], 1, 'print asks the object for its __str__ text.') },
        { name: 'Inheritance', say: 'class Mage(Hero) starts with everything Hero has. You can add methods, or replace one. super() reaches the parent version.',
          code: 'class Hero:\n    def __init__(self, name):\n        self.name = name\n\n    def attack(self):\n        return "swings a sword"\n\nclass Mage(Hero):\n    def attack(self):\n        return "casts fire"\n\nfor h in [Hero("Nyx"), Mage("Orin")]:\n    print(h.name, h.attack())', tries: [['Use the parent too', 'class Hero:\n    def attack(self):\n        return 10\n\nclass Knight(Hero):\n    def attack(self):\n        return super().attack() * 2\n\nprint(Knight().attack())']],
          task: fill(3, 'A Drone is a Robot. Make it print beep, then fly.', 'class Robot:\n    def speak(self):\n        print("beep")\n\nclass Drone(___):\n    def ___(self):\n        print("fly")\n\nd = Drone()\nd.speak()\nd.move()', ['Robot', 'Drone', 'move', 'speak'], ['Robot', 'move']) }],
      exam: [
        pick(0, 'A class is like a...', ['cookie cutter, and objects are the cookies', 'cookie, and objects are the crumbs', 'list of numbers'], 0, 'One class can make many objects.'),
        out(0, 'class Box:\n    def __init__(self, n):\n        self.n = n\n\na = Box(1)\nb = Box(2)\na.n = b.n\nprint(a.n, b.n)', ['1 2', '2 1', '1 1']),
        out(3, 'class A:\n    def hi(self):\n        return "A"\n\nclass B(A):\n    pass\n\nprint(B().hi())', ['B', 'None', 'hi']),
        fill(1, 'Make deposit add to the balance. Print 150.', 'class Bank:\n    def __init__(self):\n        self.balance = 100\n\n    def deposit(___, amount):\n        ___ += amount\n\nb = Bank()\nb.deposit(50)\nprint(b.balance)', ['self', 'Bank', 'self.balance', 'balance'], ['self', 'self.balance']),
        write(1, 'Write a class Dog with a method speak that returns "Woof".', 'class Dog:\n    \n\nprint(Dog().speak())', 'class Dog:\n    def speak(self):\n        return "Woof"\n\nprint(Dog().speak())', ['class\\s+Dog', 'Keep the class Dog.'])] },

    { name: 'Errors and debugging', badge: 'Bug Slayer', icon: 'bug', color: '#ff8f7d', dark: '#8f1420',
      pitch: 'Every expert sees red text. Learn to read it.',
      lessons: [
        { name: 'Read the message', say: 'An error is a clue, not a punishment. It names the type of problem and the line. Run this, read it, then fix it yourself in the editor.',
          code: 'name = "Nyx"\nprint(nmae)', tries: [['Fixed', 'name = "Nyx"\nprint(name)'], ['Wrong type', 'print("Level " + 5)'], ['Bad position', 'print([1, 2, 3][3])']],
          task: pick(0, 'NameError usually means...', ['You used a name Python does not know, often a spelling slip', 'Your file has the wrong name', 'Two variables share a name'], 0, 'Check the spelling, then check you stored it before using it.') },
        { name: 'try and except', say: 'If a line inside try fails, Python jumps to except and does not crash. The program carries on.',
          code: 'text = "twelve"\ntry:\n    print(int(text) * 2)\nexcept ValueError:\n    print("That is not a number")\nprint("Still running")', tries: [['Good input', 'text = "12"\ntry:\n    print(int(text) * 2)\nexcept ValueError:\n    print("That is not a number")\nprint("Still running")']],
          task: out(1, 'try:\n    print("A")\n    print(1 / 0)\n    print("B")\nexcept ZeroDivisionError:\n    print("C")', ['A\nB\nC', 'C', 'A']) },
        { name: 'Catch the right one', say: 'Name the error you expect, so that real bugs still show themselves. You can have several except blocks. finally always runs.',
          code: 'stock = {"potion": 3}\ntry:\n    print(stock["map"])\nexcept KeyError:\n    print("We do not sell that")\nfinally:\n    print("Shop closed")', tries: [['Two kinds', 'data = ["5", "x", "0"]\nfor d in data:\n    try:\n        print(10 / int(d))\n    except ValueError:\n        print("not a number")\n    except ZeroDivisionError:\n        print("cannot divide by zero")']],
          task: fill(2, 'Catch the bad position and print: empty slot', 'bag = ["map"]\n___:\n    print(bag[5])\nexcept ___:\n    print("empty slot")', ['try', 'if', 'IndexError', 'KeyError'], ['try', 'IndexError']) },
        { name: 'Raise your own', say: 'Use raise when someone gives your function something that makes no sense. It is better to stop with a clear message than to carry on with a wrong value.',
          code: 'def set_age(age):\n    if age < 0:\n        raise ValueError("Age cannot be negative")\n    return age\n\ntry:\n    set_age(-3)\nexcept ValueError as e:\n    print("Problem:", e)', tries: [['Do not catch it', 'def set_age(age):\n    if age < 0:\n        raise ValueError("Age cannot be negative")\n    return age\n\nset_age(-3)']],
          task: write(3, 'If text is not a number, print 0. If it is, print the number.', 'text = "abc"\n', 'text = "abc"\ntry:\n    print(int(text))\nexcept ValueError:\n    print(0)', ['try', 'Use try and except.']) }],
      exam: [
        pick(0, 'print("5" + 5) gives which error?', ['NameError', 'TypeError', 'IndexError'], 1, 'Text and a number are different types, so + cannot join them.'),
        out(1, 'try:\n    x = int("7")\nexcept ValueError:\n    x = 0\nprint(x)', ['0', 'ValueError', '"7"']),
        out(2, 'try:\n    print("open")\nfinally:\n    print("close")', ['open', 'close', 'close\nopen']),
        fill(3, 'Refuse a level above 100, and print: too high', 'def check(level):\n    if level > 100:\n        ___ ValueError("too high")\n\ntry:\n    check(500)\nexcept ValueError ___ e:\n    print(e)', ['raise', 'return', 'as', 'in'], ['raise', 'as']),
        write(1, 'Print the total of the numbers, and skip the one that is not a number. The answer is 12.', 'data = ["4", "oops", "8"]\ntotal = 0\n', 'data = ["4", "oops", "8"]\ntotal = 0\nfor d in data:\n    try:\n        total += int(d)\n    except ValueError:\n        pass\nprint(total)', ['try', 'Use try and except inside a loop.'])] },
  ];

  // Which modules must be done before each Python dungeon (gates 0 to 3) opens.
  const BEFORE = [2, 4, 5, 8];
  const EXAM = { size: 6, pass: 5 };
  const right = t => t.q === 'out' ? root.Py.run(t.code).out.join('\n') : null;
  // Fill and write tasks become levels, so the same checker runs them. The expected output is what the answer prints.
  function level(t) {
    const answer = t.q === 'fill' ? put(t, t.sol) : t.answer;
    return { cases: [{ out: root.Py.run(answer).out }], must: t.must };
  }
  const put = (t, picks) => { let i = 0; return t.code.replace(/___/g, () => picks[i++]); };
  // An exam mixes questions kept for the exam with ones from the lessons, so a retake is not the same paper.
  function exam(m, r) {
    const own = root.AI.shuffle(m.exam, r).slice(0, 4), rest = root.AI.shuffle([...m.lessons.map(l => l.task), ...m.exam.filter(t => !own.includes(t))], r).slice(0, EXAM.size - 4);
    return root.AI.shuffle([...own, ...rest], r);
  }
  root.Academy = { MODULES, BEFORE, EXAM, right, level, put, exam };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Academy;
})(typeof window !== 'undefined' ? window : globalThis);
