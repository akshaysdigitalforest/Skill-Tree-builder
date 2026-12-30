/* Words: gates, floors, explanations, code, training questions. Edit text here. */
(function (root) {
  const GATES = [
    { rank: 'E', name: 'The Sorting Vault', machine: 'Sorter', topic: 'Learning from examples', color: '#8fdcff', dark: '#2f7fb8',
      intro: 'Sorter eats everything because nobody taught it what is what.',
      floors: [
        { name: 'First lesson', goal: 'Label six creatures so Sorter can learn from you.', hint: 'Wisps have long horns and a small body. Brutes have short horns and a big body. Ignore the colour.', lesson: 'You never gave Sorter a rule. It compared each new creature with your labelled examples and copied the label of the closest one. That method is called nearest neighbour.' },
        { name: 'The easy trap', goal: 'Pick four examples that teach Sorter about every Wisp and Brute.', hint: 'Horns decide the kind here. Size does not. Show Sorter a big Wisp and a small Brute.', lesson: 'If all your Wisps are small, the AI may learn that small means Wisp. This is a spurious pattern. Varied training data breaks it.' },
        { name: 'Boss: three kinds', goal: 'Four picks, three kinds. Leave nothing out.', hint: 'You need one Wisp, one Drake, one small Brute and one big Brute.', lesson: 'A model can only answer with labels it has seen, and only copes with cases like its examples. Real teams spend more time choosing data than writing the model.' }],
      real: 'Photo apps group faces, and email filters catch spam, by learning from labelled examples.',
      code: 'def predict(examples, new):\n    closest = min(examples,\n        key=lambda e: (e.horns - new.horns)**2\n                    + (e.size  - new.size)**2)\n    return closest.label' },
    { rank: 'D', name: 'Echo Canyon', machine: 'Echo', topic: 'Predicting the next word', color: '#ffc27a', dark: '#c0652a',
      intro: 'Echo talks all day. It has no idea what it is saying.',
      floors: [
        { name: 'Three scrolls', goal: 'Feed Echo three scrolls so it says the target line.', hint: 'After "the", dragon must be the most common word. After "dragon", sleeps must be.', lesson: 'Echo counted which word follows which, then said the most common one. It does not know what a dragon is. It only knows what tends to come next.' },
        { name: 'Break the ties', goal: 'Four scrolls, five words. A tie makes Echo freeze.', hint: 'Work backwards. "tall" leads to trees or towers, so find a second scroll with "tall towers".', lesson: 'When two next words are equally likely, the counts cannot decide. Chatbots pick by chance, weighted by how likely each word is, so the same question can get different answers.' },
        { name: 'Boss: silver moons', goal: 'Five scrolls. Every pair of words has to win its count.', hint: 'Skip every scroll that has "brave knights", "silver fish swim" or "hide well".', lesson: 'Large language models do this same job, predicting the next piece of text. They look at far more than one word back, and learn from huge amounts of writing.' }],
      real: 'Phone keyboards suggest your next word. ChatGPT, Claude and Gemini write one small piece of text at a time.',
      code: 'from collections import Counter, defaultdict\nnxt = defaultdict(Counter)\nfor line in scrolls:\n    w = line.split()\n    for a, b in zip(w, w[1:]):\n        nxt[a][b] += 1\nprint(nxt["dragon"].most_common(1))' },
    { rank: 'C', name: 'The Mud Mines', machine: 'Silt', topic: 'Bad data and bias', color: '#e2b98f', dark: '#8b5a3a',
      intro: 'Someone poisoned the training data. Silt believes every bit of it.',
      floors: [
        { name: 'Poisoned labels', goal: 'Two labels are lies. Find them and throw them out.', hint: 'Long horns are always a Wisp here. Check the label under each picture.', lesson: 'The model was fine. The data was wrong. People call this "garbage in, garbage out", and it is why teams audit their labels.' },
        { name: 'Deeper mud', goal: 'Three kinds now, and four labels are lies.', hint: 'Long horns and small is a Wisp. Long horns and big is a Drake. Short horns is a Brute.', lesson: 'A few wrong labels can spoil many answers, because every new case near a bad example copies the mistake.' },
        { name: 'Boss: the unfair scout', goal: 'Silt is perfect in the Cave and fails elsewhere. Add two crates to make it fair.', hint: 'Snow has big Wisps. Swamp has small Brutes. Silt has never seen either one.', lesson: 'The average score hid the problem. Checking each land on its own showed who the model was failing. This is how bias is found in real systems.' }],
      real: 'A 2018 study found face analysis tools made far more mistakes on darker-skinned women than on lighter-skinned men.',
      code: 'for land in ["Cave", "Snow", "Swamp"]:\n    group = [t for t in tests if t.land == land]\n    right = sum(predict(data, t) == t.kind\n                for t in group)\n    print(land, right / len(group))' },
    { rank: 'B', name: 'Neuron Forge', machine: 'Volt', topic: 'Neurons and networks', color: '#b9f3ff', dark: '#3b87a3',
      intro: 'Volt runs on one neuron, and its dials are scrambled.',
      floors: [
        { name: 'One neuron', goal: 'Set the weights and the firing level so Volt follows the rule.', hint: 'Give Key a positive weight and Trap a negative one. Then set the level so Key alone is enough.', lesson: 'A neuron multiplies each input by a weight, adds them up, and fires if the total reaches a level. A negative weight argues against firing.' },
        { name: 'Three signals', goal: 'Three inputs. Key alone must not be enough.', hint: 'Try weights 1, 1 and a negative one, with the level at 2.', lesson: 'Raising the level makes a neuron stricter. You tuned four numbers by hand. Training does the same job automatically, for millions or billions of numbers.' },
        { name: 'Boss: the impossible rule', goal: 'No single neuron can do this. Wire two together.', hint: 'Make N1 fire when either rune glows. Make N2 fire only when both glow. The output is N1 and not N2.', lesson: 'This rule is called XOR. One neuron can only draw one straight line between yes and no. Stacking neurons in layers removes that limit, and that is what "deep" means in deep learning.' }],
      real: 'Neural networks built from these simple units recognise speech, translate languages and read medical scans.',
      code: 'def neuron(inputs, weights, level):\n    total = sum(i * w for i, w\n                in zip(inputs, weights))\n    return total >= level\n\nn1 = neuron([sun, moon], [1, 1], 1)\nn2 = neuron([sun, moon], [1, 1], 2)\nout = n1 and not n2' },
    { rank: 'A', name: 'The Reward Maze', machine: 'Dash', topic: 'Learning from rewards', color: '#8ff0d8', dark: '#2b8f7d',
      intro: 'Dash will do anything for points. Anything.',
      floors: [
        { name: 'One star', goal: 'Place the star where it makes Dash reach the exit.', hint: 'Dash only cares about points. Put the star on the exit itself.', lesson: 'Nobody told Dash the route. It tried hundreds of random runs and remembered which steps led to points. This is reinforcement learning.' },
        { name: 'Lava floor', goal: 'Dash cannot feel lava in practice. Use two warnings to teach it.', hint: 'Dash needs a warning on the lava in the top row and on the lava in the same row as the exit.', lesson: 'A learner only avoids what costs it points. If a danger is missing from the rewards, it will walk straight through it.' },
        { name: 'Boss: the coin trap', goal: 'The coin comes back each time. Stop Dash farming it.', hint: 'Put warnings on both lava tiles and make the exit worth 20.', lesson: 'Dash was not broken. Farming the coin really did score more. This is called reward hacking, and choosing rewards that match what you mean is a hard problem in AI safety.' }],
      real: 'Reinforcement learning helped AlphaGo beat a world champion at Go, and it helps shape how chatbots answer.',
      code: 'best_next = max(Q[next_state])\nQ[state][move] += 0.5 * (\n    reward + 0.9 * best_next\n    - Q[state][move])' },
    { rank: 'S', name: "The Oracle's Throne", machine: 'Oracle', topic: 'Working with AI wisely', color: '#fff1c4', dark: '#c79a3c',
      intro: 'The Oracle answers everything. It is never unsure, and it is often wrong.',
      floors: [
        { name: 'Say what you mean', goal: 'Ask for this exact picture. The Oracle draws three, and all must match.', hint: 'Use how many, which colour, which creature and which place. Words like "cool" tell it nothing.', lesson: 'Whatever you leave out, the AI fills in by guessing. A clear prompt gives the details that matter.' },
        { name: 'Confident lies', goal: 'Judge four claims. You can look up only three.', hint: 'Ignore the confidence number. Spend your look-ups on the claims you are least sure about.', lesson: 'An AI can state something false in a perfectly confident voice. This is called a hallucination. The only fix on your side is to check a source.' },
        { name: 'Boss: your call', goal: 'Six real situations. Decide what you would do.', hint: 'Ask yourself what happens if the AI is wrong, and who gets hurt.', lesson: 'AI is a strong tool with no responsibility of its own. The judgement stays with you, and that is the skill that gets you to the top.' }],
      real: 'Lawyers have been fined for handing courts cases that a chatbot invented.',
      code: 'prompt = """\nDraw three yellow Wisps in the snow.\nNo other creatures. Plain background.\n"""\nanswer = ask_ai(prompt)\nif not checked_by_me(answer):\n    dont_use(answer)' },
  ];
  const CLAIMS = [
    ['An octopus has three hearts.', true, 'Two pump blood through the gills and one through the body.'],
    ['Venus is the hottest planet in the solar system.', true, 'Its thick carbon dioxide air traps heat, so it is hotter than Mercury.'],
    ['Sharks existed before trees did.', true, 'Sharks go back about 450 million years. The first trees came later, about 385 million years ago.'],
    ['Water boils at a lower temperature on a high mountain.', true, 'Air pressure is lower there, so water boils sooner.'],
    ['Ada Lovelace wrote about programs for a machine that was never finished.', true, "The machine was Charles Babbage's Analytical Engine."],
    ['Humans use only 10 percent of their brain.', false, 'Brain scans show activity across the whole brain, even in sleep.'],
    ['The Great Wall of China is easy to see from the Moon.', false, 'Apollo astronauts reported that no human structure is visible from there.'],
    ['Lightning never strikes the same place twice.', false, 'Tall buildings are hit many times each year.'],
    ['Bats are blind.', false, 'All bats can see. Many also use echoes to find their way.'],
    ['In Python, 0.1 + 0.2 gives exactly 0.3.', false, 'It gives 0.30000000000000004, because of how computers store decimals.'],
  ];
  const CALLS = [
    ['A homework chatbot asks for your full name, school and phone number "to help you better".', ['Give it the details', 'Give only your school', 'Refuse and carry on without'], 2, 'It does not need any of that to explain a topic. What you type may be stored.'],
    ['Your essay is due tomorrow. How do you use an AI?', ['Submit what it writes', 'Ask it to question your draft, then rewrite it yourself', 'Reword its essay a little'], 1, 'You keep the thinking and still get help. The other two hand in work that is not yours.'],
    ['A voice note that sounds just like your cousin begs for money right now.', ['Send it, the voice is clearly theirs', 'Reply to the note and ask', 'Call your cousin on the number you already have'], 2, 'Voices can be cloned from a short clip. Use a contact you already trust.'],
    ['An AI tells you to double the dose of a medicine.', ['Follow it, it cited a study', 'Ask a doctor or pharmacist', 'Ask a second chatbot'], 1, 'The cost of a mistake is too high, and a second chatbot can share the same error.'],
    ['An AI wrote code for your project and it runs.', ['Read it, test odd inputs, then use it', 'Ship it, it runs', 'Delete it, AI code is always bad'], 0, 'Running once is not the same as correct. You should be able to explain every line.'],
    ['A friend wants to make a fake photo of a classmate for a joke.', ['Help, it is only a joke', 'Say no, and tell an adult if it spreads', 'Watch but do not share it'], 1, 'Fake images of real people do real harm, and may be illegal.'],
  ];
  // gate, question, options, right answer, why
  const QUIZ = [
    [0, 'Nearest neighbour labels a new item by looking at...', ['a rule you wrote', 'the most similar example', 'the newest example'], 1, 'It copies the label of the closest example it has.'],
    [0, 'A cat detector trained only on indoor cats fails outside. Why?', ['Its examples lacked variety', 'It needs a faster computer', 'Cats look different to AI'], 0, 'It never saw cats in that setting.'],
    [1, 'A language model mainly learns to...', ['store true facts', 'search the web', 'predict what text comes next'], 2, 'Facts come along only as patterns in text.'],
    [1, 'Why can one prompt give two different answers?', ['The model gets tired', 'Next words are picked partly by chance', 'It learns between your questions'], 1, 'Likely words are chosen more often, but not always.'],
    [2, 'A model is 95% accurate overall. Is it fair?', ['Yes, 95% is high', 'Not known until each group is checked', 'No, only 100% is fair'], 1, 'An average can hide a group it fails.'],
    [2, 'The best first fix for wrong labels is to...', ['clean the data', 'use a bigger model', 'train for longer'], 0, 'A bigger model learns the same lies, only better.'],
    [3, 'What does a negative weight do?', ['Turns the neuron off for good', 'Deletes the input', 'Pushes the total down'], 2, 'That input argues against firing.'],
    [3, 'Why can one neuron not solve XOR?', ['It draws only one straight dividing line', 'It has too few inputs', 'XOR is random'], 0, 'XOR needs two lines, so it needs a hidden layer.'],
    [4, 'A cleaning robot is paid per piece of rubbish collected. It may...', ['clean faster forever', 'drop rubbish to collect it again', 'refuse to work'], 1, 'That is reward hacking.'],
    [4, 'In reinforcement learning, feedback comes as...', ['rewards for actions', 'labelled answers', 'written rules'], 0, 'The learner finds the actions that earn more.'],
    [5, 'An AI says it is 99% sure. That means...', ['it is almost surely right', 'you still need to check', 'it looked it up'], 1, 'Confident wording is not evidence.'],
    [5, 'Which prompt is clearest?', ['"Write something cool on space"', '"Space essay, make it good"', '"Explain black holes in 150 words for class 10"'], 2, 'It gives topic, length and reader.'],
  ];
  root.Content = { GATES, CLAIMS, CALLS, QUIZ };
})(window);
