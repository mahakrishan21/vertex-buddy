#!/usr/bin/env python3
"""Hello, Vertex: the soundtrack (music and designed sounds; no voice), synthesised here.

Every sound answers a cue in video/storyboard/timeline-hello.json (written by bin/make build hello) and every time is read from
that file, so when the picture is retimed the sound follows: run this again, then build again. No samples, no downloads.
The tools and instruments are the ones in audio/score_promo.py (which came from the FORMA films); the music is new.

    bin/make music hello        (or: cd video/source && . bin/env.sh && "$HYPERFRAMES_PYTHON" audio/score_hello.py)

Reads   video/storyboard/timeline-hello.json            cues, the grid (120 BPM)
Writes  video/assets/audio/music/vertex-mix-hello.wav   the mix after the limiter (48 kHz, stereo, 24-bit)
        video/assets/audio/music/vertex-mix-hello.json  what was made: the timeline's SHA-256, every cue used, loudness

The film in sound, light and playful, in C major at 120 BPM. It opens almost silent: a sleepy pad, a tap, two notes as Vertex
wakes, a warm chord on "Hello, Vertex." From the pick-up a small plucked groove runs (bass, off-beat chords, hats, claps): a click
on the grab, air as the display slides in, a soft thud on the drop. The colours each get a chord a step higher than the last, and
the five in a row get five rising notes. For "needs you" the groove stops: one chime (the app chimes too), a slow pulse, a rise,
the click, a breath of silence. The window arrives on a bright hit and the groove returns with a lead; the four characters slide
in on four rising notes; the twelve faces tick by in triplets. "No hooks." and "Nothing sent anywhere." are two hits on silence.
The pat is two happy notes, and the name resolves to C with bells and a long tail.
It is measured (BS.1770 loudness, true peak), never listened to.
"""
import argparse, hashlib, json, os, sys, zlib
from math import gcd
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import soundfile as sf

SR = 48000
SEED = 20261214
TARGET_LUFS, LIMIT_AT = -15.5, -3.8          # the master (bin/make) raises it to -15 LUFS with one fixed gain; the limiter leaves the room for that
CLEAR_DB, BAND, MAX_DUCK_DB, MAX_LIFT_DB = 9.0, (250.0, 5000.0), 9.5, 2.0   # v2: the arrangement thins under a voice line; the speech band dips 9.5 dB at most (8 in the FORMA film; the session rows land under a voice line here)
HERE = os.path.dirname(os.path.abspath(__file__)); VIDEO = os.path.abspath(os.path.join(HERE, '..', '..'))
ap = argparse.ArgumentParser(); ap.add_argument('timeline', nargs='?', default=os.path.join(VIDEO, 'storyboard', 'timeline-hello.json'))
ap.add_argument('--out', default=os.path.join(VIDEO, 'assets', 'audio', 'music')); args = ap.parse_args()

# ------------------------------------------------------------------------------------------------ tools (as in score_story.py)
def rng_for(name): return np.random.default_rng([SEED, zlib.crc32(name.encode())])
def db(x): return 10.0 ** (np.asarray(x, float) / 20.0)
def todb(x): return 20.0 * np.log10(max(float(x), 1e-12))
def midi(n): return 440.0 * 2.0 ** ((n - 69) / 12.0)
def secs(n): return np.arange(n) / SR
def ease(u): u = np.clip(u, 0.0, 1.0); return u * u * (3.0 - 2.0 * u)
def _sos(kind, fc, order): return signal.butter(order, np.clip(fc, 8.0, SR * 0.49), kind, fs=SR, output='sos')
def lp(x, fc, order=2): return signal.sosfiltfilt(_sos('low', fc, order), x, axis=0)
def hp(x, fc, order=2): return signal.sosfiltfilt(_sos('high', fc, order), x, axis=0)
def bp(x, lo, hi, order=2): return signal.sosfiltfilt(_sos('band', [lo, hi], order), x, axis=0)
def speech_band(x): return signal.sosfiltfilt(signal.butter(2, BAND, 'band', fs=SR, output='sos'), x, axis=0)
def kweight(x):
    x = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585], x, axis=0)
    return signal.lfilter([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621], x, axis=0)
