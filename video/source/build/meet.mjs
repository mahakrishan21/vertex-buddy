// "Meet Vertex" (2026-12-15): the builder of the HyperFrames projects video/source/meet (1920 x 1080) and video/source/meet-reel
// (1080 x 1920, for Instagram Reels). One film, composed for each size from the same words and times (build/meet-kit.mjs) and the
// same in-page runtime (build/meet-runtime.js). Vertex and the bubble are the takes recorded for "Hello, Vertex"
// (assets/footage-hello, bin/make footage hello); the display, its windows, the terminal window and the stage are drawn.
//   node build/meet.mjs meet          (bin/make build meet)
//   node build/meet.mjs meet-reel     (bin/make build meet-reel)
// Writes source/<film>/ and, for meet, storyboard/timeline-meet.json (the score's cue list; both sizes use the one mix).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import crypto from 'node:crypto';
import { VIDEO, r3, esc, strokes } from './kit.mjs';
import { FPS, LABEL, REPO, TAG, HONEST, COL, STATES, CAST, BEHAVIOURS, FACES, BEAT, SLOT, T, TYPED, HEADS, plain, cues, sentences } from './meet-kit.mjs';

const FILM_ID = process.argv[2] === 'meet-reel' ? 'meet-reel' : 'meet', PORT = FILM_ID === 'meet-reel';
const W = PORT ? 1080 : 1920, H = PORT ? 1920 : 1080, D = Math.max(W, H);
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(VIDEO, 'source', FILM_ID), J = JSON.stringify;
const FOOT = path.join(VIDEO, 'assets/footage-hello');
for (const d of ['compositions', 'assets/stills', 'assets/footage', 'assets/fonts', 'assets/audio']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const asset = (from, to) => { const dst = path.join(OUT, 'assets', to); fs.mkdirSync(path.dirname(dst), { recursive: true }); if (fs.existsSync(dst)) fs.rmSync(dst); try { fs.linkSync(from, dst); } catch { fs.copyFileSync(from, dst); } return 'assets/' + to; };
const SWZ = path.join(VIDEO, 'assets/fonts/switzer/switzer-var.woff2'), hasSwz = fs.existsSync(SWZ);   // free licence, not in git (assets/fonts/README.md)
if (hasSwz) { asset(SWZ, 'fonts/switzer-var.woff2'); asset(path.join(VIDEO, 'assets/fonts/switzer/SWITZER-LICENSE.txt'), 'fonts/SWITZER-LICENSE.txt'); }
for (const f of ['jetbrains-mono-var-latin.woff2', 'OFL.txt']) asset(path.join(VIDEO, 'assets/fonts', f), 'fonts/' + f);
const MOOD = Object.fromEntries(STATES.map(s => [s.k, s])), LN = ['asleep', 'idle', 'work', 'turn', 'needs'];
// the takes, and the film seconds each one starts at (its own events are at fixed times inside it; see footage-hello.json)
const TAKES = {
  wake: T.wake.t0, carry: T.desk.t0, col: T.col.t0, ...Object.fromEntries(LN.map(k => ['ln-' + k, T.col.line])), needs: T.need.t0, jump: T.jump.t0,
  ...Object.fromEntries(CAST.map(([k]) => ['ch-' + k, T.cast.t0])), ...Object.fromEntries(BEHAVIOURS.map(k => ['bh-' + k, T.facts.nine[0]])), end: T.end.t0,
};
const UNTIL = { wake: T.wake.out[1], carry: T.desk.out[1], col: T.col.line + 0.4, needs: T.need.cut, jump: T.jump.out[1], end: T.END };
for (const k of LN) UNTIL['ln-' + k] = T.col.out[1]; for (const [k] of CAST) UNTIL['ch-' + k] = T.cast.out[1]; for (const k of BEHAVIOURS) UNTIL['bh-' + k] = T.facts.nine[1];
const TAKE = {}; for (const [k, a] of Object.entries(TAKES)) { const webm = path.join(FOOT, k + '.webm'), js = path.join(FOOT, k, 'take.json');
  if (fs.existsSync(webm) && fs.existsSync(js)) { asset(webm, `footage/${k}.webm`); const m = JSON.parse(fs.readFileSync(js, 'utf8')); TAKE[k] = { a, b: UNTIL[k], frames: m.frames, w: m.size.w, h: m.size.h }; } else TAKE[k] = null; }
const faceSrc = n => { const src = path.join(FOOT, 'faces', n + '.png'); return fs.existsSync(src) ? asset(src, 'stills/face-' + n + '.png') : null; };
const BUBN = asset(path.join(FOOT, 'bubble-needs.png'), 'stills/bubble-needs.png');
const MIX = path.join(VIDEO, 'assets/audio/music/vertex-mix-meet.wav'), hasMix = fs.existsSync(MIX); if (hasMix) asset(MIX, 'audio/vertex-mix-meet.wav');
const putOnce = (f, s) => { if (!fs.existsSync(path.join(OUT, f))) fs.writeFileSync(path.join(OUT, f), s); };
putOnce('hyperframes.json', J({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n');
putOnce('meta.json', J({ id: FILM_ID, name: 'vertex-buddy-' + FILM_ID, createdAt: '2026-12-15T00:00:00.000Z' }, null, 2) + '\n');
putOnce('package.json', J({ name: FILM_ID, private: true, type: 'module' }, null, 2) + '\n');

// ------------------------------------------------------------------ the layout of each size (film px)
// A Vertex is placed by its feet (fx, fy) and by how tall the character stands (hc). The Reel keeps every word inside Instagram's
// clear area (269 to 1248 px from the top, 65 px from each side) and below 285 px, where the feed's 4:5 crop begins.
const KH = 0.639, GROUND = 0.926;
const L = PORT ? {
  head: { top: 380, size: 74 }, label: 'top', big: 112, hook: { size: 98, top: 610 }, chipH: 104,
  hero: { fx: 540, fy: 1010, hc: 430 }, hello: { top: 1060, size: 116 },
  desk: { sc: { x: 63, y: 614, K: 0.9 }, top: 700, push: 1.12 },
  col: { wordY: 380, wordSize: 196, hero: { fx: 540, fy: 1200, hc: 530 }, row: [[210, 828], [540, 828], [870, 828], [375, 1158], [705, 1158]].map(([fx, fy]) => ({ fx, fy, hc: 212 })), nm: 46 },
  need: { kB: 0.68, vx: { fx: 540, fy: 1330, hc: 220 }, zoom: 1.15 },
  jump: { win: { x: 60, y: 596, w: 960, h: 540 }, vx: { fx: 800, fy: 1310, hc: 300 } },
  cast: { row: [[300, 808], [780, 808], [300, 1160], [780, 1160]].map(([fx, fy]) => ({ fx, fy, hc: 210 })), nm: 48 },
  faces: { left: -210, top: 290, w: 1500, fade: [62, 70] },
  nine: BEHAVIOURS.map((b, i) => ({ fx: 215 + (i % 3) * 325, fy: 750 + Math.floor(i / 3) * 270, hc: 200 })),
  card: [196, 146], end: { vx: { fx: 540, fy: 790, hc: 360 }, markTop: 836, mark: 140, lineTop: 1004, line: 50, smallTop: 1146, small: 30 },
  enter: [1170, 1500], counter: 476,
} : {
  head: { top: 92, size: 80 }, label: 'corner', big: 140, hook: { size: 104, top: 470 }, chipH: 112,
  hero: { fx: 960, fy: 730, hc: 480 }, hello: { top: 780, size: 128 },
  desk: { sc: { x: 430, y: 240, K: 1 }, top: 440, push: 1.1 },
  col: { wordY: 84, wordSize: 290, hero: { fx: 960, fy: 930, hc: 520 }, row: STATES.map((s, i) => ({ fx: 960 + (i - 2) * 350, fy: 730, hc: 250 })), nm: 46 },
  need: { kB: 0.6, vx: { fx: 960, fy: 1000, hc: 205 }, zoom: 1.26 },
  jump: { win: { x: 300, y: 250, w: 1000, h: 600 }, vx: { fx: 1500, fy: 920, hc: 383 } },
  cast: { row: CAST.map((c, i) => ({ fx: 960 + (i - 1.5) * 400, fy: 800, hc: 290 })), nm: 48 },
  faces: { left: 267, top: 30, w: 1386, fade: [80, 95] },
  nine: BEHAVIOURS.map((b, i) => ({ fx: 660 + (i % 3) * 300, fy: 450 + Math.floor(i / 3) * 240, hc: 200 })),
  card: [200, 150], end: { vx: { fx: 960, fy: 560, hc: 334 }, markTop: 612, mark: 132, lineTop: 776, line: 46, smallTop: 962, small: 28 },
  enter: [2000, 1200], counter: 188,
};
const GEO = { kh: KH, ground: GROUND, W, H, D, PORT };
GEO.hero = L.hero;
// the display: a 1060 x 663 screen drawn at K; Vertex in its lower right corner
const DW = 1060, DH = 663, K = L.desk.sc.K, BZ = 16 * K, SC = { x: L.desk.sc.x, y: L.desk.sc.y, w: r3(DW * K), h: r3(DH * K) };
GEO.dsp = { sc: SC, push: L.desk.push, ax: SC.x + SC.w + BZ, ay: SC.y - BZ, in: { fx: SC.x + SC.w - 150 * K, fy: SC.y + SC.h - 14 * K, hc: 162 * K } };
GEO.col = { ...L.col, spill: { x: L.col.hero.fx, y: L.col.hero.fy + 12 } };
// the bubble (1264 x 968 with 97 px of shadow; tail tip at 631.5, 855) over a small Vertex; the api row is at about (560, 368) of it
const kB = L.need.kB, NV = L.need.vx, NH = NV.hc / KH;
const BUB = { x: r3(NV.fx - 631.5 * kB), y: r3(NV.fy - GROUND * NH + 0.287 * NH - 855 * kB - 4) };
GEO.need = { vx: NV, bub: BUB, row: { x: r3(BUB.x + 560 * kB), y: r3(BUB.y + 368 * kB) }, zoom: L.need.zoom };
GEO.jump = L.jump; GEO.cast = L.cast; GEO.nine = L.nine; GEO.end = { vx: L.end.vx, pat: { x: L.end.vx.fx + 20, y: r3(L.end.vx.fy - L.end.vx.hc + 0.48 * L.end.vx.hc) } };
// the chip in the opening line, and where the pointer taps it (filled in by the runtime, which measures the line)
const CHIP = { h: L.chipH, w: Math.round(L.chipH * 1.9) };
const TAP = [L.hero.fx + 22, r3(L.hero.fy - L.hero.hc + 0.17 * L.hero.hc)];
const E0 = L.enter;
const POINTER = [
  { id: 'chip', t0: T.hook.cur[0], t1: T.hook.cur[1], t2: T.hook.press + 0.2, t3: T.hook.press + 0.7, from: E0, to: 'chip', exit: E0, press: T.hook.press },
  { t0: T.wake.cur[0], t1: T.wake.cur[1], t2: T.wake.tap + 0.35, t3: T.wake.tap + 0.95, from: E0, to: TAP, exit: E0, press: T.wake.tap },
  { t0: T.need.cur[0], t1: T.need.cur[1], t2: T.need.cut, t3: T.need.cut + 0.01, from: E0, to: [GEO.need.row.x, GEO.need.row.y], exit: [GEO.need.row.x, GEO.need.row.y], press: T.need.press },
  { t0: T.end.cur[0], t1: T.end.cur[1], t2: T.end.pat + 0.3, t3: T.end.pat + 0.95, from: E0, to: [GEO.end.pat.x, GEO.end.pat.y], exit: E0, press: T.end.pat },
];
const CLICKS = [{ t: T.hook.press, at: 'chip' }, { t: T.wake.tap, x: TAP[0], y: TAP[1] }, { t: T.need.press, x: GEO.need.row.x, y: GEO.need.row.y }, { t: T.end.pat, x: GEO.end.pat.x, y: GEO.end.pat.y }];
const CUR = { size: PORT ? 150 : 134 }; CUR.tipX = r3(CUR.size * 0.2165); CUR.tipY = r3(CUR.size * 0.108);
// colour bursts: pills that sweep across a cut. [start, angle, colours]
const BURSTS = [
  { t: T.hook.burst[0], dur: T.hook.burst[1] - T.hook.burst[0], ang: -24, cols: ['asleep', 'idle', 'working', 'done', 'needsYou'] },
  { t: T.cast.sweep[0], dur: T.cast.sweep[1] - T.cast.sweep[0], ang: -24, cols: ['idle', 'asleep', 'needsYou', 'done', 'working'] },
];

// ------------------------------------------------------------------ markup helpers
const fN = t => Math.round(t * FPS); let track = 0;
const clip = (id, k) => { const v = TAKE[k]; if (!v) return `<!-- no take yet: ${k} -->`; const frames = Math.min(v.frames, fN(v.b) - fN(v.a));
  return `<video id="${id}" class="clip" src="assets/footage/${k}.webm" muted playsinline data-layout-allow-occlusion data-layout-allow-overflow data-start="${r3(fN(v.a) / FPS)}" data-duration="${r3(frames / FPS)}" data-track-index="${++track}"></video>`; };
const vx = (id, k) => { const v = TAKE[k] || { w: 960, h: 870 }; return `<div class="vx" id="${id}" data-w="${v.w}" data-h="${v.h}" style="width:${v.w}px;height:${v.h}px" data-layout-allow-occlusion data-layout-allow-overflow><i class="sh"></i>${clip(id + '-v', k)}</div>`; };
const FONT = hasSwz ? '"Switzer", "Helvetica Neue", Arial, sans-serif' : '"Inter", "Helvetica Neue", Arial, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const mixC = (a, b, u) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * u));
const tint = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
// a typed line: one span a character; a [word] gets the colours of a gradient, one colour a letter
const HLC = { hello: 'idle', desk1: 'idle', need: 'needsYou', mark: 'idle' };
function typed(id, s, cls, style) {
  const g = MOOD[HLC[id]].g; let out = '', inHL = false, hl = s.match(/\[([^\]]+)\]/), hlN = hl ? hl[1].length : 0, k = 0;
  for (const ch of s) {
    if (ch === '[') { inHL = true; k = 0; continue; } if (ch === ']') { inHL = false; continue; }
    if (ch === '\n') { out += '<br>'; continue; }
    const col = inHL ? mixC(g[0], g[1], hlN > 1 ? k++ / (hlN - 1) : 0) : null;
    out += `<span class="ch"${col ? ` style="color:${col}"` : ''}>${ch === ' ' ? ' ' : esc(ch)}</span>`;
  }
  return `<div class="ty ${cls || ''}" id="ty-${id}" style="${style || ''}" data-layout-allow-overflow><span class="tl">${out}<i class="caret"></i></span></div>`;
}
// a headline that rises in word by word; its highlighted words get a soft marker that sweeps in behind them
const HMK = { desk2: 'idle', col: 'done', jump: 'working', cast: 'asleep', faces: 'idle', nine: 'working' };
function headline(id, a, b, mk) {
  const words = (s, grey) => {
    let html = s; if (mk && s.includes(mk)) html = s.replace(mk, '\u0001');
    return html.split(' ').map(w => w === '\u0001' ? `<span class="w mk"><i class="mkb" style="background:${tint(MOOD[HMK[id]].c, 0.42)}"></i><span class="${grey ? 'g2' : ''}">${esc(mk)}</span></span>`
      : w.includes('\u0001') ? `<span class="w mk"><i class="mkb" style="background:${tint(MOOD[HMK[id]].c, 0.42)}"></i><span class="${grey ? 'g2' : ''}">${esc(w.replace('\u0001', mk))}</span></span>`
      : `<span class="w${grey ? ' g' : ''}">${esc(w)}</span>`).join(' ');
  };
  return `<div class="hd" id="hd-${id}" data-layout-allow-overflow>${words(a, false)}${b ? (PORT ? '<br>' : ' ') + words(b, true) : ''}</div>`;
}
const bars = (seed, n, k) => strokes(seed, n).map(s => `<u style="width:${Math.round(s.w * k)}px;margin-left:${Math.round(s.ind * k)}px${s.tint > 0.72 ? ';background:rgba(72,217,127,.75)' : s.tint < 0.16 ? ';background:rgba(69,212,232,.8)' : ''}"></u>`).join('');
const win = (id, cls, b, body) => `<div class="wn ${cls}" id="${id}" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px"><div class="bar"><b></b><b></b><b></b></div>${body}</div>`;

// ------------------------------------------------------------------ styles
const CSS = `
${hasSwz ? '@font-face { font-family: "Switzer"; src: url("assets/fonts/switzer-var.woff2") format("woff2"); font-weight: 100 900; font-display: block; }' : ''}
@font-face { font-family: "JetBrains Mono"; src: url("assets/fonts/jetbrains-mono-var-latin.woff2") format("woff2"); font-weight: 400 700; font-display: block; }
#root { position: absolute; inset: 0; overflow: hidden; background: ${COL.stage}; color: ${COL.ink}; font-family: ${FONT}; font-kerning: normal; -webkit-font-smoothing: antialiased; }
#root * { box-sizing: border-box; margin: 0; padding: 0; }
.full, .grp { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
video { display: block; }
/* the moving ground: one canvas under every scene (drawn by ground() in the runtime) */
#bg { display: block; }
.spill { position: absolute; left: 0; top: 0; width: ${PORT ? 1000 : 1200}px; height: ${PORT ? 230 : 260}px; margin: -${PORT ? 115 : 130}px 0 0 -${PORT ? 500 : 600}px; border-radius: 50%; opacity: 0; transform-origin: 50% 50%; }
.flood { position: absolute; left: 0; top: 0; width: ${Math.round(D * 2.6)}px; height: ${Math.round(D * 2.6)}px; margin: -${Math.round(D * 1.3)}px 0 0 -${Math.round(D * 1.3)}px; border-radius: 50%; opacity: 0; transform-origin: 50% 50%; }
.vx { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.vx video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.vx .sh { position: absolute; left: 24%; top: 88.6%; width: 52%; height: 7.4%; border-radius: 50%; background: radial-gradient(closest-side, rgba(17,19,23,.22) 0%, rgba(17,19,23,.08) 55%, rgba(17,19,23,0) 100%); }
/* typed lines */
.ty { position: absolute; left: 0; width: ${W}px; text-align: center; font-weight: 640; letter-spacing: -0.04em; line-height: 1.08; white-space: pre; transform-origin: 50% 0; }
.ty .tl { position: relative; display: inline-block; text-align: center; }
.ty .ch { opacity: 0; }
.ty .caret { position: absolute; left: 0; top: 0; width: 0.06em; height: 1em; border-radius: 0.03em; background: ${COL.ink}; opacity: 0; }
/* headlines */
.hd { position: absolute; left: 0; top: ${L.head.top}px; width: ${W}px; text-align: center; font-size: ${L.head.size}px; font-weight: 620; letter-spacing: -0.03em; line-height: 1.16; white-space: pre; }
.hd .w { display: inline-block; opacity: 0; } .hd .g { color: ${COL.ink3}; } .hd .g2 { color: ${COL.ink2}; }
.hd .mk { position: relative; } .hd .mk > span { position: relative; } .hd .mkb { position: absolute; left: -0.1em; right: -0.1em; top: 0.16em; bottom: 0.02em; border-radius: 0.14em; transform-origin: 0 50%; transform: scaleX(0); }
/* the opening line */
#hk { position: absolute; left: 0; top: ${L.hook.top}px; width: ${W}px; display: flex; ${PORT ? 'flex-direction: column; align-items: center; gap: 26px;' : 'flex-direction: row; justify-content: center; align-items: center; gap: 30px;'} font-size: ${L.hook.size}px; font-weight: 640; letter-spacing: -0.04em; line-height: 1.1; white-space: pre; }
#hk-chip { position: relative; width: ${CHIP.w}px; height: ${CHIP.h}px; flex: none; border-radius: ${CHIP.h / 2}px; overflow: hidden; background: linear-gradient(180deg, #FFFFFF, #F1F4F8); box-shadow: 0 18px 36px -16px rgba(30,50,90,.35), 0 0 0 1.5px rgba(17,19,23,.08); }
#hk-chip img { position: absolute; left: ${r3(-0.2 * CHIP.h)}px; top: ${r3(-0.49 * CHIP.h)}px; width: ${r3(2.3 * CHIP.h)}px; display: block; }
#hk-slot { position: relative; display: inline-block; height: 1.1em; flex: none; ${PORT ? 'text-align: center;' : 'text-align: left;'} }
#hk-slot .sw { position: absolute; left: 0; top: 0; width: 100%; opacity: 0; } #hk-slot .in { display: inline-block; }
/* the display */
#dsp { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
#dsp .body { position: absolute; left: ${SC.x - BZ}px; top: ${SC.y - BZ}px; width: ${SC.w + 2 * BZ}px; height: ${SC.h + 2 * BZ}px; border-radius: ${30 * K}px; background: linear-gradient(180deg, #1B1D22, #0F1013); box-shadow: 0 50px 90px -30px rgba(17,19,23,.30), 0 16px 34px rgba(17,19,23,.12), inset 0 0 0 1.5px rgba(255,255,255,.10); }
#dsp .neck { position: absolute; left: ${SC.x + SC.w / 2 - 68 * K}px; top: ${SC.y + SC.h + BZ - 2}px; width: ${136 * K}px; height: ${50 * K}px; background: linear-gradient(90deg, #C9CDD3, #EEF0F3 45%, #D5D8DD); }
#dsp .base { position: absolute; left: ${SC.x + SC.w / 2 - 170 * K}px; top: ${SC.y + SC.h + BZ + 44 * K}px; width: ${340 * K}px; height: ${16 * K}px; border-radius: 9px; background: linear-gradient(180deg, #E9EBEE, #C8CCD2); box-shadow: 0 18px 30px -8px rgba(17,19,23,.28); }
#scr { position: absolute; left: ${SC.x}px; top: ${SC.y}px; width: ${SC.w}px; height: ${SC.h}px; border-radius: ${15 * K}px; overflow: hidden; }
#scr-in { position: absolute; left: 0; top: 0; width: ${DW}px; height: ${DH}px; transform: scale(${K}); transform-origin: 0 0; background: radial-gradient(900px 600px at 14% 10%, #CDF3F8 0%, rgba(205,243,248,0) 62%), radial-gradient(900px 600px at 92% 92%, #DAD6FB 0%, rgba(218,214,251,0) 62%), linear-gradient(135deg, #DDF4F8 0%, #D9EAFA 58%, #E7E3FB 100%); }
#scr .mb { position: absolute; left: 0; top: 0; right: 0; height: 26px; display: flex; align-items: center; gap: 16px; padding: 0 16px; background: rgba(255,255,255,.6); }
#scr .mb b { width: 12px; height: 12px; border-radius: 4px; background: rgba(17,19,23,.5); } #scr .mb i { height: 7px; border-radius: 4px; background: rgba(17,19,23,.26); }
.wn { position: absolute; border-radius: 14px; overflow: hidden; background: #FFFFFF; box-shadow: 0 30px 60px -24px rgba(30,50,80,.45), 0 0 0 1px rgba(17,19,23,.07); transform-origin: 50% 60%; opacity: 0; }
.wn .bar { height: 34px; display: flex; align-items: center; gap: 7px; padding: 0 14px; border-bottom: 1px solid rgba(17,19,23,.07); } .wn .bar b { width: 10px; height: 10px; border-radius: 50%; background: rgba(17,19,23,.15); }
.wn .code { position: absolute; left: 22px; top: 56px; } .wn .code u { display: block; height: 10px; border-radius: 5px; margin-bottom: 13px; background: rgba(17,19,23,.11); }
.wn.dk { background: #1B1D29; } .wn.dk .bar { border-bottom-color: rgba(255,255,255,.07); } .wn.dk .bar b { background: rgba(255,255,255,.16); } .wn.dk .code u { background: rgba(255,255,255,.16); }
#w-web .hero { position: absolute; left: 22px; top: 54px; right: 22px; height: 190px; border-radius: 12px; background: linear-gradient(120deg, #FFD9A0, #FFB3C7 60%, #C9B8FF); }
#w-web .cd { position: absolute; top: 262px; width: 204px; height: 150px; border-radius: 12px; background: #F2F4F7; } #w-web .cd u { position: absolute; left: 16px; height: 9px; border-radius: 5px; background: rgba(17,19,23,.13); }
#w-full { position: absolute; left: 0; top: 0; width: ${DW}px; height: ${DH}px; background: radial-gradient(700px 460px at 50% 44%, #2A3350 0%, #12141F 70%); transform-origin: 50% 50%; opacity: 0; }
#w-full .play { position: absolute; left: ${DW / 2 - 44}px; top: ${DH / 2 - 62}px; width: 0; height: 0; border-left: 88px solid rgba(255,255,255,.92); border-top: 54px solid transparent; border-bottom: 54px solid transparent; }
#w-full .trk { position: absolute; left: 60px; right: 60px; bottom: 46px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.2); } #w-full .trk i { position: absolute; left: 0; top: 0; bottom: 0; width: 30%; border-radius: 4px; background: #FFFFFF; }
/* the colours */
.bigw { position: absolute; left: 0; top: ${L.col.wordY}px; width: ${W}px; text-align: center; font-size: ${L.col.wordSize}px; font-weight: 700; letter-spacing: -0.055em; word-spacing: 0.07em; line-height: 1; white-space: pre; }
.bigw .l { display: inline-block; opacity: 0; }
.nm { position: absolute; left: 0; top: 0; width: 350px; text-align: center; font-weight: 640; letter-spacing: -0.03em; line-height: 1.1; white-space: pre; opacity: 0; }
/* one needs you */
#nd-bub { position: absolute; left: 0; top: 0; width: ${r3(1264 * kB)}px; transform-origin: ${r3(631.5 * kB)}px ${r3(855 * kB)}px; } #nd-bub img { width: 100%; display: block; }
#nd-glow { position: absolute; left: ${r3(BUB.x + 120 * kB)}px; top: ${r3(BUB.y + 290 * kB)}px; width: ${r3(1024 * kB)}px; height: ${r3(156 * kB)}px; border-radius: ${r3(28 * kB)}px; box-shadow: 0 0 0 ${r3(6 * kB)}px ${tint(MOOD.needsYou.c, 0.5)}, 0 0 ${r3(60 * kB)}px ${tint(MOOD.needsYou.c, 0.55)}; opacity: 0; }
/* the window that comes to you */
#jw-wrap { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; perspective: 1600px; perspective-origin: 50% 30%; }
#jw { position: absolute; left: ${GEO.jump.win.x}px; top: ${GEO.jump.win.y}px; width: ${GEO.jump.win.w}px; height: ${GEO.jump.win.h}px; border-radius: 26px; overflow: hidden; background: #1B1D29; box-shadow: 0 60px 110px -40px rgba(17,19,23,.55), 0 14px 34px rgba(17,19,23,.14); transform-origin: 50% 100%; }
#jw .bar { height: 72px; display: flex; align-items: center; gap: 12px; padding: 0 26px; border-bottom: 1.5px solid rgba(255,255,255,.07); font-family: ${MONO}; font-weight: 500; font-size: 36px; color: rgba(255,255,255,.55); } #jw .bar b { width: 15px; height: 15px; border-radius: 50%; background: rgba(255,255,255,.16); } #jw .bar span { margin-left: 14px; }
#jw .tx { position: absolute; left: 46px; top: 108px; right: 46px; font-family: ${MONO}; font-size: 40px; font-weight: 500; line-height: 1; color: #FFFFFF; }
#jw .tx p, #jw .tx .prog { height: 76px; display: flex; align-items: center; white-space: nowrap; opacity: 0; } #jw .tx s { text-decoration: none; color: ${MOOD.working.c}; margin-right: 18px; }
#jw .tx .dim { color: rgba(255,255,255,.55); padding-left: 40px; } #jw .tx .d { width: 19px; height: 19px; border-radius: 50%; margin-right: 21px; flex: none; background: ${MOOD.working.c}; }
#jw .tx .prog { padding-left: 40px; gap: 26px; color: rgba(255,255,255,.7); } #jw .tx .trk { width: ${PORT ? 480 : 520}px; height: 16px; border-radius: 8px; background: rgba(255,255,255,.12); overflow: hidden; } #jw-fill { width: 0; height: 100%; border-radius: 8px; background: linear-gradient(90deg, ${MOOD.working.c}, #45D4E8); }
#jw .tx .tk { width: 36px; height: 36px; margin: 0 14px 0 36px; flex: none; }
#jw-flash { position: absolute; inset: 0; background: radial-gradient(70% 60% at 30% 85%, ${tint(MOOD.working.c, 0.35)}, rgba(0,0,0,0) 70%); opacity: 0; }
/* facts */
#fc { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 ${L.faces.fade[0]}%, rgba(0,0,0,0) ${L.faces.fade[1]}%); mask-image: linear-gradient(180deg, #000 0%, #000 ${L.faces.fade[0]}%, rgba(0,0,0,0) ${L.faces.fade[1]}%); }
#fc img { position: absolute; left: ${L.faces.left}px; top: ${L.faces.top}px; width: ${L.faces.w}px; display: block; opacity: 0; transform-origin: 50% 40%; }
#fc-n { position: absolute; left: 0; top: ${L.counter}px; width: ${W}px; text-align: center; font-family: ${MONO}; font-size: 32px; font-weight: 600; color: ${COL.ink3}; white-space: pre; }
#cards { overflow: hidden; }
.bt { position: absolute; left: 0; width: ${W}px; text-align: center; font-weight: 660; letter-spacing: -0.045em; line-height: 1.04; white-space: pre; color: #FFFFFF; transform-origin: 50% 50%; opacity: 0; }
/* the end */
#en-line { position: absolute; left: 0; top: ${L.end.lineTop}px; width: ${W}px; text-align: center; font-size: ${L.end.line}px; font-weight: 540; letter-spacing: -0.02em; line-height: 1.2; color: ${COL.ink2}; white-space: pre; } #en-line .w { display: inline-block; opacity: 0; }
#en-small { position: absolute; left: 0; top: ${L.end.smallTop}px; width: ${W}px; text-align: center; font-size: ${L.end.small}px; font-weight: 500; line-height: 1.2; color: ${COL.ink3}; white-space: pre; opacity: 0; } #en-small b { ${PORT ? 'display: block; margin-top: 14px;' : 'margin-left: 44px;'} font-family: ${MONO}; font-weight: 600; font-size: ${L.end.small}px; color: ${COL.ink2}; }
/* bursts of colour across a cut */
.burst { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; overflow: hidden; pointer-events: none; }
.pill { position: absolute; left: 0; top: 0; width: ${Math.round(D * 1.5)}px; height: ${Math.round(D * 0.3)}px; margin: -${Math.round(D * 0.15)}px 0 0 -${Math.round(D * 0.75)}px; border-radius: ${Math.round(D * 0.15)}px; opacity: 0; }
/* the pointer and its rings */
#cur { position: absolute; left: 0; top: 0; width: ${CUR.size}px; height: ${CUR.size}px; transform-origin: ${CUR.tipX}px ${CUR.tipY}px; }
#cur svg { width: ${CUR.size}px; height: ${CUR.size}px; overflow: visible; filter: drop-shadow(0 10px 12px rgba(17, 19, 23, .28)); }
#rips { position: absolute; left: 0; top: 0; overflow: visible; } #rips circle { fill: none; stroke: ${COL.ink}; opacity: 0; }
/* honesty */
#label { position: absolute; ${PORT ? `left: 0; top: 292px; width: ${W}px; display: flex; justify-content: center;` : 'right: 30px; top: 22px;'} }
#label span { height: ${PORT ? 50 : 48}px; padding: 0 20px; display: flex; align-items: center; font-size: ${PORT ? 30 : 28}px; font-weight: 520; white-space: nowrap; color: ${COL.ink2}; background: rgba(255,255,255,.82); border: 1px solid rgba(17,19,23,.10); border-radius: 25px; }
`;

// ------------------------------------------------------------------ markup
const TICK = `<svg class="tk" viewBox="0 0 24 24"><path d="m5 12.6 4.4 4.4L19 7.4" fill="none" stroke="${MOOD.working.c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const T1 = TYPED.find(x => x[0] === 'desk1'); const deskText = PORT ? T1[1].replace('on ', 'on\n') : T1[1];
const needText = PORT ? TYPED.find(x => x[0] === 'need')[1].replace('let ', '\nlet ') : TYPED.find(x => x[0] === 'need')[1];
const longest = SLOT.reduce((a, b) => b.length > a.length ? b : a);
const g0 = MOOD.idle.g;
const slotWord = (w, i) => `<span class="sw" data-i="${i}"><span class="in">${[...w].map((ch, k) => `<span style="color:${mixC(g0[0], g0[1], w.length > 1 ? k / (w.length - 1) : 0)}">${esc(ch)}</span>`).join('')}</span></span>`;
const pills = (b, i) => `<div class="burst" id="burst-${i}" data-layout-allow-overflow data-layout-allow-occlusion>${b.cols.map(k => `<i class="pill" style="background:linear-gradient(90deg, ${MOOD[k].c}, ${mixC(MOOD[k].c, '#FFFFFF', 0.35)})"></i>`).join('')}</div>`;
const BODY = `
<canvas id="bg" class="full" width="${W}" height="${H}" data-layout-allow-overflow></canvas>
${STATES.map(s => `<div class="spill" id="sp-${s.k}" style="background:radial-gradient(closest-side, ${s.c}8C 0%, ${s.c}38 48%, ${s.c}00 100%)"></div>`).join('')}
<div id="cam" class="full">
 <div id="s-hook" class="grp"><div id="hk" data-layout-allow-overflow><span id="hk-a">Meet your</span><span id="hk-chip"><img id="hk-f0" src="${faceSrc('sleepy')}" alt=""><img id="hk-f1" src="${faceSrc('happy')}" alt="" style="opacity:0"></span><span id="hk-slot">${SLOT.map(slotWord).join('')}</span></div></div>
 <div id="s-wake" class="grp">${vx('wk-vx', 'wake')}${typed('hello', TYPED[0][1], '', `top:${L.hello.top}px;font-size:${L.hello.size}px`)}</div>
 <div id="s-desk" class="grp"><div id="dsp" data-layout-allow-overflow><div class="neck"></div><div class="base"></div><div class="body"></div>
   <div id="scr"><div id="scr-in"><div class="mb"><b></b><i style="width:44px"></i><i style="width:30px"></i><i style="width:36px"></i><i style="width:32px"></i></div>
    ${win('w-edit', '', [44, 58, 560, 470], `<div class="code">${bars(7, 15, 0.92)}</div>`)}${win('w-term', 'dk', [430, 176, 520, 380], `<div class="code">${bars(23, 11, 0.8)}</div>`)}
    ${win('w-chat', '', [700, 70, 300, 230], `<div class="code">${bars(41, 6, 0.42)}</div>`)}
    ${win('w-web', '', [150, 84, 700, 500], `<div class="hero"></div>${[0, 1, 2].map(i => `<div class="cd" style="left:${22 + i * 226}px"><u style="top:96px;width:120px"></u><u style="top:116px;width:76px"></u></div>`).join('')}`)}
    <div id="w-full"><div class="play"></div><div class="trk"><i id="w-prog"></i></div></div></div></div></div>
  ${vx('cr-vx', 'carry')}</div>
 <div id="s-col" class="grp">${STATES.slice(1).map(s => `<i class="flood" style="background:${mixC(s.c, '#FFFFFF', 0.86)}"></i>`).join('')}<i class="flood" id="fl-white" style="background:#FFFFFF"></i>
  ${STATES.slice(1).map(s => `<div class="bigw" style="color:${s.d}" data-layout-allow-overflow>${[...s.name].map(ch => `<span class="l">${ch === ' ' ? ' ' : esc(ch)}</span>`).join('')}</div>`).join('')}${vx('cl-vx', 'col')}
  ${LN.map(k => vx('ln-' + k, 'ln-' + k)).join('')}${STATES.map(s => `<div class="nm" style="color:${s.d};font-size:${L.col.nm}px">${esc(s.name)}</div>`).join('')}</div>
 <div id="s-need" class="grp">${vx('nd-vx', 'needs')}<div id="nd-bub" data-layout-allow-overflow><img src="${BUBN}" alt=""></div><div id="nd-glow"></div></div>
 <div id="s-jump" class="grp"><div id="jw-wrap"><div id="jw"><div class="bar"><b></b><b></b><b></b><span>api</span></div><div class="tx"><p><s>&gt;</s> claude</p><p><i class="d"></i>Bash(npm test)</p><p class="dim">Allowed. Running the tests.</p><div class="prog"><div class="trk"><div id="jw-fill"></div></div><span id="jw-n">0 / 42</span></div><p id="jw-ok">${TICK}42 tests passed</p></div><div id="jw-flash"></div></div></div>
  ${vx('jp-vx', 'jump')}</div>
 <div id="s-cast" class="grp">${CAST.map(([k]) => vx('ch-' + k, 'ch-' + k)).join('')}${CAST.map(([k, n]) => `<div class="nm" style="color:${COL.ink};font-size:${L.cast.nm}px">${esc(n)}</div>`).join('')}</div>
 <div id="s-facts" class="grp"><div id="fc">${FACES.map(n => { const s = faceSrc(n); return s ? `<img src="${s}" alt="">` : ''; }).join('')}</div><div id="fc-n">01 / 12</div>
  <div id="nine">${BEHAVIOURS.map(k => vx('bh-' + k, 'bh-' + k)).join('')}</div></div>
 <div id="s-end" class="grp">${vx('en-vx', 'end')}${typed('mark', 'Vertex Buddy', '', `top:${L.end.markTop}px;font-size:${L.end.mark}px;font-weight:660;letter-spacing:-0.045em`)}
  <div id="en-line">${(PORT ? TAG.replace('. ', '.\n') : TAG).split(/( |\n)/).map(w => w === ' ' ? ' ' : w === '\n' ? '<br>' : w ? `<span class="w">${esc(w)}</span>` : '').join('')}</div><div id="en-small">${esc(HONEST)}<b>${esc(REPO)}</b></div></div>
 <svg id="rips" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><circle r="0"/><circle r="0"/><circle r="0"/></svg>
 <div id="cur" data-layout-allow-occlusion data-layout-allow-overflow><svg viewBox="0 0 24 24"><path d="M5.2 2.6V19.4L9.6 15.3L12.6 21.6L15.2 20.4L12.3 14.3H18.4Z" fill="#111317" stroke="#FFFFFF" stroke-width="1.25" stroke-linejoin="round"/></svg></div>
</div>
<div id="cards" class="full">
 <div class="bt" id="bt-hooks" style="top:${PORT ? 690 : 430}px;font-size:${L.card[0]}px">No hooks.</div><div class="bt" id="bt-sent" style="top:${PORT ? 640 : 452}px;font-size:${L.card[1]}px">${PORT ? 'Nothing sent\nanywhere.' : 'Nothing sent anywhere.'}</div></div>
${typed('desk1', deskText, '', `top:${L.desk.top}px;font-size:${L.big}px`)}
${typed('need', needText, '', `top:${L.head.top}px;font-size:${L.head.size}px;font-weight:620;letter-spacing:-0.03em;line-height:1.16`)}
${HEADS.map(([id, a, b, , , mk]) => headline(id, a, b, mk)).join('\n')}
${BURSTS.map(pills).join('')}
<div id="label" data-layout-allow-occlusion><span>${esc(LABEL)}</span></div>`;
const FILM = { T, STATES, COL, GEO, POINTER, CLICKS, CUR, BURSTS, TYPED: TYPED.map(([id, s, cps, t0]) => ({ id, n: plain(s).replace(/\n/g, '').length, cps, t0 })), HEADS: HEADS.map(([id, a, b, from, to]) => ({ id, from, to })),
  FONTS: hasSwz ? ['620 100px "Switzer"', '700 100px "Switzer"', '640 100px "Switzer"'] : [] };
fs.writeFileSync(path.join(OUT, 'compositions/film.html'), `<template>
<style>
${CSS}
</style>
<div id="root" data-composition-id="film" data-width="${W}" data-height="${H}">
${BODY}
</div>
<script>
(function () {
  const FILM = ${J(FILM)};
${fs.readFileSync(path.join(HERE, 'meet-runtime.js'), 'utf8')}
  const tl = gsap.timeline({ paused: true });
  tl.to(window.__meetDriver, { t: ${T.END}, duration: ${T.END}, ease: "none" }, 0);
  window.__timelines["film"] = tl;
})();
</script>
</template>
`);
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="${PORT ? 'portrait' : 'landscape'}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>Meet Vertex${PORT ? ' (Reel)' : ''}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${COL.stage}; }
      #root { background: ${COL.stage}; }
    </style>
  </head>
  <body>
    <!-- Generated by video/source/build/meet.mjs. Edit the builder, then run: video/source/bin/make build ${FILM_ID} -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${T.END}" data-width="${W}" data-height="${H}">
      <div id="film" data-composition-id="film" data-composition-src="compositions/film.html" data-start="0" data-duration="${T.END}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>
${hasMix ? `      <audio id="mix" class="clip" src="assets/audio/vertex-mix-meet.wav" data-start="0" data-duration="${T.END}" data-volume="1" data-track-index="60" data-timeline-role="music"></audio>` : '      <!-- no sound yet: bin/make music meet writes assets/audio/music/vertex-mix-meet.wav -->'}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
// ------------------------------------------------------------------ the reading rule and the score's cue list
const short = sentences().filter(([id, text, a, b]) => b - a < 0.5 + 0.3 * text.split(' ').length - 1e-6); if (short.length) throw new Error('on screen too briefly to read: ' + short.map(s => s[0] + ' (' + (s[3] - s[2]).toFixed(2) + ' s)').join(', '));
const TL = { film: 'meet', duration: T.END, fps: FPS, beat: BEAT, note: 'Written by build/meet.mjs from build/meet-kit.mjs. The score follows these cues; both sizes use the one mix.', cues: cues() };
const tlTxt = JSON.stringify(TL, null, 1) + '\n', tlPath = path.join(VIDEO, 'storyboard/timeline-meet.json');
const old = fs.existsSync(tlPath) ? fs.readFileSync(tlPath, 'utf8') : ''; if (old !== tlTxt) fs.writeFileSync(tlPath, tlTxt);
console.log(`${FILM_ID}: ${W} x ${H}, ${T.END} s; timeline ${old === tlTxt ? 'unchanged' : 'written'} (sha256 ${crypto.createHash('sha256').update(tlTxt).digest('hex').slice(0, 12)}); sound ${hasMix ? 'linked' : 'not yet'}; type ${hasSwz ? 'Switzer' : 'Inter'}; takes missing: ${Object.entries(TAKE).filter(([k, v]) => !v).map(([k]) => k).join(', ') || 'none'}; ${track} clips`);
