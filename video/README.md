# Films for Rank E

Source of the short films in `game/media`: the "Welcome to Python" cutscene (tall and wide) and one intro for each other academy module. The game plays the finished `.mp4` files and does not need anything in this folder.

- `films.js`: every word, picture and move. Start here to change a film.
- `film.css`: the look. `mix.py`: music and hits, made from plain waves. `build.js`: puts it together.

## Make them again

You need Node 22, Python 3 with numpy, FFmpeg and `pico2wave` (`apt install libttspico-utils`).

```
cd video
npm install
node build.js                      # all films
node build.js module-4             # one film
node build.js module-4 --snap      # only still pictures, for a quick look
```

Films are HTML pages drawn frame by frame with [HyperFrames](https://github.com/heygen-com/hyperframes). To finish them with [ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill), as the current ones were, set `FFMPEG_SKILL` to the path of its `bin/ffmpeg-skill.js`. Without it, plain FFmpeg does that step.

The voice is SVOX Pico, a computer voice. To use a person's voice, record each `say` line and put the recordings in place of the `pico2wave` step.

Fonts: Dela Gothic One and M PLUS 1, both SIL Open Font License 1.1.