def lufs(z): return -0.691 + 10.0 * np.log10(np.maximum(z, 1e-12))
def integrated(x):
    k = np.sum(kweight(x) ** 2, axis=1); p = np.concatenate([[0.0], np.cumsum(k)]); b, h = int(0.4 * SR), int(0.1 * SR); s = np.arange(0, len(x) - b + 1, h)
    z = (p[s + b] - p[s]) / b; keep = lufs(z) > -70.0
    if not keep.any(): return -70.0
    keep &= lufs(z) > lufs(np.mean(z[keep])) - 10.0
    return float(lufs(np.mean(z[keep])))
def true_peak(x): return todb(np.max(np.abs(signal.resample_poly(x, 4, 1, axis=0))))
def limiter(x, ceiling):
    up = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(axis=1); pk = np.maximum(up[: 4 * len(x)].reshape(-1, 4).max(axis=1), np.abs(x).max(axis=1))
    need = 20.0 * np.log10(np.maximum(pk / db(ceiling), 1.0))
    if need.max() <= 0.0: return x, np.zeros(len(x))
    look = int(0.005 * SR); held = maximum_filter1d(need, 2 * look + 1); idx = np.arange(len(x)) * (60.0 / SR)
    gr = uniform_filter1d(np.maximum(np.maximum.accumulate(held + idx) - idx, 0.0), look)
    return x * db(-gr)[:, None], gr
def _prime(n):
    while any(n % q == 0 for q in range(2, int(n ** 0.5) + 1)): n += 1
    return n
def fdn_ir(seconds, delays_ms, rt60, hf_ratio, predelay_ms, lowcut):
    """score_story.py's eight-line feedback delay network, two inputs, two outputs (without its all-passes)."""
    d = np.array([_prime(int(ms * SR / 1000.0)) for ms in delays_ms]); K = len(d); B = int(d.min()); off = int(d.max()); n = int(seconds * SR)
    A = np.eye(K) - (2.0 / K) * np.ones((K, K)); g = 10.0 ** (-3.0 * d / (SR * rt60)); p = np.clip((np.log(10.0) / 4.0) * np.log10(g) * (1.0 - 1.0 / hf_ratio ** 2), 0.0, 0.95)
    cL = np.array([1, -1, 1, -1, 1, -1, 1, -1.0]); cR = np.array([1, 1, -1, -1, 1, 1, -1, -1.0]); irs = []
    for b_in in (np.array([1, 0, 1, 0, 1, 0, 1, 0.0]), np.array([0, 1, 0, 1, 0, 1, 0, 1.0])):
        buf = np.zeros((K, n + off + B)); buf[:, off] = b_in; zi = np.zeros(K); o = np.zeros((n, 2))
        for s in range(0, n, B):
            L = min(B, n - s); y = np.empty((K, L))
            for i in range(K):
                y[i], z = signal.lfilter([g[i] * (1.0 - p[i])], [1.0, -p[i]], buf[i, s + off - d[i]: s + off - d[i] + L], zi=[zi[i]]); zi[i] = z[0]
            buf[:, s + off: s + off + L] += A @ y; o[s:s + L, 0] = cL @ y; o[s:s + L, 1] = cR @ y
        o = signal.sosfilt(_sos('high', lowcut, 2), o, axis=0); o = np.concatenate([np.zeros((int(predelay_ms * SR / 1000.0), 2)), o])[:n]
        o *= (1.0 - ease((secs(n) - seconds * 0.85) / (seconds * 0.15)))[:, None]; irs.append(o / np.sqrt(np.sum(o * o) / 2.0))
    return irs
HALL = fdn_ir(3.0, [19.3, 23.9, 29.9, 37.1, 43.7, 53.3, 61.7, 71.3], 2.4, 0.35, 12.0, 120.0)
ROOM = fdn_ir(0.9, [5.3, 6.7, 8.3, 9.7, 11.9, 13.7, 16.1, 18.7], 0.5, 0.5, 4.0, 150.0)
def verb(x, ir, wet):
    """x mono or stereo -> stereo with the reverb's return added at wet."""
    if x.ndim == 1: x = np.stack([x, x], axis=1)
    L = signal.fftconvolve(x[:, 0], ir[0][:, 0])[: len(x)] + signal.fftconvolve(x[:, 1], ir[1][:, 0])[: len(x)]
    R = signal.fftconvolve(x[:, 0], ir[0][:, 1])[: len(x)] + signal.fftconvolve(x[:, 1], ir[1][:, 1])[: len(x)]
    return x + wet * 0.5 * np.stack([L, R], axis=1)

