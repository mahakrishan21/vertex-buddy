#!/usr/bin/env python3
"""Vertex Buddy promo: the soundtrack (score, designed sounds and the six voice lines), synthesised here.

This is the FORMA launch film's score engine (FORMA/video/source/audio/score_launch.py), used for the Vertex promo: the promo keeps
that film's time grid, so the same music follows this film's cue list. Only the file paths and the ducking limit differ.
Every sound answers a cue in video/storyboard/timeline-promo.json (written by bin/make build promo) and every time is read from
that file, so when the picture is retimed the sound follows: run this again, then build again. No samples, no downloads; only the
voice takes (Kokoro, generated on this machine) are read.

    bin/make music promo        (or: cd video/source && . bin/env.sh && "$HYPERFRAMES_PYTHON" audio/score_promo.py)

Reads   video/storyboard/timeline-promo.json            cues, voice starts, the music's grid (beat), key
        video/assets/audio/voice/promo/<id>.wav         the six takes
Writes  video/assets/audio/music/vertex-mix-promo.wav   the mix: score, sounds and voice, after the limiter (48 kHz, stereo, 24-bit)
        video/assets/audio/music/vertex-score-promo-music.wav, -fx.wav, vertex-voice-promo.wav   the stems as they go into the mix
        video/assets/audio/music/vertex-mix-promo.json  what was made: the timeline's SHA-256, every cue used, loudness, the voice's clearance

The film in sound, music-led and bright, in D major. The hook is a pulse and a tick on every swap of the word, faster and faster
and a step higher each time, under a rising noise; at the stop everything is cut dead. "One buddy." lands on near silence; one clean
hit on the press of the app icon starts a light plucked groove (120 BPM, D - Bm - G - A) under the typed sentences, with a soft
chime on every key word, a click on every press and a pluck for every session row that lands. The burst of "Vertex" starts the beat,
which builds bar by bar (kick, then hats and claps, then the lead) through the colours (a swish on every wipe) and the bubble (a
rising fill). It stops for the click: one held note, the press, a shimmering ring. The desktop opens the music out (a wide bloom).
The fast list is tight stabs on a 100 BPM beat, and the end resolves G to D under "Vertex Buddy."
It is measured (BS.1770 loudness, true peak, the voice's distance above the score), never listened to.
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
ap = argparse.ArgumentParser(); ap.add_argument('timeline', nargs='?', default=os.path.join(VIDEO, 'storyboard', 'timeline-promo.json'))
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

# ------------------------------------------------------------------------------------------------ harmony and grid
D, Bm, G, A_, Em = [50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 55, 59, 62, 67], [45, 57, 61, 64, 69], [40, 52, 59, 62, 67]
PROG = [D, Bm, G, A_]
ROOT = {id(D): 38, id(Bm): 35, id(G): 31, id(A_): 33}
def grid(i):
    g = BEATS[i]; return float(g['t0']), 60.0 / float(g['bpm']), float(g['until'])

# ------------------------------------------------------------------------------------------------ the score
# 1. hook: a pulse, a tick on every swap (a step higher each time), a rising noise; dead stop
sw = of('tick'); stop = one('dead-stop')['t']
hpad = pad([50, 57, 64, 66, 69], stop + 0.3, a=0.25, r=0.05, bright=1800, name='hookpad')
pulse = 0.65 + 0.35 * (np.sin(2 * np.pi * 4.0 * secs(len(hpad))) > 0)                   # an eighth-note pump at 120 BPM
add(MUS, 0.0, hpad * pulse[:, None] * ease(secs(len(hpad)) / 0.6)[:, None], 0.55)
add(MUS, 0.0, sub(38, stop, a=0.8, r=0.02)[:, None] * np.ones((1, 2)), 0.22)
SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31]
for k, c in enumerate(sw):
    m = 86 + SCALE[k % len(SCALE)] - (12 if k > 9 else 0); add(FX, c['t'] - 0.004, tick(m, 'tick%d' % k), 0.2 + 0.006 * k, pan=0.35 * np.sin(k * 1.9)); used(c, 'tick, pitch %d' % m)
add(FX, sw[0]['t'], riser(stop - sw[0]['t'], 'hookrise'), 0.28)
CUT = int(stop * SR); MUS[CUT:CUT + int(0.5 * SR)] *= 0.0; FX[CUT:CUT + int(0.45 * SR)] *= 0.0; used(one('dead-stop'), 'everything cut in 0 ms; silence until "One brief."')
# 2. one brief: a soft landing, an airy chord under the line, a swell into the hit
T_ONE = 5.40
add(MUS, T_ONE, pad([50, 57, 62, 66, 76], 1.95, a=0.5, r=0.4, bright=2200, name='onepad'), 0.30)
add(FX, T_ONE, sub(38, 0.6, 0.005, 0.5)[:, None] * np.ones((1, 2)), 0.35)
hit = one('press-brief')['t']; add(FX, hit - 0.6, riser(0.6, 'prehit'), 0.32)
hx = mixn(kick(0.6, 1.3) * 0.9, pad([50, 57, 62, 66, 69, 74], 0.9, a=0.004, r=0.8, bright=5000, name='hitstab') * 2.2)
add(FX, hit - 0.01, verb(hx, HALL, 0.45), 0.34); used(one('press-brief'), 'the hit: kick, a bright D chord, the hall')
# 3. groove A: 120 BPM plucked arpeggio, D - Bm - G - A, a soft half-time kick and a shaker
g0, bt, gu = grid(0)
end_a = one('type-team')['t'] + 0.1
k = 0; t = g0
while t < end_a - 1e-6:
    bar = int((t - g0) / (4 * bt) + 1e-6); ch = PROG[bar % 4]; step = int(round((t - g0) / (bt / 2))) % 8
    note = ch[[1, 2, 3, 4, 3, 2, 4, 3][step]] + 12; v = vo(t)
    if not v: add(MUS, t, pluck(note, 0.5, 1.0, 'a%d' % k), 0.16, pan=0.4 * np.sin(k * 0.7))
    elif step % 2 == 0: add(MUS, t, pluck(note - 12, 0.6, 0.35, 'a%d' % k), 0.11, pan=0.4 * np.sin(k * 0.7))      # under the voice: quarter notes, an octave down, soft attack
    if step % 4 == 0: add(MUS, t, kick(0.3, 0.6), 0.22)
    if step == 0: add(MUS, t, pad(ch[1:], 4 * bt + 0.4, a=0.3, r=0.5, bright=900 if v else 1600, name='pa%d' % bar), 0.17 if v else 0.30); add(MUS, t, sub(ROOT[id(ch)], 4 * bt, 0.02, 0.3)[:, None] * np.ones((1, 2)), 0.16)
    if not v: add(FX, t + bt / 4, hat(0.05, 'sh%d' % k), 0.08)
    t += bt / 2; k += 1
# typing: soft taps at 24 characters a second; key words: a chime; presses: a click
for c in of('type'):
    n = int(round(float(c.get('dur', 0.5)) * 24))
    for j in range(n): add(FX, c['t'] + j / 24.0, keytap('%s%d' % (c['id'], j)), 0.05 if vo(c['t'] + j / 24.0) else 0.10, pan=0.15 * np.sin(j))
    used(c, '%d soft key taps' % n)
for i, c in enumerate(of('key')): add(FX, c['t'], verb(bell(81 + [0, 4, 7, 2, 9, 5, 12][i % 7], 2.0, 'k%d' % i), HALL, 0.6), 0.20); used(c, 'a chime')
for c in of('click'): add(FX, c['t'] - 0.005, verb(click(c['id']), ROOM, 0.3), 0.55); used(c, 'a click')
for i, c in enumerate(of('land')):
    if c['id'].startswith('row'): add(FX, c['t'], verb(pluck(74 + [0, 4, 7, 9, 12][i % 5] - (12 if vo(c['t']) else 0), 0.7, 0.6 if vo(c['t']) else 1.3, c['id']), ROOM, 0.4), 0.09 if vo(c['t']) else 0.2, pan=0.3); used(c, 'an answer lands: a rising pluck')
for c in of('whoosh'): add(FX, c['t'] - 0.15, whoosh(0.7, True, c['id']), 0.24); used(c, 'a whoosh')
# 4. the team: a breath, the burst, the beat builds bar by bar
add(MUS, one('type-team')['t'], pad([50, 57, 62, 64, 69], 2.8, a=0.6, r=0.6, bright=1400, name='breath'), 0.26)
burst = one('team-burst')['t']; add(FX, burst - 1.2, riser(1.2, 'preburst'), 0.22)
add(FX, burst, verb(bell(86, 2.5, 'burst1') + bell(93, 2.5, 'burst2') * 0.6, HALL, 0.7), 0.13); add(FX, burst, kick(0.6, 1.2), 0.11); used(one('team-burst'), 'the burst: a bell cluster and an impact')
g1, bt1, gu1 = grid(1); beat_end = min(gu1, one('team-beat')['t'] + one('team-beat')['dur'])
cost_soft = one('type-cost')['t']
k = 0; t = g1
while t < beat_end - 1e-6:
    b = int(round((t - g1) / bt1)); bar = b // 4; ch = PROG[bar % 4]; e8 = 0
    lvl = 1.0 if t < cost_soft else 0.7; v = vo(t)
    add(MUS, t, kick(0.4, 1.0), 0.25 * lvl)
    add(MUS, t, pluck(ROOT[id(ch)] + 12, 0.35, 0.4, 'bs%d' % b), 0.22 * lvl)
    add(MUS, t + bt1 / 2, pluck(ROOT[id(ch)] + 12, 0.25, 0.3, 'bo%d' % b), 0.16 * lvl)
    if bar >= 2: add(MUS, t + bt1 / 2, hat(0.07, 'h%d' % b), (0.08 if v else 0.16) * lvl, pan=0.3)
    if bar >= 2 and b % 2 == 1 and t < cost_soft and not v: add(MUS, t, verb(clap('c%d' % b), ROOM, 0.35), 0.30)
    if b % 4 == 0: add(MUS, t, pad(ch[1:], 4 * bt1 + 0.3, a=0.15, r=0.4, bright=(1300 if v else (2400 if bar >= 4 else 1800)), name='pb%d' % bar), (0.26 if v else 0.34) * lvl)
    if bar >= 4 and not v:
        for s16 in range(2): add(MUS, t + s16 * bt1 / 2, pluck(ch[[2, 3, 4, 3][(b * 2 + s16) % 4]] + 24, 0.3, 1.2, 'ld%d_%d' % (b, s16)), 0.10 * lvl, pan=0.5 * np.sin(b + s16))
    t += bt1; k += 1
used(one('team-beat'), 'the beat from the burst: kick and bass, hats and claps from bar 3, a lead from bar 5; lighter from the cost')
for i, c in enumerate(of('land')):
    if c['id'].startswith('name'): add(FX, c['t'], pluck(86 + [0, 2, 4, 7, 9, 11, 12, 14][i % 8], 0.4, 0.8, c['id']), 0.10, pan=-0.6 + 0.17 * i); used(c, 'a name: a light pluck')
for c in of('pen'): add(FX, c['t'], pen(float(c['dur']), c['id']), 0.20, pan=0.2); used(c, 'pen strokes')
for c in of('swish'): add(FX, c['t'] - 0.2, whoosh(0.55, True, c['id'], 600, 8000), 0.30); used(c, 'a swish')
for c in of('rise'): add(FX, c['t'], whoosh(0.8, True, c['id'], 200, 2500), 0.22); used(c, 'rows rising')
for c in of('fill'):
    n = int(float(c['dur']) * SR); tt = secs(n); f = midi(69) * 2 ** (tt / float(c['dur']) * 7 / 12)
    add(FX, c['t'], np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.05, 0.2) * 0.5, 0.16); add(FX, c['t'] + float(c['dur']), verb(pluck(76, 0.9, 1.2, 'filldone'), ROOM, 0.4), 0.24); used(c, 'a rising fill, then a pluck')
# 5. the sign-off: one held note; the press; a shimmering ring
hold = one('held-note'); n = int((float(hold['dur']) + 0.25) * SR); tt = secs(n)
note = np.sin(2 * np.pi * midi(81) * tt + 0.15 * np.sin(2 * np.pi * 5.0 * tt) * np.minimum(1, tt / 0.8)) * env(n, 0.5, 0.15) * (0.5 + 0.5 * np.minimum(1, tt / float(hold['dur'])))
add(MUS, hold['t'], verb(note, HALL, 0.5), 0.22); add(MUS, one('type-sign')['t'], pad([45, 57, 61, 64], 3.4, a=0.8, r=0.6, bright=1200, name='signpad'), 0.24); used(hold, 'one held A, slowly louder')
pr = one('press-approve'); add(FX, pr['t'] - 0.005, verb(click('apr'), ROOM, 0.3), 0.6); used(pr, 'the press')
rg = one('ring'); shimmer = sum(bell(m, 2.6, 'rg%d' % m) for m in (81, 86, 88, 93)) / 3.0
add(FX, rg['t'], verb(shimmer, HALL, 0.8), 0.24); add(FX, rg['t'], whoosh(0.9, True, 'ringwh', 800, 9000), 0.18); used(rg, 'a shimmer of four bells and air')
# 6. the walk: a pad under the typed line, a riser, then the music opens out
wo = one('walk-open')['t']; add(MUS, one('type-walk')['t'], pad([43, 55, 59, 62, 66], wo - one('type-walk')['t'] + 0.3, a=0.8, r=0.3, bright=1300, name='prewalk'), 0.26)
add(FX, wo - 1.4, riser(1.4, 'prewalk'), 0.30)
fld = one('colour-field')['t']; L = fld - wo + 0.4
bloom = pad([43, 50, 59, 62, 66, 69, 74], L, a=0.08, r=0.8, bright=6000, name='bloom1') * 1.2
add(MUS, wo, verb(bloom * np.minimum(1, (0.6 + 0.4 * ease(secs(len(bloom)) / 3.0)))[:, None], HALL, 0.6), 0.42)
add(FX, wo, kick(0.8, 1.4) * 0.8, 0.5); add(FX, wo, verb(bell(86, 3.0, 'wo1'), HALL, 0.8), 0.22); used(one('walk-open'), 'the music opens: a wide G chord, the hall, a low impact')
for j, t in enumerate(np.arange(wo + 0.5, fld - 0.2, 0.5)):
    add(MUS, t, pluck([62, 66, 69, 74, 69, 66][j % 6] + 12, 0.9, 0.7, 'wa%d' % j), 0.09, pan=0.5 * np.sin(j * 0.9))
add(FX, fld - 0.5, riser(0.5, 'prefield'), 0.32); add(FX, fld, whoosh(0.9, False, 'fieldwh', 500, 6000), 0.30); used(one('colour-field'), 'into the field: a rising air, a fall')
# 7. the list: 100 BPM, kick on the beat, a stab and a swish on every phrase
g2, bt2, gu2 = grid(2); STAB = [D, G, Bm, A_, D]
t = g2; b = 0
while t < gu2 - 1e-6:
    add(MUS, t, kick(0.35, 1.1), 0.42); add(MUS, t + bt2 / 2, hat(0.06, 'lh%d' % b), 0.16)
    if b % 2 == 1: add(MUS, t, verb(clap('lc%d' % b), ROOM, 0.3), 0.28)
    t += bt2; b += 1
for i, c in enumerate(of('swap')):
    ch = STAB[i % 5]; add(FX, c['t'] - 0.01, verb(pad(ch[1:] + [ch[2] + 12], 0.5, a=0.004, r=0.42, bright=5200, name='st%d' % i) * 2.0, ROOM, 0.35), 0.45)
    add(FX, c['t'] - 0.12, whoosh(0.3, True, 'sw%d' % i, 900, 9000), 0.2); used(c, 'a stab and a swish')
# 8. the end: a sparkle as the tiles gather, the resolve G -> D, a long tail
res = one('resolve')['t']; endt = DUR
add(FX, res - 0.7, verb(sum(pluck(86 + s, 0.6, 1.0, 'sp%d' % s) * 0.4 for s in (0, 4, 7, 12)), HALL, 0.5), 0.12)
for j in range(6): add(FX, res - 0.65 + j * 0.1, pluck(86 + [0, 4, 7, 12, 16, 19][j], 0.5, 1.0, 'gath%d' % j), 0.08)
add(MUS, res - 0.6, pad([43, 55, 59, 62, 67], 0.75, a=0.1, r=0.3, bright=3000, name='resIV'), 0.36)
fin = pad([38, 50, 57, 62, 66, 69, 76], endt - res, a=0.05, r=endt - res - 0.4, bright=4200, name='resI')
add(MUS, res, verb(fin, HALL, 0.6), 0.48); add(FX, res, verb(bell(86, 3.5, 'fin1') + bell(78, 3.5, 'fin2') * 0.7, HALL, 0.7), 0.20); add(FX, res, kick(0.7, 1.0), 0.45)
used(one('resolve'), 'the resolve: G to D, bells, the hall')
# a gentle fade over the last second so the film ends in silence
fade = np.clip((DUR - secs(N)) / 1.0, 0.0, 1.0)[:, None]; MUS *= fade; FX *= fade

# ------------------------------------------------------------------------------------------------ the voice: six takes on their cues
VOX = np.zeros((N, 2)); VPARTS = []
vroot = os.path.join(VIDEO, 'assets', 'audio', 'voice', 'promo')
for c in of('voice'):
    x, sr = sf.read(os.path.join(vroot, c['id'] + '.wav'), always_2d=True); x = x.mean(axis=1)
    if sr != SR: g = gcd(SR, sr); x = signal.resample_poly(x, SR // g, sr // g)
    x = hp(x, 80.0, 2); xs = np.stack([x, x], axis=1)
    lv = float(lufs(np.mean(np.sum(kweight(xs) ** 2, axis=1)))); xs *= db(-17.0 - lv)
    xs, _ = limiter(xs, -7.5)                                                      # v2: the loudest syllables held on the voice itself, so the master limiter stays idle on them
    xs = verb(xs, ROOM, 0.06)
    i = int(round(c['t'] * SR)); b = min(N, i + len(xs)); VOX[i:b] += xs[: b - i]
    VPARTS.append({'id': c['id'], 't': c['t'], 'end': c['t'] + len(x) / SR, 'text': c.get('text')}); used(c, 'voice take, at -17 LUFS before the mix')

# ------------------------------------------------------------------------------------------------ the speech band: the score steps aside for the voice
BED = MUS + FX
bandB = speech_band(BED); rest = BED - bandB; gain = np.zeros(N)            # dB applied to the bed's speech band
CLEAR = []
for p in VPARTS:
    a, b = int((p['t']) * SR), int(p['end'] * SR); vb = speech_band(VOX[a:b]); bb = bandB[a:b]
    w = int(0.05 * SR); nb = (b - a) // w
    if nb < 1: continue
    ve = np.sqrt(np.mean(vb[: nb * w].reshape(nb, w, 2) ** 2, axis=(1, 2))); act = ve > ve.max() * db(-20)
    v_db = todb(np.sqrt(np.mean(ve[act] ** 2))); be = np.sqrt(np.mean(bb[: nb * w].reshape(nb, w, 2) ** 2, axis=(1, 2))); b_db = todb(np.sqrt(np.mean(be[act] ** 2)))
    want = max(0.0, CLEAR_DB + 1.7 - (v_db - b_db)); need = min(MAX_DUCK_DB, want); lift = min(MAX_LIFT_DB, max(0.0, want - need))
    if lift > 0: VOX[a:b] *= db(lift)
    p['lift_db'] = round(lift, 2)
    lo, hi = int((p['t'] - 0.18) * SR), int((p['end'] + 0.25) * SR); gain[max(lo, 0):min(hi, N)] = np.minimum(gain[max(lo, 0):min(hi, N)], -need)
    p['duck_db'] = round(need, 2)
gain = uniform_filter1d(gain, int(0.12 * SR)); BEDd = rest + bandB * db(gain)[:, None]
share = np.sum(np.abs(MUS), axis=1) / np.maximum(np.sum(np.abs(MUS) + np.abs(FX), axis=1), 1e-12)
MUSd = BEDd * share[:, None]; FXd = BEDd * (1.0 - share)[:, None]

# ------------------------------------------------------------------------------------------------ mix, loudness, limiter, checks
MIX = BEDd + VOX
pre = integrated(MIX); g = TARGET_LUFS - pre; MIX *= db(g); MUSd *= db(g); FXd *= db(g); VOXg = VOX * db(g)
MIX, gr = limiter(MIX, LIMIT_AT)
I = integrated(MIX); TP = true_peak(MIX)
hot = gr > 1.5; LIM = []
if hot.any():
    e = np.flatnonzero(np.diff(np.concatenate([[0], hot.astype(int), [0]])))
    LIM = [(round(a / SR, 2), round(b / SR, 2), round(float(gr[a:b].max()), 2)) for a, b in zip(e[::2], e[1::2])]
print('limiter over 1.5 dB:', LIM)
for p in VPARTS:
    a, b = int(p['t'] * SR), int(p['end'] * SR); vb = speech_band(VOXg[a:b]); bb = speech_band((MIX - VOXg)[a:b]); w = int(0.05 * SR); nb = (b - a) // w
    ve = np.sqrt(np.mean(vb[: nb * w].reshape(nb, w, 2) ** 2, axis=(1, 2))); act = ve > ve.max() * db(-20); be = np.sqrt(np.mean(bb[: nb * w].reshape(nb, w, 2) ** 2, axis=(1, 2)))
    p['clear_db'] = round(todb(np.sqrt(np.mean(ve[act] ** 2))) - todb(np.sqrt(np.mean(be[act] ** 2))), 2)
os.makedirs(args.out, exist_ok=True)
def w(name, x): sf.write(os.path.join(args.out, name), np.clip(x, -1, 1).astype(np.float32), SR, subtype='PCM_24')
w('vertex-mix-promo.wav', MIX); w('vertex-score-promo-music.wav', MUSd); w('vertex-score-promo-fx.wav', FXd); w('vertex-voice-promo.wav', VOXg)
side = {'film': 'promo', 'timeline': os.path.relpath(args.timeline, VIDEO), 'timeline_sha256': TL_HASH, 'duration': DUR, 'sample_rate': SR, 'seed': SEED,
        'loudness': {'integrated_lufs': round(I, 2), 'true_peak_dbtp': round(TP, 2), 'gain_db': round(g, 2), 'limiter_max_gr_db': round(float(gr.max()) if len(gr) else 0.0, 2)},
        'limiter_over_1_5_db': LIM, 'voice': VPARTS, 'voice_clear_rule_db': CLEAR_DB, 'cues_used': USED,
        'note': 'Synthesised by audio/score_promo.py; measured, never listened to. bin/make master raises it to -15 LUFS with one fixed gain.'}
json.dump(side, open(os.path.join(args.out, 'vertex-mix-promo.json'), 'w'), indent=1)
print('timeline', TL_HASH[:12], '| integrated %.2f LUFS, true peak %.2f dBTP, limiter max %.2f dB' % (I, TP, float(gr.max()) if len(gr) else 0.0))
for p in VPARTS: print('  voice %-9s %6.2f-%6.2f  duck %5.2f dB  clear %5.2f dB %s' % (p['id'], p['t'], p['end'], p.get('duck_db', 0), p['clear_db'], '' if p['clear_db'] >= CLEAR_DB else 'SHORT'))
missing = [c['id'] for c in CUES if c['type'] not in ('end', 'beat') and not any(u['id'] == c['id'] for u in USED)]
print('cues without a sound:', missing or 'none')
sys.exit(0 if all(p['clear_db'] >= CLEAR_DB for p in VPARTS) else 1)
