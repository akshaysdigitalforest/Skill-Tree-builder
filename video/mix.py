"""Mixes one film's sound: the voice, plus music and hits made here from plain waves. Usage: mix.py plan.json out.wav"""
import json, sys, wave
import numpy as np

SR = 44100
plan = json.load(open(sys.argv[1]))
N = int(plan["length"] * SR)
rng = np.random.default_rng(3)
music, voice = np.zeros(N), np.zeros(N)

def add(buf, at, x):
    i = int(at * SR)
    x = x[: max(0, len(buf) - i)]
    buf[i : i + len(x)] += x

def tone(f, d, shape="tri", attack=0.01):
    t = np.arange(int(d * SR)) / SR
    p = (f * t) % 1
    w = 2 * np.abs(2 * p - 1) - 1 if shape == "tri" else np.sin(2 * np.pi * f * t)
    return w * np.minimum(1, t / attack) * np.exp(-3.2 * t / d)

def hz(n):
    return 440 * 2 ** ((n - 69) / 12)

# Four slow chords with a quick pattern on top, so it moves without getting in the way of the voice.
CHORDS = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]]
beat = 60 / 104
for b in range(int(plan["length"] / beat) + 1):
    c = CHORDS[(b // 8) % 4]
    if b % 4 == 0:
        add(music, b * beat, 0.30 * tone(hz(c[0]), beat * 4, "sin", 0.03))
        add(music, b * beat, 0.10 * sum(tone(hz(n), beat * 4, "tri", 0.2) for n in c[1:]))
    for h in range(2):
        add(music, (b + h / 2) * beat, 0.11 * tone(hz(c[1 + (b * 2 + h) % 3] + 12), beat * 0.9))
    kick_t = np.arange(int(0.2 * SR)) / SR
    if b % 2 == 0:
        add(music, b * beat, 0.45 * np.sin(2 * np.pi * (46 * kick_t + 5 * (1 - np.exp(-28 * kick_t)))) * np.exp(-20 * kick_t))
for at in plan["cuts"]:  # a short rush of air at every cut
    t = np.arange(int(0.35 * SR)) / SR
    noise = np.convolve(rng.standard_normal(len(t)), np.ones(12) / 12, "same")
    add(music, max(0, at - 0.12), 0.35 * noise * np.sin(np.pi * t / 0.35) ** 2)
for at in plan["hits"]:
    t = np.arange(int(0.9 * SR)) / SR
    add(music, at, 0.8 * np.sin(2 * np.pi * (52 * t + 3 * (1 - np.exp(-14 * t)))) * np.exp(-5 * t))
    for k, n in enumerate((69, 72, 76, 81)):
        add(music, at + 0.05 + k * 0.05, 0.12 * tone(hz(n), 0.8))
for at, path in plan["voice"]:
    w = wave.open(path)
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    add(voice, at, x / (np.abs(x).max() or 1) * 0.8)

# The music steps back while the voice is speaking.
env = np.convolve(np.abs(voice), np.ones(SR // 5) / (SR // 5), "same")
music *= 1 - 0.62 * np.minimum(1, env / 0.05)
music *= np.minimum(1, (N - np.arange(N)) / (0.7 * SR))
out = np.tanh(1.05 * voice + 0.55 * music)
w = wave.open(sys.argv[2], "w")
w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32000).astype(np.int16).tobytes()); w.close()