# ------------------------------------------------------------------------------------------------ the timeline
tl = json.load(open(args.timeline)); TL_HASH = hashlib.sha256(open(args.timeline, 'rb').read()).hexdigest()
DUR = float(tl['duration']); N = int(round(DUR * SR)); CUES = tl['cues']; BEATS = tl.get('beat', [])
def of(kind): return [c for c in CUES if c['type'] == kind]
def one(cid): return next(c for c in CUES if c['id'] == cid)
USED = []
VWIN = [(c['t'] - 0.15, c['t'] + float(c.get('dur', 2.0)) + 0.2) for c in CUES if c['type'] == 'voice']
def vo(t): return any(a <= t < b for a, b in VWIN)        # a voice line is speaking (or about to)
def used(c, what): USED.append({'type': c['type'], 'id': c['id'], 't': c['t'], 'sound': what})
MUS = np.zeros((N, 2)); FX = np.zeros((N, 2))
def add(buf, t, x, gain=1.0, pan=0.0):
    i = int(round(t * SR)); x = x if x.ndim == 2 else np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.4142, x * np.sin((pan + 1) * np.pi / 4) * 1.4142], axis=1)
    if i >= N: return
    a, b = max(i, 0), min(i + len(x), N); buf[a:b] += gain * x[a - i: b - i]
def env(n, a, r, hold=None):
    t = secs(n); e = np.minimum(1.0, t / max(a, 1e-4)); d = n / SR
    return e * np.clip((d - t) / max(r, 1e-4), 0.0, 1.0) if hold is None else e * np.exp(-np.maximum(t - a, 0) / hold)

# ------------------------------------------------------------------------------------------------ instruments
def mixn(*xs):
    """sum of sounds of different lengths (mono or stereo) as one stereo sound"""
    xs = [x if x.ndim == 2 else np.stack([x, x], axis=1) for x in xs]; n = max(len(x) for x in xs); o = np.zeros((n, 2))
    for x in xs: o[: len(x)] += x
    return o
def saw(f, n, ph=0.0): return 2.0 * ((f * secs(n) + ph) % 1.0) - 1.0
def pad(notes, dur, a=0.6, r=0.9, bright=2600.0, name='pad'):
    n = int(dur * SR); r_ = rng_for(name); out = np.zeros((n, 2))
    for m in notes:
        f = midi(m)
        for k, (det, pn) in enumerate([(-9, -0.6), (0, 0.0), (8, 0.6)]):
            x = saw(f * 2 ** (det / 1200.0), n, r_.random()); g = 0.5 if k != 1 else 0.7
            out[:, 0] += x * g * np.cos((pn + 1) * np.pi / 4); out[:, 1] += x * g * np.sin((pn + 1) * np.pi / 4)
    out = lp(out, bright, 2) * env(n, a, r)[:, None]
    lfo = 1.0 + 0.06 * np.sin(2 * np.pi * 0.23 * secs(n))[:, None]
    return out * lfo / (len(notes) * 1.6)
def pluck(m, dur=0.6, bright=1.0, name='pl'):
    n = int(dur * SR); t = secs(n); f = midi(m)
    x = np.sin(2 * np.pi * f * t + (1.6 * bright) * np.exp(-t / 0.05) * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t / 0.22)
    x += 0.25 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.06)
    return x * np.minimum(1, t / 0.002)
def bell(m, dur=2.2, name='bell'):
    n = int(dur * SR); t = secs(n); f = midi(m)
    x = np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t / 0.4) * np.sin(2 * np.pi * 3.5 * f * t)) * np.exp(-t / 0.9)
    x += 0.35 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.35)
    return x * np.minimum(1, t / 0.003)
def kick(dur=0.45, punch=1.0):
    n = int(dur * SR); t = secs(n); f = 46 + 110 * np.exp(-t / 0.035) * punch
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16); x += 0.3 * np.exp(-t / 0.004) * rng_for('kclick').standard_normal(n) * 0.3
    return np.tanh(1.6 * x) / np.tanh(1.6)
def hat(dur=0.08, name='hat'):
    n = int(dur * SR); x = hp(rng_for(name).standard_normal(n), 7000, 2) * np.exp(-secs(n) / 0.022); return x * 0.6
