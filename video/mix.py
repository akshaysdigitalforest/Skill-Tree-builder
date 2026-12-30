"""Mixes one film's sound in stereo: the voices, plus music and effects made here from plain waves. Usage: mix.py plan.json out.wav"""
import json, sys
import numpy as np, soundfile as sf

SR = 48000
plan = json.load(open(sys.argv[1]))
N = int(plan["length"] * SR)
rng = np.random.default_rng(3)
music, fx, voice, wet = (np.zeros((N, 2)) for _ in range(4))

def T(d): return np.arange(int(d * SR)) / SR
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def add(buf, at, x, g=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[: max(0, N - i)]
    a = (pan + 1) * np.pi / 4
    buf[i : i + len(x), 0] += x * g * np.cos(a) * 1.414
    buf[i : i + len(x), 1] += x * g * np.sin(a) * 1.414
def lp(x, f):  # soft low-pass, done on the spectrum
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (q / f) ** 4), len(x))
def hp(x, f): return x - lp(x, f)
def noise(d): return rng.standard_normal(int(d * SR))
def conv(x, h):
    n = len(x) + len(h); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[: len(x)]
def room(d, bright): return lp(noise(d) * np.exp(-6.5 * T(d) / d), bright) / np.sqrt(d * SR) * 2.2
def bell(f, d): t = T(d); return (np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-6*t) + 0.2*np.sin(2*np.pi*f*2*t)) * np.exp(-5*t/d) * np.minimum(1, t/0.003)
def pluck(f, d): t = T(d); return sum(np.sin(2*np.pi*f*k*t) / k**1.6 * np.exp(-t*(4+2.2*k)) for k in range(1, 7)) * np.minimum(1, t/0.002)
def pad(f, d):
    t = T(d); e = np.minimum(1, t/0.6) * np.minimum(1, (d-t)/0.6)
    return lp(sum(((f*c*t + p) % 1)*2-1 for c, p in ((1, 0), (1.004, .3), (0.996, .7))), 900) * e
def kick(): t = T(0.28); return np.sin(2*np.pi*(48*t + 6*(1-np.exp(-30*t)))) * np.exp(-14*t)
def snap(): t = T(0.16); return hp(noise(0.16), 1500) * np.exp(-34*t) * 0.5 + np.sin(2*np.pi*190*t)*np.exp(-30*t)*0.5
def hat(): return hp(noise(0.05), 7000) * np.exp(-80*T(0.05))

def effect(name):
    if name == "wind": d = 5.6; t = T(d); return lp(noise(d), 500) * (0.5 + 0.35*np.sin(2*np.pi*0.23*t)) * np.minimum(1, t) * np.minimum(1, (d-t)/1.2) * 0.7
    if name == "step": t = T(0.16); return lp(noise(0.16), 700) * np.exp(-30*t) * 1.5
    if name == "rise": d = 1.3; t = T(d); return (lp(noise(d), 2600)*0.6 + 0.4*np.sin(2*np.pi*(90*t + 190*t**2))) * (t/d)**2.2
    if name == "boom": t = T(1.7); return np.sin(2*np.pi*(38*t + 9*(1-np.exp(-10*t))))*np.exp(-3.2*t)*1.3 + lp(noise(1.7), 900)*np.exp(-9*t)*0.9
    if name == "alarm": t = T(0.62); return np.tanh(3*np.sin(2*np.pi*np.where((t*6.4) % 1 < 0.5, 620, 470)*t)) * 0.3 * np.minimum(1, (0.62-t)/0.05)
    if name == "whoosh": d = 0.42; t = T(d); return hp(lp(noise(d), 2400), 250) * np.sin(np.pi*t/d)**2 * 1.2
    if name == "thud": t = T(0.32); return np.sin(2*np.pi*(62*t + 3*(1-np.exp(-30*t))))*np.exp(-13*t) + lp(noise(0.32), 900)*np.exp(-32*t)*0.6
    if name == "pop": t = T(0.13); return np.sin(2*np.pi*(320*t + 2600*t**2)) * np.exp(-22*t) * np.minimum(1, t/0.002) * 0.9
    if name == "sparkle": out = np.zeros(int(1.1*SR)); [out.__iadd__(np.pad(bell(hz(n), 0.6)*0.3, (int(k*0.055*SR), 0))[:len(out)] if len(np.pad(bell(hz(n), 0.6), (int(k*0.055*SR), 0))) >= len(out) else np.pad(np.pad(bell(hz(n), 0.6)*0.3, (int(k*0.055*SR), 0)), (0, len(out)-int(k*0.055*SR)-int(0.6*SR)))) for k, n in enumerate((84, 88, 91, 96, 100))]; return out
    if name == "key": t = T(0.05); return hp(noise(0.05), 1800) * np.exp(-95*t) * 0.55 + np.sin(2*np.pi*rng.choice((900, 1050, 1180))*t)*np.exp(-90*t)*0.3
    if name == "coin": return hp(bell(hz(95), 0.5), 800) * 0.35 + np.pad(bell(hz(100), 0.42), (int(0.5*SR)-int(0.42*SR), 0)) * 0.3
    notes, gap, d = {"happy": ((72, 76, 79, 84), 0.075, 0.7), "chime": ((67, 74, 79, 83, 86), 0.09, 1.7)}[name]
    out = np.zeros(int((gap*len(notes) + d)*SR))
    for k, n in enumerate(notes): b = bell(hz(n), d) * 0.36; i = int(k*gap*SR); out[i:i+len(b)] += b
    return out

