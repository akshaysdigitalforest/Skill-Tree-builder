"""Speaks every line with Kokoro (Apache-2.0), a natural voice model that runs on this computer. Usage: voices.py lines.json out_dir model.onnx voices.bin"""
import json, os, sys, hashlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

VOICE = {  # who: (voice, speed). A mix of two voices makes a new one.
    "system": ([("af_heart", 0.65), ("bf_emma", 0.35)], 0.9),
    "pyro": ([("am_puck", 0.75), ("am_fenrir", 0.25)], 0.98),
    "byte": ([("am_michael", 0.6), ("am_onyx", 0.4)], 0.92),
}
GAP = {"|": 0.24, "||": 0.55}

def trim(x):
    loud = np.where(np.abs(x) > 0.012)[0]
    return x[max(0, loud[0] - 300): loud[-1] + 1400]

lines, out = json.load(open(sys.argv[1])), sys.argv[2]
k, SR = Kokoro(sys.argv[3], sys.argv[4]), 24000
os.makedirs(out, exist_ok=True)
for who, text in lines:
    path = os.path.join(out, hashlib.md5(f"{who}|{text}|{VOICE[who]}".encode()).hexdigest()[:12])
    if not os.path.exists(path + ".json"):
        mix, speed = VOICE[who]
        style = sum(k.get_voice_style(n) * w for n, w in mix)
        parts, starts, n = [], [], 0
        for bit in text.replace("||", "\n||\n").replace(" | ", "\n|\n").split("\n"):
            bit = bit.strip()
            x = np.zeros(int(GAP[bit] * SR), np.float32) if bit in GAP else trim(k.create(bit, voice=style, speed=speed, lang="en-gb" if who == "system" else "en-us")[0])
            if bit not in GAP:
                starts.append(n / SR)
            parts.append(x); n += len(x)
        x = np.concatenate(parts)
        sf.write(path + ".wav", x, SR)
        hop = SR // 30  # how loud the voice is in each film frame: this moves the mouths
        env = [float(np.sqrt(np.mean(x[i:i + hop] ** 2))) for i in range(0, len(x), hop)]
        top = max(env)
        json.dump({"who": who, "text": text, "wav": path + ".wav", "len": n / SR, "p": starts, "env": [round(min(1, e / top * 1.25), 3) for e in env]}, open(path + ".json", "w"))
    print(path + ".json")