def clap(name='clap'):
    n = int(0.3 * SR); r = rng_for(name); x = bp(r.standard_normal(n), 900, 4500, 2); t = secs(n)
    e = sum(np.exp(-np.maximum(t - o, 0) / 0.008) * (t >= o) for o in (0, 0.011, 0.022)) + 0.6 * np.exp(-np.maximum(t - 0.03, 0) / 0.09) * (t >= 0.03)
    return x * e * 0.7
def tick(m, name='tick'):
    n = int(0.09 * SR); t = secs(n); f = midi(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.008)
    x += 0.25 * hp(rng_for(name).standard_normal(n), 3000) * np.exp(-t / 0.004)
    return x
def click(name='click'):
    n = int(0.06 * SR); t = secs(n); x = np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.006) + 0.6 * bp(rng_for(name).standard_normal(n), 1500, 7000) * np.exp(-t / 0.004)
    return x
def keytap(name):
    n = int(0.035 * SR); t = secs(n); r = rng_for(name); return bp(r.standard_normal(n), 1800 + 900 * r.random(), 6500) * np.exp(-t / 0.006) * (0.6 + 0.4 * r.random())
def whoosh(dur, up=True, name='wh', lo=300.0, hi=5000.0):
    n = int(dur * SR); r = rng_for(name); x = np.stack([r.standard_normal(n), r.standard_normal(n)], axis=1); t = secs(n) / dur
    fc = (lo * (hi / lo) ** (t if up else 1 - t)); out = np.zeros_like(x); k = 10
    for i in range(k):
        a, b = i * n // k, (i + 1) * n // k; pad_ = 2000; a0, b0 = max(0, a - pad_), min(n, b + pad_)
        f0 = float(np.median(fc[a:b])); seg = bp(x[a0:b0], max(80, f0 * 0.6), min(SR * 0.45, f0 * 1.6), 2); out[a:b] = seg[a - a0: a - a0 + (b - a)]
    e = np.sin(np.pi * np.clip(t, 0, 1)) ** 1.5 if up else np.exp(-t * 3) * np.minimum(1, t * 30)
    return out * e[:, None] * 0.9
def pen(dur, name='pen'):
    n = int(dur * SR); r = rng_for(name); x = bp(r.standard_normal(n), 2200, 7000, 2); t = secs(n)
    strokes = np.zeros(n); pos = 0
    while pos < n:
        L = int((0.05 + 0.12 * r.random()) * SR); g = int((0.02 + 0.06 * r.random()) * SR); e = np.sin(np.pi * np.linspace(0, 1, min(L, n - pos))) ** 0.7
        strokes[pos: pos + len(e)] = e * (0.5 + 0.5 * r.random()); pos += L + g
    return x * strokes * env(n, 0.03, 0.1)
def sub(m, dur, a=0.01, r=0.4):
    n = int(dur * SR); t = secs(n); return np.sin(2 * np.pi * midi(m) * t) * env(n, a, r)
def riser(dur, name='rise'):
    n = int(dur * SR); t = secs(n) / dur; x = whoosh(dur, True, name, 400, 9000); return x * (t ** 2.2)[:, None] / max(1e-9, np.max(np.abs(x)))


# ------------------------------------------------------------------------------------------------ harmony and helpers
C, Am, F, G, Dm, Em = [48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 53, 57, 60, 65], [43, 55, 59, 62, 67], [50, 57, 62, 65, 69], [52, 59, 64, 67, 71]
BT = 60.0 / float((tl.get('beat') or {}).get('bpm', 120)); BAR = 4 * BT
PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
def cue(i): return one(i)['t']
def ring(x, total):
    """the sound followed by silence up to `total` seconds, so a reverb after it has room to ring"""
    x = x if x.ndim == 2 else np.stack([x, x], axis=1); n = int(total * SR); return x if len(x) >= n else np.concatenate([x, np.zeros((n - len(x), 2))])
def mono2(x): return x[:, None] * np.ones((1, 2))
def stab(t, ch, g=0.4, bright=4200.0, dur=0.5, name='st'):
    add(MUS, t - 0.005, verb(pad(ch[1:] + [ch[2] + 12], dur, a=0.004, r=dur * 0.8, bright=bright, name=name) * 2.0, ROOM, 0.3), g)
def bass(t, m, g=0.26, dur=0.4, name='b'):
    add(MUS, t, pluck(m, dur, 0.5, name), g); add(MUS, t, mono2(sub(m - 12, dur * 0.9, 0.005, dur * 0.6)), g * 0.55)