LEVEL = {"wind": 0.16, "step": 0.3, "rise": 0.24, "boom": 0.62, "alarm": 0.3, "whoosh": 0.24, "thud": 0.42, "pop": 0.3, "sparkle": 0.26, "key": 0.3, "happy": 0.34, "chime": 0.36, "coin": 0.26}
for k, (at, name) in enumerate(plan["sfx"]):
    add(fx, at, effect(name), LEVEL[name], 0 if name in ("boom", "wind", "rise", "key") else (-0.35, 0.3, -0.1, 0.4)[k % 4])

# Music: a dark, slow pulse while there is danger, and a light bouncing groove once Pyro turns up.
calm = {"arrive", "drop", "byte"}; quiet = {"joke"}
at_shot = lambda t: next((s["id"] for s in reversed(plan["shots"]) if t >= s["t"] - 1e-6), plan["shots"][0]["id"])
beat = 60 / 108; DARK = [[33, 57, 60, 64], [29, 53, 57, 60]]; LIGHT = [[36, 60, 64, 67], [31, 59, 62, 67], [33, 57, 60, 64], [29, 57, 60, 65]]
K, S_, H_ = kick(), snap(), hat()
for b in range(int(plan["length"] / beat) + 1):
    t0 = b * beat; s = at_shot(t0); dark = s in calm
    c = (DARK if dark else LIGHT)[(b // (8 if dark else 4)) % (2 if dark else 4)]
    if b % 4 == 0:
        for k, n in enumerate(c[1:]): add(music, t0, pad(hz(n), beat * 4.6), 0.05 if dark else 0.035, (-0.6, 0.0, 0.6)[k])
        add(music, t0, lp(pad(hz(c[0] + 12), beat * 4.3), 260), 0.3 if dark else 0.12)
    if dark:
        if b % 2 == 0: add(music, t0, K, 0.4); add(music, t0 + beat * 0.34, K, 0.22)
        continue
    if s in quiet:
        if b % 2 == 0: add(music, t0, pluck(hz(c[1] + 12), 0.5), 0.1, -0.3)
        continue
    add(music, t0, K if b % 2 == 0 else S_, 0.36 if b % 2 == 0 else 0.13)
    add(music, t0, pluck(hz(c[0] + (12 if b % 4 != 3 else 19)), 0.42), 0.3)
    for h in range(2): add(music, t0 + (h + 0.08 * h) * beat / 2, H_, 0.05 + 0.03 * h, 0.35)
    for h, n in enumerate(((1, 3), (2, 1), (3, 2), (1, 2))[b % 4]): add(music, t0 + (h + 0.08 * h) * beat / 2, pluck(hz(c[n] + 12), 0.5), 0.1, -0.45 + 0.3 * h)

# Voices: every character gets their own place and a little of the room; Byte also gets a light speaker sound.
R = {k: (room(*v), room(*v)) for k, v in {"system": (1.5, 5200), "pyro": (0.45, 4200), "byte": (0.5, 3600)}.items()}
speaking = np.zeros(N)
for at, path, who in plan["voice"]:
    x, r = sf.read(path); n = int(len(x) * SR / r); x = np.interp(np.arange(n) * r / SR, np.arange(len(x)), x); x = np.concatenate([lp(x, 11000), np.zeros(int(1.5 * SR))])
    x = hp(x, 80 if who != "byte" else 210); loud = np.sort(np.abs(x[:n]))[int(n * 0.9)]; x = np.tanh(x * 0.3 / loud * 1.1) / 1.1
    if who == "byte":
        t = np.arange(len(x)) / SR; d = int(0.0085 * SR); e = np.concatenate([np.zeros(d), x[:-d]])
        x = 0.74 * x + 0.3 * e + 0.16 * x * np.sin(2 * np.pi * 62 * t); x = np.tanh(1.5 * x) / 1.35
    pan = {"system": 0, "pyro": 0.1, "byte": -0.12}[who]; add(voice, at, x, 0.95, pan)
    w = {"system": 0.36, "pyro": 0.13, "byte": 0.16}[who]
    for ch in (0, 1): y = np.zeros((len(x),)); y += conv(x, R[who][ch]) * w; i = int(at * SR); y = y[: max(0, N - i)]; wet[i : i + len(y), ch] += y
    i = int(at * SR); speaking[i : i + n] = 1
# The music steps back while someone is speaking.
g = int(0.28 * SR); duck = np.convolve(speaking, np.hanning(g) / np.hanning(g).sum(), "same") if N < 1 else np.fft.irfft(np.fft.rfft(speaking, N + g) * np.fft.rfft(np.hanning(g) / np.hanning(g).sum(), N + g), N + g)[g // 2 : g // 2 + N]
music *= (1 - 0.55 * duck)[:, None]; fx *= (1 - 0.3 * duck)[:, None]
end = np.minimum(1, (N - np.arange(N)) / (0.6 * SR))[:, None]
sf.write(sys.argv[2], np.tanh((voice + wet + 0.8 * music + fx) * end * 0.9), SR, subtype="PCM_16")
