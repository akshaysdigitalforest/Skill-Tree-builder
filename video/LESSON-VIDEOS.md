# How to make a lesson video

Every lesson has three steps: **Learn** (a short video and three key points), **Try** (run and change real code) and **Your turn** (one task). The exam comes after all lessons. This page is about the Learn step.

## 1. Plan it (one idea per video)

Answer these before making any picture:

1. What is it, in one sentence?
2. Why does it exist? What goes wrong without it?
3. Which everyday thing is it like? (a box, a light switch, a machine)
4. Which mistake will students make? Show the mistake and the real error message.
5. What are the three things to remember?

Keep it to 25 to 45 seconds. Short sentences, one per caption.

## 2. Make it, in one of two ways

### Way A: with Pyro and Byte

1. Copy a film in `lessons.js` and change the words and the actions. The list of actions is at the top of `teach.js`.
2. Look at still pictures first: `node build.js teach-2-1 --still 2,8,14`
3. Record it: `node build.js teach-2-1`

### Way B: with Google Flow clips

1. Make 2 to 4 clips of 6 seconds each, 16:9. One clip shows one thing.
2. Use the **same reference picture** of the mentor in every clip, so that he keeps the same face and clothes.
3. Start each prompt with the same style line, for example: *"Clean 2D anime, soft light, wooden desk with cardboard boxes, no on-screen text except what is named here."*
4. Name every label exactly: *"three boxes labelled [0], [1], [2]"*. Python counts from 0. A clip that shows 1, 2, 3 teaches the wrong thing.
5. Say what must be true at the end: *"box [2] is gone, only [0] and [1] are left"*.
6. A 6 second clip holds about 14 spoken words. For anything longer, ask for no speech. Pyro then speaks over the clip.
7. Put the clips in `clips/`, add them to the list in `clips.js`, and run `node clips.js teach-7-1`. This adds the voice, the captions and an even loudness.

## 3. Check it before it goes in

- [ ] Every line of code on the screen is real Python and gives exactly the result shown.
- [ ] Numbers on boxes start at 0, and `True` and `False` have a capital letter.
- [ ] Things that are removed really disappear.
- [ ] Every sentence is complete. Nothing is cut off at the end of a clip.
- [ ] The captions say the same as the voice.
- [ ] It makes sense with the sound off.
- [ ] No character, logo or voice belongs to someone else.

## 4. Put it in the game

1. Name it `teach-<module>-<lesson>.mp4`, counting from 1, with a `.jpg` of the same name. The commands above do this for you.
2. In `game/js/academy.js`, add the three key points to that lesson as `teach: [[heading, sentence, example], ...]`.
3. Run `node --test game/tests/*.test.js`. The Learn step appears by itself.