def root_of(ch): return ch[0] if ch[0] >= 43 else ch[0] + 12
def groove(t0, t1, chords, lvl=1.0, kick4=False, claps=True, hats=True, stabs=True, basson=True, tag='g'):
    """bars of four beats from t0 to t1, one chord a bar: kick, claps on two and four, hats on the eighths, a bass that pushes, chords off the beat"""
    b = 0; t = t0
    while t < t1 - 1e-6:
        ch = chords[b % len(chords)]; r = root_of(ch)
        for k in range(4):
            tb = t + k * BT
            if tb >= t1 - 1e-6: break
            if kick4 or k in (0, 2): add(MUS, tb, kick(0.4, 1.0), 0.33 * lvl)
            if claps and k in (1, 3): add(MUS, tb, verb(clap('%sc%d%d' % (tag, b, k)), ROOM, 0.25), 0.21 * lvl)
            if hats:
                add(MUS, tb, hat(0.05, '%sh%d%d' % (tag, b, k)), 0.09 * lvl, pan=0.2); add(MUS, tb + BT / 2, hat(0.07, '%sH%d%d' % (tag, b, k)), 0.14 * lvl, pan=-0.2)
        if basson:
            for off, m, g in ((0.0, r, 0.24), (1.5 * BT, r, 0.21), (2.5 * BT, r + 7 if r + 7 <= 55 else r - 5, 0.20), (3.5 * BT, r, 0.16)):
                if t + off < t1 - 1e-6: bass(t + off, m, g * lvl, 0.34, '%sb%d%d' % (tag, b, int(off * 8)))
        if stabs:
            for off in (0.5 * BT, 2.5 * BT):
                if t + off < t1 - 1e-6: stab(t + off, ch, 0.19 * lvl, 3200.0, 0.26, '%ss%d%d' % (tag, b, int(off * 8)))
        t += BAR; b += 1
def lead(t0, notes, g=0.15, tag='ld'):
    """a little tune in plucks: (beats from t0, midi note)"""
    for i, (bt, m) in enumerate(notes): add(MUS, t0 + bt * BT, verb(pluck(m, 0.5, 1.0, '%s%d' % (tag, i)), HALL, 0.35), g, pan=0.25 * np.sin(i * 1.7))

