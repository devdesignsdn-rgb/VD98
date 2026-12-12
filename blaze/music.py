# Original 20s beat for the Blaze Reel, 120 BPM, A minor. Synthesised from scratch (no samples).
import numpy as np, soundfile as sf, sys
SR = 44100; DUR = 20.0; BPM = 120; B = 60 / BPM
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(3)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def kick(big=False):
    n = int(SR * (0.9 if big else 0.45)); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / (0.35 if big else 0.16))
    return np.tanh(s * (2.2 if big else 1.6))

def snare():
    n = int(SR * 0.25); t = np.arange(n) / SR
    noise = rng.standard_normal(n); noise = np.convolve(noise, [1, -0.9], 'same')
    return 0.55 * noise * np.exp(-t / 0.07) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)

def hat(open_=False):
    n = int(SR * (0.18 if open_ else 0.05)); t = np.arange(n) / SR
    h = np.diff(rng.standard_normal(n + 1)); return h * np.exp(-t / (0.06 if open_ else 0.012)) * 0.35

def note(freq, dur, kind='bass'):
    n = int(SR * dur); t = np.arange(n) / SR
    if kind == 'bass':
        s = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * 2 * freq * t)
        return np.tanh(1.5 * s) * env(n, 0.005, dur * 0.8)
    if kind == 'pluck':
        s = sum(np.sin(2 * np.pi * freq * k * t) / k ** 1.5 for k in range(1, 6))
        return s * env(n, 0.002, 0.18)
    if kind == 'pad':
        s = sum(np.sin(2 * np.pi * freq * (1 + d) * t) for d in (-0.004, 0, 0.004)) / 3
        a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8)
        return s * a

def riser(t0, t1):
    n = int(SR * (t1 - t0)); t = np.arange(n) / SR; x = t / (t1 - t0)
    noise = rng.standard_normal(n) * x ** 2 * 0.25
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * x ** 2) / SR) * x ** 3 * 0.15
    add(noise + tone, t0)

def boom(t0):
    add(kick(True), t0, 1.0)
    n = int(SR * 1.2); tt = np.arange(n) / SR
    add(rng.standard_normal(n) * np.exp(-tt / 0.25) * 0.18, t0)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
A2, C3, G2, E2 = 45, 48, 43, 40
roots = [A2, A2, C3, G2, A2, A2, E2, G2]

# Intro 0–3: low pad, ticking hats, riser
add(note(hz(A2 + 12), 3.0, 'pad'), 0, 0.22, -0.2); add(note(hz(A2 + 19), 3.0, 'pad'), 0, 0.15, 0.2)
for k in range(6): add(hat(), k * B, 0.6)
riser(1.5, 3.0)
# Hits on the hook words
for t0 in (0.15, 0.5, 1.0, 1.5): add(kick(), t0, 0.55)
boom(3.0)
# Build 3–4.5
for k in range(6): add(snare(), 3.0 + k * B / 2, 0.15 + 0.07 * k)
riser(3.25, 4.5)
boom(4.5)
# Groove 4.5–15
t = 4.5; bar = 0
while t < 15 - 1e-6:
    for beat in range(4):
        tb = t + beat * B
        if tb >= 15: break
        if beat in (0, 2): add(kick(), tb, 0.9)
        if beat == 3 and bar % 2: add(kick(), tb + B / 2, 0.6)
        if beat in (1, 3): add(snare(), tb, 0.7)
        for h in range(2): add(hat(open_=(h == 1 and beat == 3)), tb + h * B / 2, 0.8, 0.3)
        r = roots[(bar * 2 + beat // 2) % len(roots)]
        if beat in (0, 2): add(note(hz(r), B * 1.8, 'bass'), tb, 0.45)
        mel = [0, 3, 7, 10][(beat + bar) % 4]
        add(note(hz(r + 24 + mel), B, 'pluck'), tb + B / 2, 0.16, -0.35)
    t += 4 * B; bar += 1
# Word hits on Bold / Smoky / Smooth
for t0 in (11.5, 12.5, 13.5): add(kick(True), t0, 0.3)
boom(15.0)
# Outro 15–20: pad + soft kick, fade
add(note(hz(A2 + 12), 5.0, 'pad'), 15, 0.25, -0.2); add(note(hz(A2 + 19), 5.0, 'pad'), 15, 0.18, 0.2)
add(note(hz(A2 + 24), 5.0, 'pad'), 15, 0.12)
for k in range(8): add(kick(), 15.5 + k * B, 0.35); add(hat(), 15.5 + k * B + B / 2, 0.4)

mix = np.stack([L, R], 1)
fade = np.ones(N); fn = int(SR * 2.5); fade[-fn:] = np.linspace(1, 0, fn)
mix *= fade[:, None]
mix = np.tanh(mix * 0.9); mix /= np.abs(mix).max() / 0.89
sf.write(sys.argv[1], mix, SR)
print("music ok")
