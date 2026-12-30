# Films for Rank E

Source of the films in `game/media`: the "Welcome to Python" cutscene (tall and wide), one intro for each other academy module, and the teaching films that open a lesson (`teach-<module>-<lesson>.mp4`). To make a new teaching film, follow [LESSON-VIDEOS.md](LESSON-VIDEOS.md). The game plays the finished `.mp4` files and does not need anything in this folder.

- `script.js`: every spoken line, who says it, and the sound effects. Start here to change the words.
- `lessons.js`: the teaching films, as words and a list of what happens. `teach.js`: the classroom that plays them.
- `clips.js`: makes a teaching film from ready clips in `clips/`, such as the ones from Google Flow.
- `portrait.js`: draws the still pictures of Pyro for the game's screens.
- `voices.py`: records the lines, and measures how open the mouth should be in each frame.
- `actors.js`: the hunter, Byte and Pyro. `stage.js`: the gate, the hall, light and particles. `film.js`: what happens in every shot.
- `mix.py`: music and effects, made from plain waves, mixed with the voices. `build.js`: puts it together.

## Make them again

You need Node 22, FFmpeg, Python 3.10 or newer, and the DejaVu Sans Mono font (for the code signs).

```
cd video
npm install
npx playwright install chromium
pip install kokoro-onnx soundfile
mkdir kokoro && cd kokoro
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd ..
node build.js                          # all films
node build.js module-4                 # one film
node build.js module-4 --still 3,8     # only still pictures at 3 s and 8 s, in build/
node build.js module-4 --sound         # only the sound, in build/
node clips.js teach-7-1                # a film made from ready clips
node portrait.js                       # the pictures of Pyro
```

`KOKORO` can point to another folder for the two voice files, and `KOKORO_PYTHON` to another Python.

The pictures are 3D scenes drawn with [three.js](https://threejs.org) (MIT), one frame at a time. The voices are [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), a computer voice that sounds close to a person. To use a real person instead, record each line and return those recordings from `voices.py`. The mouths follow whatever recording is used.

Fonts: Dela Gothic One and M PLUS 1, both SIL Open Font License 1.1.