# ------------------------------------------------------------------------------------------------ the score
# 1. the wake: almost silent. A sleepy pad, the tap, two notes up as it wakes, a warm chord on "Hello, Vertex."
add(MUS, 0.0, verb(pad([48, 55, 62, 64], 2.3, a=1.0, r=0.7, bright=900.0, name='sleep'), HALL, 0.5), 0.22)
tap = cue('wake-tap'); add(FX, tap - 0.004, verb(click('tap'), ROOM, 0.3), 0.5); add(FX, tap, pluck(60, 0.3, 0.6, 'tapb'), 0.24)
for i, m in enumerate((72, 79)): add(FX, tap + 0.17 + 0.14 * i, verb(pluck(m, 0.55, 1.0, 'wk%d' % i), HALL, 0.4), 0.25)
used(one('wake-tap'), 'the tap: a click and a low pluck; then two notes up as it wakes')
h = cue('hello'); add(MUS, h, verb(pad([48, 55, 60, 64, 67, 72], 1.9, a=0.05, r=0.9, bright=3200.0, name='hello'), HALL, 0.5), 0.36)
for i, m in enumerate((72, 76, 79, 84, 88)): add(FX, h + 0.11 * i, verb(pluck(m, 0.6, 1.0, 'ha%d' % i), HALL, 0.4), 0.13, pan=-0.3 + 0.15 * i)
used(one('hello'), 'a warm C chord and five notes rising')
add(FX, 3.5, riser(0.5, 'pre-a'), 0.15)
# 2. the pick-up and the desktop: the groove, light at first, fuller when the camera moves closer
groove(4.0, 8.0, [C, Am], lvl=0.78, tag='a')
groove(8.0, 14.0, [F, G, C], lvl=1.0, tag='b')
lead(8.0, [(0, 76), (1.5, 79), (2.5, 76), (4, 72), (5.5, 76), (6.5, 79), (8, 84), (9.5, 79), (10.5, 76)], 0.12, 'la')
c = one('grab'); add(FX, c['t'] - 0.004, verb(click('grab'), ROOM, 0.3), 0.5); add(FX, c['t'], pluck(55, 0.25, 0.8, 'grabp'), 0.2); used(c, 'the grab: a click')
c = one('display-in'); add(FX, c['t'] - 0.05, whoosh(0.85, True, 'dsp', 300.0, 5200.0), 0.26); used(c, 'air as the display slides in')
c = one('drop'); add(FX, c['t'], kick(0.5, 1.2) * 0.9, 0.42); add(FX, c['t'] + 0.02, verb(pluck(67, 0.4, 0.8, 'dr1'), ROOM, 0.4), 0.2); add(FX, c['t'] + 0.14, verb(pluck(60, 0.5, 0.8, 'dr2'), ROOM, 0.4), 0.2); used(c, 'the drop: a soft thud and two notes down')
c = one('closer'); add(FX, c['t'], whoosh(0.9, True, 'closer', 200.0, 2400.0), 0.14); used(c, 'a low air as the camera moves closer')
c = one('window-over'); add(FX, c['t'] - 0.03, whoosh(0.5, True, 'win2', 900.0, 8000.0), 0.2); used(c, 'a swish')
c = one('full-screen'); add(FX, c['t'] - 0.03, whoosh(0.6, True, 'full', 500.0, 7000.0), 0.22); add(FX, c['t'] + 0.5, mono2(sub(36, 0.6, 0.005, 0.5)), 0.3); used(c, 'a swish and a low note as the app fills the screen')
# 3. the colours: four on the floor; each colour is a chord a step higher than the last
groove(14.0, 20.0, [C, Em, F], lvl=1.0, kick4=True, stabs=False, basson=False, tag='c')
for i, c in enumerate(of('state')):
    ch = [C, Dm, Em, F][i % 4]; stab(c['t'], ch, 0.33, 5200.0, 0.7, 'state%d' % i); add(FX, c['t'], verb(bell(ch[2] + 24, 1.6, 'sb%d' % i), HALL, 0.5), 0.11)
    add(FX, c['t'] - 0.12, whoosh(0.24, True, 'sw%d' % i, 900.0, 9000.0), 0.13)
    for k in range(3): bass(c['t'] + k * BT, root_of(ch), 0.20 if k == 0 else 0.17, 0.34, 'cb%d%d' % (i, k))
    used(c, 'a chord, a bell and a swish, a step higher each time')
# 4. the five in a row: five rising notes; the groove on G, then it stops
c = one('five'); groove(c['t'], 24.0, [G, G], lvl=0.92, kick4=True, tag='d')
for i, m in enumerate((67, 69, 71, 74, 76)): add(FX, c['t'] + 0.05 + 0.09 * i, verb(pluck(m + 12, 0.7, 1.0, 'five%d' % i), HALL, 0.4), 0.2, pan=-0.5 + 0.25 * i)
used(c, 'five notes rising, left to right')
lead(20.0, [(2, 79), (3, 83), (4, 86), (5.5, 83), (6.5, 79)], 0.11, 'lb'); add(FX, 23.5, riser(0.5, 'pre-need'), 0.16)
# 5. one needs you: the groove stops. One chime (the app chimes too), a slow pulse, a rise, the click, a breath of silence
c = one('bubble'); nt = cue('click')
add(MUS, 24.0, verb(pad([45, 52, 57, 60, 64], nt - 24.0 + 0.1, a=0.3, r=0.12, bright=1500.0, name='needpad'), HALL, 0.4), 0.26)
add(FX, c['t'], verb(bell(88, 1.8, 'ch1'), HALL, 0.5), 0.17); add(FX, c['t'] + 0.13, verb(bell(83, 2.0, 'ch2'), HALL, 0.5), 0.15); add(FX, c['t'] - 0.02, pluck(72, 0.2, 1.0, 'pop'), 0.14); used(c, 'the bubble: a pop and a two-note chime')
k = 0; t = 24.5
while t < nt - 0.05:
    lv = 0.5 + 0.5 * (t - 24.5) / max(0.1, nt - 24.5); add(MUS, t, kick(0.35, 0.7), 0.26 * lv); add(MUS, t, mono2(sub(33, 0.35, 0.005, 0.3)), 0.22 * lv)
    if t >= 25.5: add(MUS, t + BT / 2, hat(0.06, 'nh%d' % k), 0.12 * lv)
    if k % 2 == 1: add(FX, t, verb(pluck(76, 0.4, 1.0, 'np%d' % k), HALL, 0.4), 0.10 * lv)
    t += BT; k += 1
add(FX, nt - 0.5, riser(0.5, 'pre-click'), 0.2)
c = one('click'); add(FX, c['t'] - 0.004, verb(click('clk'), ROOM, 0.3), 0.62); add(FX, c['t'], kick(0.3, 0.9), 0.3); used(c, 'the click, then half a second of nothing')
# 6. the window comes to you: a bright hit, and the groove returns with a lead
c = one('window'); j = c['t']
add(FX, j, kick(0.7, 1.3) * 0.9, 0.22); stab(j, C, 0.34, 6000.0, 0.9, 'jhit'); add(FX, j, verb(bell(84, 2.6, 'jb1') + bell(91, 2.6, 'jb2') * 0.6, HALL, 0.7), 0.12); add(FX, j, whoosh(0.7, False, 'jwh', 500.0, 6000.0), 0.16)
used(c, 'the hit: a kick, a bright C chord, bells')
groove(j, 32.0, [C, G], lvl=1.0, kick4=True, tag='e')
for k in range(12): add(FX, j + 0.5 + k * BT / 4, pluck(72 + PENTA[k % len(PENTA)], 0.18, 1.0, 'run%d' % k), 0.07 + 0.006 * k, pan=0.3 * np.sin(k))      # the tests run
add(FX, j + 2.0, verb(bell(88, 1.6, 'ok1') + bell(95, 1.6, 'ok2') * 0.5, HALL, 0.5), 0.14)                                                             # and pass
lead(j, [(1, 76), (2.5, 79), (5, 84), (6, 83), (7, 79)], 0.12, 'lc')
# 7. the four characters: four rising notes as they slide in; the groove with its lead
groove(32.0, 38.0, [Am, F, G], lvl=1.0, kick4=True, tag='f')
for i, c in enumerate(of('slide')):
    if not c['id'].startswith('cast-'): continue
    k = int(c['id'] in ('cast-pixel',)) + 2 * int(c['id'] in ('cast-robo',)) + 3 * int(c['id'] in ('cast-cozy',))
    add(FX, c['t'] - 0.06, whoosh(0.34, True, 'cs%d' % k, 700.0, 8000.0), 0.16, ); add(FX, c['t'] + 0.3, verb(pluck((69, 72, 76, 81)[k], 0.6, 1.0, 'cp%d' % k), HALL, 0.4), 0.2, pan=-0.45 + 0.3 * k); used(c, 'a swish and a note, each higher')
lead(32.0, [(4, 81), (5.5, 84), (6.5, 81), (8, 77), (9.5, 81), (10.5, 84), (11.5, 86)], 0.12, 'ld')
c = one('cast-hop'); hb = round(c['t'] / BT) * BT; add(FX, hb, verb(clap('hop') * 1.2, ROOM, 0.4), 0.3); add(FX, hb, verb(bell(88, 1.4, 'hopb'), HALL, 0.5), 0.12); used(c, 'a clap and a bell on the beat as they all turn happy')
# 8. twelve faces tick by in triplets; nine behaviours arrive as a run
groove(38.0, 42.0, [C, Am], lvl=0.85, kick4=True, claps=False, stabs=False, tag='g')
c = one('faces')
for k in range(12): add(FX, c['t'] + k * (2.0 / 12.0), tick(84 + PENTA[k % 6] , 'face%d' % k), 0.24, pan=0.4 * np.sin(k * 1.3))
used(c, 'twelve ticks, one for each face')
c = one('nine')
for k in range(9): add(FX, c['t'] + k * 0.035, pluck(72 + PENTA[k], 0.3, 1.0, 'nine%d' % k), 0.13, pan=-0.6 + 0.15 * k)
stab(c['t'], Am, 0.3, 4200.0, 0.5, 'ninest'); used(c, 'nine quick notes rising, left to right')
add(FX, 41.5, riser(0.5, 'pre-hooks'), 0.2)
# 9. two plain facts: two hits on silence
for i, c in enumerate(of('card')):
    ch = [C, G][i % 2]; add(FX, c['t'], kick(0.8, 1.4) * 0.9, 0.55); add(FX, c['t'], verb(ring(clap('card%d' % i), 1.3), HALL, 0.6), 0.26)
    add(MUS, c['t'] - 0.005, verb(ring(pad([ch[0] - 12, ch[0], ch[1], ch[2]], 0.9, a=0.004, r=0.75, bright=2600.0, name='cardp%d' % i) * 2.0, 1.45), HALL, 0.6), 0.42); used(c, 'a hit and its echo in the hall; nothing else')
add(FX, 44.5, riser(0.5, 'pre-end'), 0.14)
# 10. the end: the pat is two happy notes; the name resolves to C with bells and a long tail
add(MUS, 45.0, verb(pad([41, 53, 57, 60, 65], 1.6, a=0.15, r=0.5, bright=1800.0, name='endIV'), HALL, 0.5), 0.26)
c = one('pat'); add(FX, c['t'] - 0.004, verb(click('pat'), ROOM, 0.3), 0.42)
for i, m in enumerate((79, 84)): add(FX, c['t'] + 0.12 + 0.13 * i, verb(pluck(m, 0.55, 1.0, 'pat%d' % i), HALL, 0.4), 0.22)
used(c, 'the pat: a click and two happy notes')
c = one('name'); res = c['t']
fin = pad([36, 48, 55, 60, 64, 67, 72], DUR - res, a=0.05, r=DUR - res - 0.4, bright=4200.0, name='resI')
add(MUS, res, verb(fin, HALL, 0.6), 0.5); add(FX, res, verb(bell(84, 3.5, 'fin1') + bell(76, 3.5, 'fin2') * 0.7, HALL, 0.7), 0.2); add(FX, res, kick(0.7, 1.0), 0.42)
for i, m in enumerate((72, 76, 79, 84, 88, 91)): add(FX, res + 0.6 + 0.1 * i, verb(pluck(m, 0.7, 1.0, 'up%d' % i), HALL, 0.5), 0.09, pan=-0.4 + 0.16 * i)
used(c, 'the resolve: C, bells, six notes rising, the hall')
for c in CUES:                                               # the cues that are answered inside a section above
    if c['type'] in ('slide', 'push', 'jump', 'cut', 'line', 'pop', 'tap', 'word', 'grab', 'drop', 'state', 'hop', 'card', 'resolve') and not any(u['id'] == c['id'] for u in USED): used(c, 'in the music of its section')
# a gentle fade over the last second so the film ends in silence
fade = np.clip((DUR - secs(N)) / 1.0, 0.0, 1.0)[:, None]; MUS *= fade; FX *= fade

# ------------------------------------------------------------------------------------------------ mix, loudness, limiter
MIX = MUS + FX
pre = integrated(MIX); g = TARGET_LUFS - pre; MIX *= db(g)
MIX, gr = limiter(MIX, LIMIT_AT)
I = integrated(MIX); TP = true_peak(MIX)
hot = gr > 1.5; LIM = []
if hot.any():
    e = np.flatnonzero(np.diff(np.concatenate([[0], hot.astype(int), [0]])))
    LIM = [(round(a / SR, 2), round(b / SR, 2), round(float(gr[a:b].max()), 2)) for a, b in zip(e[::2], e[1::2])]
os.makedirs(args.out, exist_ok=True)
sf.write(os.path.join(args.out, 'vertex-mix-hello.wav'), np.clip(MIX, -1, 1).astype(np.float32), SR, subtype='PCM_24')
side = {'film': 'hello', 'timeline': os.path.relpath(args.timeline, VIDEO), 'timeline_sha256': TL_HASH, 'duration': DUR, 'sample_rate': SR, 'seed': SEED,
        'loudness': {'integrated_lufs': round(I, 2), 'true_peak_dbtp': round(TP, 2), 'limiter_max_db': round(float(gr.max()), 2)}, 'limiter_over_1_5_db': LIM, 'cues_used': USED,
        'note': 'Synthesised by audio/score_hello.py; measured, never listened to. bin/make render raises it to -15 LUFS with one fixed gain.'}
json.dump(side, open(os.path.join(args.out, 'vertex-mix-hello.json'), 'w'), indent=1)
print('timeline %s | integrated %.2f LUFS, true peak %.2f dBTP, limiter max %.2f dB' % (TL_HASH[:12], I, TP, float(gr.max())))
print('limiter over 1.5 dB:', LIM)
missing = [c['id'] for c in CUES if c['type'] != 'end' and not any(u['id'] == c['id'] for u in USED)]
print('cues without a sound:', missing or 'none')
