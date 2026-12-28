// "Hello, Vertex" for Instagram Reels (2026-12-15): the builder of the HyperFrames project video/source/hello-reel
// (1080 x 1920, 30 fps, 52 s). The same film as build/hello.mjs: the same cut, the same times (build/hello-kit.mjs) and the same
// sound (assets/audio/music/vertex-mix-hello.wav), composed again for a phone held upright rather than squeezed into it.
// What is different from the landscape film:
//   - the app draws over a Reel, so every word stays inside Instagram's clear area (14% to 65% of the height, 6% from each side:
//     269 to 1248 px, the same numbers the HyperFrames checker tests) and below 285 px, where the feed's 4:5 crop begins;
//     a Vertex may stand a little lower (to 1330 px), the rest of the floor is empty on purpose
//   - the headline of each shot sits at the top of that band, the product under it; rows become grids (3 + 2, 2 x 2, 3 x 3)
//   - type is about 1.3 times larger; long lines break in two
//   - one new line is on screen from the first frame, because a Reel is judged in its first second: HOOK
// Vertex and the bubble are recorded from the app (the takes of bin/make footage hello); the display, its windows, the terminal
// window and the stage are the film's illustration.
// Writes: source/hello-reel/ (index.html, compositions/film.html, assets/). It does not write the cue list: the sound is hello's.
// In the page: build/hello-runtime.js (draw(t)), shared with the landscape film.
//   node build/hello-reel.mjs          (bin/make build hello-reel)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { VIDEO, r3, esc, strokes } from './kit.mjs';
import { FPS, LABEL, REPO, TAG, HONEST, COL, STATES, CAST, BEHAVIOURS, FACES, T, CAPS, cues, sentences } from './hello-kit.mjs';

const W = 1080, H = 1920;
export const HOOK = ['A desktop buddy', 'for Claude Code.'];        // on the first frame, above a sleeping Vertex
const SAFE = { top: 285, bottom: 1248, left: 65, right: 1015, product: 1330 };     // where words may be, and how low a Vertex may stand
const P = 'hello-reel', HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(VIDEO, 'source', P), J = JSON.stringify;
const FOOT = path.join(VIDEO, 'assets/footage-hello');
for (const d of ['compositions', 'assets/stills', 'assets/footage', 'assets/fonts', 'assets/audio']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const asset = (from, to) => { const dst = path.join(OUT, 'assets', to); fs.mkdirSync(path.dirname(dst), { recursive: true }); if (fs.existsSync(dst)) fs.rmSync(dst); try { fs.linkSync(from, dst); } catch { fs.copyFileSync(from, dst); } return 'assets/' + to; };
// type: Switzer (free licence, kept out of git: video/assets/fonts/README.md). Without the file the film falls back to Inter.
const SWZ = path.join(VIDEO, 'assets/fonts/switzer/switzer-var.woff2'), hasSwz = fs.existsSync(SWZ);
if (hasSwz) { asset(SWZ, 'fonts/switzer-var.woff2'); asset(path.join(VIDEO, 'assets/fonts/switzer/SWITZER-LICENSE.txt'), 'fonts/SWITZER-LICENSE.txt'); }
for (const f of ['jetbrains-mono-var-latin.woff2', 'OFL.txt']) asset(path.join(VIDEO, 'assets/fonts', f), 'fonts/' + f);
const MOOD = Object.fromEntries(STATES.map(s => [s.k, s.c]));
// the takes: where each stands in the film (a, b: film seconds). The same takes as the landscape film.
const LN = ['asleep', 'idle', 'work', 'turn', 'needs'];
const TAKES = {
  wake: { a: T.wake.t0, b: T.wake.out[1] }, carry: { a: T.desk.t0, b: T.desk.out[1] }, col: { a: T.col.t0, b: T.col.line + 0.4 },
  ...Object.fromEntries(LN.map(k => ['ln-' + k, { a: T.col.line, b: T.col.out[1] }])),
  needs: { a: T.need.t0, b: T.need.cut }, jump: { a: T.jump.t0, b: T.jump.out[1] },
  ...Object.fromEntries(CAST.map(([k]) => ['ch-' + k, { a: T.cast.t0, b: T.cast.out[1] }])),
  ...Object.fromEntries(BEHAVIOURS.map(k => ['bh-' + k, { a: T.facts.nine[0], b: T.facts.nine[1] }])),
  end: { a: T.end.t0, b: T.END },
};
const TAKE = {}; for (const [k, v] of Object.entries(TAKES)) { const webm = path.join(FOOT, k + '.webm'), js = path.join(FOOT, k, 'take.json');
  if (fs.existsSync(webm) && fs.existsSync(js)) { asset(webm, `footage/${k}.webm`); const m = JSON.parse(fs.readFileSync(js, 'utf8')); TAKE[k] = { ...v, frames: m.frames, w: m.size.w, h: m.size.h }; } else TAKE[k] = null; }
const faceSrc = n => { const src = path.join(FOOT, 'faces', n + '.png'); return fs.existsSync(src) ? asset(src, 'stills/face-' + n + '.png') : null; };
const BUBN = asset(path.join(FOOT, 'bubble-needs.png'), 'stills/bubble-needs.png');
const MIX = path.join(VIDEO, 'assets/audio/music/vertex-mix-hello.wav'), hasMix = fs.existsSync(MIX); if (hasMix) asset(MIX, 'audio/vertex-mix-hello.wav');
const putOnce = (f, s) => { if (!fs.existsSync(path.join(OUT, f))) fs.writeFileSync(path.join(OUT, f), s); };
putOnce('hyperframes.json', J({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n');
putOnce('meta.json', J({ id: P, name: 'vertex-buddy-hello-reel', createdAt: '2026-12-15T00:00:00.000Z' }, null, 2) + '\n');
putOnce('package.json', J({ name: P, private: true, type: 'module' }, null, 2) + '\n');

// ------------------------------------------------------------------ geometry (film px). A Vertex is placed by its feet and by how tall the character stands.
const KH = 0.639, GROUND = 0.926;                       // of the take's frame: the character's height, and where its feet are
const HEAD = 380;                                       // the top of the headline: one line ends at 468, two at 556
const GEO = { kh: KH, ground: GROUND, cam: '540px 860px' };
GEO.hero = { fx: 540, fy: 1050, hc: 445 };
// the display: the landscape film's monitor (a screen of 1060 x 663) at 0.9, so the whole of it fits the width; then the camera
// moves closer toward the corner where Vertex stands and the left of the display runs off the frame
const DW = 1060, DH = 663, K = 0.9, BZ = 14, SC = { x: 63, y: 614, w: DW * K, h: r3(DH * K) };
GEO.dsp = { sc: SC, from: 1200, push: 1.14, ax: SC.x + SC.w + BZ, ay: SC.y - BZ, start: { fx: 540, fy: 1080, hc: 420 }, pFrom: [1170, 1540], pExit: [1190, 1480],
  in: { fx: SC.x + SC.w - 135, fy: SC.y + SC.h - 13, hc: 146 }, lift: { fx: 500, fy: 920, hc: 400 }, over: { fx: SC.x + SC.w - 135, fy: SC.y + SC.h - 67, hc: 155 } };
// the colours: the giant word is the headline; then all five, three above two
const ROW5 = [[210, 828], [540, 828], [870, 828], [375, 1158], [705, 1158]];
GEO.col = { wordY: 380, hero: { fx: 540, fy: 1200, hc: 540 }, row: ROW5.map(([fx, fy]) => ({ fx, fy, hc: 212, ny: fy + 16 })), nameY: 0, spill: { x: 540, y: 1212 } };
// one needs you: the app's bubble (bubble-needs.png, 1264 x 968 with 97 px of shadow around it; tail tip at 631.5, 855), Vertex under its tail
const kB = 0.78, NV = { fx: 540, fy: 1325, hc: 240 }, NH = NV.hc / KH;
GEO.need = { vx: NV, bub: { x: r3(NV.fx - 631.5 * kB), y: r3(NV.fy - GROUND * NH + 0.287 * NH - 855 * kB - 4) }, press: { x: 554, y: r3(NV.fy - NV.hc + 0.32 * NV.hc) } };
GEO.jump = { win: { x: 60, y: 596, w: 960, h: 540 }, vx: { fx: 800, fy: 1310, hc: 300 } };
GEO.cast = { row: [[300, 808], [780, 808], [300, 1160], [780, 1160]].map(([fx, fy]) => ({ fx, fy, hc: 210, ny: fy + 14 })), nameY: 0, from: 1200 };
GEO.nine = { row: BEHAVIOURS.map((b, i) => ({ fx: 215 + (i % 3) * 325, fy: 750 + Math.floor(i / 3) * 270, hc: 200 })) };
GEO.end = { vx: { fx: 540, fy: 790, hc: 360 }, pat: { x: 560, y: 533 } };
// the pointer: [t0 enter, t1 arrive, t2 leave, t3 gone], from, to (the tip), exit, press. It comes and goes by the right edge.
const TAP = [GEO.hero.fx + 22, GEO.hero.fy - GEO.hero.hc + 82];
const POINTER = [
  { t0: T.wake.cur[0], t1: T.wake.cur[1], t2: T.wake.tap + 0.35, t3: T.wake.tap + 0.95, from: [1170, 1440], to: TAP, exit: [1190, 1000], press: T.wake.tap },
  { t0: T.need.cur[0], t1: T.need.cur[1], t2: T.need.cut, t3: T.need.cut + 0.01, from: [1170, 1640], to: [GEO.need.press.x, GEO.need.press.y], exit: [GEO.need.press.x, GEO.need.press.y], press: T.need.press },
  { t0: T.end.cur[0], t1: T.end.cur[1], t2: T.end.pat + 0.3, t3: T.end.pat + 0.95, from: [1170, 1200], to: [GEO.end.pat.x, GEO.end.pat.y], exit: [1190, 720], press: T.end.pat },
];
const CLICKS = [{ t: T.wake.tap, x: TAP[0], y: TAP[1] }, { t: T.need.press, x: GEO.need.press.x, y: GEO.need.press.y }, { t: T.end.pat, x: GEO.end.pat.x, y: GEO.end.pat.y }];
const CUR = { size: 150, tipX: 32.5, tipY: 16.2 };

// ------------------------------------------------------------------ the composition
const fN = t => Math.round(t * FPS); let track = 0;
const clip = (id, k) => { const v = TAKE[k]; if (!v) return `<!-- no take yet: ${k} -->`; const frames = Math.min(v.frames, fN(v.b) - fN(v.a));
  return `<video id="${id}" class="clip" src="assets/footage/${k}.webm" muted playsinline data-layout-allow-occlusion data-layout-allow-overflow data-start="${r3(fN(v.a) / FPS)}" data-duration="${r3(frames / FPS)}" data-track-index="${++track}"></video>`; };
// a Vertex: the take in a box of the take's own size, with a soft contact shadow; the runtime places it by its feet
const vx = (id, k) => { const v = TAKE[k] || { w: 960, h: 870 }; return `<div class="vx" id="${id}" data-w="${v.w}" data-h="${v.h}" style="width:${v.w}px;height:${v.h}px" data-layout-allow-occlusion data-layout-allow-overflow><i class="sh"></i>${clip(id + '-v', k)}</div>`; };
const FONT = hasSwz ? '"Switzer", "Helvetica Neue", Arial, sans-serif' : '"Inter", "Helvetica Neue", Arial, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
const bars = (seed, n, k) => strokes(seed, n).map(s => `<u style="width:${Math.round(s.w * k)}px;margin-left:${Math.round(s.ind * k)}px${s.tint > 0.72 ? ';background:rgba(72,217,127,.75)' : s.tint < 0.16 ? ';background:rgba(69,212,232,.8)' : ''}"></u>`).join('');
const win = (id, cls, b, body) => `<div class="wn ${cls}" id="${id}" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px"><div class="bar"><b></b><b></b><b></b></div>${body}</div>`;
const CSS = `
${hasSwz ? '@font-face { font-family: "Switzer"; src: url("assets/fonts/switzer-var.woff2") format("woff2"); font-weight: 100 900; font-display: block; }' : ''}
@font-face { font-family: "JetBrains Mono"; src: url("assets/fonts/jetbrains-mono-var-latin.woff2") format("woff2"); font-weight: 400 700; font-display: block; }
#root { position: absolute; inset: 0; overflow: hidden; background: ${COL.stage}; color: ${COL.ink}; font-family: ${FONT}; font-kerning: normal; -webkit-font-smoothing: antialiased; }
#root * { box-sizing: border-box; margin: 0; padding: 0; }
.full { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
.grp { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
video { display: block; }
/* the stage: a white seamless ground that darkens toward the floor's near edge, under the band where the app draws; and the colour a Vertex throws on it */
#stage { background: radial-gradient(190% 70% at 50% 30%, #FFFFFF 0%, #FFFFFF 46%, #F6F7F9 72%, ${COL.floor} 100%); }
.spill { position: absolute; left: 0; top: 0; width: 1000px; height: 230px; margin: -115px 0 0 -500px; border-radius: 50%; opacity: 0; transform-origin: 50% 50%; }
#cam { transform-origin: 540px 860px; }
/* a Vertex */
.vx { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.vx video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.vx .sh { position: absolute; left: 24%; top: 88.6%; width: 52%; height: 7.4%; border-radius: 50%; background: radial-gradient(closest-side, rgba(17,19,23,.22) 0%, rgba(17,19,23,.08) 55%, rgba(17,19,23,0) 100%); }
/* headlines: a few words at the top of the band, centred; a second sentence in grey on its own line */
.cp, #hook { position: absolute; left: 0; top: ${HEAD}px; width: ${W}px; text-align: center; font-size: 76px; font-weight: 620; letter-spacing: -0.03em; line-height: 1.16; white-space: pre; }
.cp { opacity: 0; } .cp .g { color: ${COL.ink3}; }
/* the wake */
#hello { position: absolute; left: 0; top: 1092px; width: ${W}px; text-align: center; font-size: 116px; font-weight: 640; letter-spacing: -0.045em; line-height: 1.1; white-space: pre; transform-origin: 50% 60%; }
/* the display */
#dsp { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 540px 900px; }
#dsp .body { position: absolute; left: ${SC.x - BZ}px; top: ${SC.y - BZ}px; width: ${SC.w + 2 * BZ}px; height: ${SC.h + 2 * BZ}px; border-radius: 27px; background: linear-gradient(180deg, #1B1D22, #0F1013); box-shadow: 0 46px 80px -28px rgba(17,19,23,.30), 0 14px 30px rgba(17,19,23,.12), inset 0 0 0 1.5px rgba(255,255,255,.10); }
#dsp .neck { position: absolute; left: 479px; top: ${SC.y + SC.h + BZ - 2}px; width: 122px; height: 44px; background: linear-gradient(90deg, #C9CDD3, #EEF0F3 45%, #D5D8DD); }
#dsp .base { position: absolute; left: 387px; top: ${SC.y + SC.h + BZ + 38}px; width: 306px; height: 14px; border-radius: 8px; background: linear-gradient(180deg, #E9EBEE, #C8CCD2); box-shadow: 0 16px 28px -8px rgba(17,19,23,.28); }
#scr { position: absolute; left: ${SC.x}px; top: ${SC.y}px; width: ${SC.w}px; height: ${SC.h}px; border-radius: 13px; overflow: hidden; }
#scr-in { position: absolute; left: 0; top: 0; width: ${DW}px; height: ${DH}px; transform: scale(${K}); transform-origin: 0 0; background: radial-gradient(900px 600px at 14% 10%, #CDF3F8 0%, rgba(205,243,248,0) 62%), radial-gradient(900px 600px at 92% 92%, #DAD6FB 0%, rgba(218,214,251,0) 62%), linear-gradient(135deg, #DDF4F8 0%, #D9EAFA 58%, #E7E3FB 100%); }
#scr .mb { position: absolute; left: 0; top: 0; right: 0; height: 26px; display: flex; align-items: center; gap: 16px; padding: 0 16px; background: rgba(255,255,255,.6); }
#scr .mb b { width: 12px; height: 12px; border-radius: 4px; background: rgba(17,19,23,.5); } #scr .mb i { height: 7px; border-radius: 4px; background: rgba(17,19,23,.26); }
.wn { position: absolute; border-radius: 14px; overflow: hidden; background: #FFFFFF; box-shadow: 0 30px 60px -24px rgba(30,50,80,.45), 0 0 0 1px rgba(17,19,23,.07); transform-origin: 50% 50%; }
.wn .bar { height: 34px; display: flex; align-items: center; gap: 7px; padding: 0 14px; border-bottom: 1px solid rgba(17,19,23,.07); } .wn .bar b { width: 10px; height: 10px; border-radius: 50%; background: rgba(17,19,23,.15); }
.wn .code { position: absolute; left: 22px; top: 56px; } .wn .code u { display: block; height: 10px; border-radius: 5px; margin-bottom: 13px; background: rgba(17,19,23,.11); }
.wn.dk { background: #1B1D29; box-shadow: 0 30px 60px -24px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.08); } .wn.dk .bar { border-bottom-color: rgba(255,255,255,.07); } .wn.dk .bar b { background: rgba(255,255,255,.16); } .wn.dk .code u { background: rgba(255,255,255,.16); }
#w-web .hero { position: absolute; left: 22px; top: 54px; right: 22px; height: 190px; border-radius: 12px; background: linear-gradient(120deg, #FFD9A0, #FFB3C7 60%, #C9B8FF); }
#w-web .cd { position: absolute; top: 262px; width: 204px; height: 150px; border-radius: 12px; background: #F2F4F7; } #w-web .cd u { position: absolute; left: 16px; height: 9px; border-radius: 5px; background: rgba(17,19,23,.13); }
#w-full { position: absolute; left: 0; top: 0; width: ${DW}px; height: ${DH}px; background: radial-gradient(700px 460px at 50% 44%, #2A3350 0%, #12141F 70%); transform-origin: 50% 50%; }
#w-full .play { position: absolute; left: ${DW / 2 - 44}px; top: ${DH / 2 - 62}px; width: 0; height: 0; border-left: 88px solid rgba(255,255,255,.92); border-top: 54px solid transparent; border-bottom: 54px solid transparent; }
#w-full .trk { position: absolute; left: 60px; right: 60px; bottom: 46px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.2); } #w-full .trk i { position: absolute; left: 0; top: 0; bottom: 0; width: 30%; border-radius: 4px; background: #FFFFFF; }
/* the colours */
.bigw { position: absolute; left: 0; top: ${GEO.col.wordY}px; width: ${W}px; text-align: center; font-size: 196px; font-weight: 700; letter-spacing: -0.055em; word-spacing: 0.07em; line-height: 1; white-space: pre; transform-origin: 50% 50%; opacity: 0; }
.nm { position: absolute; left: 0; top: 0; width: 350px; text-align: center; font-size: 50px; font-weight: 640; letter-spacing: -0.03em; line-height: 1.1; white-space: pre; opacity: 0; }
/* one needs you */
#nd-bub { position: absolute; left: 0; top: 0; width: ${r3(1264 * kB)}px; transform-origin: ${r3(631.5 * kB)}px ${r3(855 * kB)}px; } #nd-bub img { width: 100%; display: block; }
/* the window that comes to you */
#jw { position: absolute; left: 0; top: 0; width: ${GEO.jump.win.w}px; height: ${GEO.jump.win.h}px; border-radius: 26px; overflow: hidden; background: #1B1D29; box-shadow: 0 60px 110px -40px rgba(17,19,23,.55), 0 14px 34px rgba(17,19,23,.14); transform-origin: 50% 100%; }
#jw .bar { height: 72px; display: flex; align-items: center; gap: 12px; padding: 0 26px; border-bottom: 1.5px solid rgba(255,255,255,.07); font-family: ${MONO}; font-weight: 500; font-size: 36px; color: rgba(255,255,255,.55); } #jw .bar b { width: 15px; height: 15px; border-radius: 50%; background: rgba(255,255,255,.16); } #jw .bar span { margin-left: 14px; }
#jw .tx { position: absolute; left: 46px; top: 108px; right: 46px; font-family: ${MONO}; font-size: 40px; font-weight: 500; line-height: 1; color: #FFFFFF; }
#jw .tx p, #jw .tx .prog { height: 76px; display: flex; align-items: center; white-space: nowrap; } #jw .tx s { text-decoration: none; color: ${MOOD.working}; margin-right: 18px; }
#jw .tx .dim { color: rgba(255,255,255,.55); padding-left: 40px; } #jw .tx .d { width: 19px; height: 19px; border-radius: 50%; margin-right: 21px; flex: none; background: ${MOOD.working}; }
#jw .tx .prog { padding-left: 40px; gap: 26px; color: rgba(255,255,255,.7); } #jw .tx .trk { width: 520px; height: 16px; border-radius: 8px; background: rgba(255,255,255,.12); overflow: hidden; } #jw-fill { width: 0; height: 100%; border-radius: 8px; background: linear-gradient(90deg, ${MOOD.working}, #45D4E8); }
#jw .tx .tk { width: 36px; height: 36px; margin: 0 14px 0 36px; flex: none; } .ln { opacity: 0; }
#jring { position: absolute; left: 0; top: 0; overflow: visible; }
/* facts */
#fc { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 60%, rgba(0,0,0,0) 69%); mask-image: linear-gradient(180deg, #000 0%, #000 60%, rgba(0,0,0,0) 69%); }
#fc img { position: absolute; left: -210px; top: 130px; width: 1500px; display: block; opacity: 0; }
.bt { position: absolute; left: 0; width: ${W}px; text-align: center; font-weight: 640; letter-spacing: -0.045em; line-height: 1.04; white-space: pre; transform-origin: 50% 55%; opacity: 0; }
/* the end */
#en-mark { position: absolute; left: 0; top: 836px; width: ${W}px; text-align: center; font-size: 140px; font-weight: 660; letter-spacing: -0.045em; line-height: 1.1; white-space: pre; transform-origin: 50% 60%; }
#en-line { position: absolute; left: 0; top: 1004px; width: ${W}px; text-align: center; font-size: 50px; font-weight: 540; letter-spacing: -0.02em; line-height: 1.2; color: ${COL.ink2}; white-space: pre; }
#en-small { position: absolute; left: 0; top: 1146px; width: ${W}px; text-align: center; font-size: 30px; font-weight: 500; line-height: 1.2; color: ${COL.ink3}; white-space: pre; } #en-small b { display: block; margin-top: 14px; font-family: ${MONO}; font-weight: 600; font-size: 30px; color: ${COL.ink2}; }
/* the pointer */
#cur { position: absolute; left: 0; top: 0; width: ${CUR.size}px; height: ${CUR.size}px; transform-origin: ${CUR.tipX}px ${CUR.tipY}px; }
#cur svg { width: ${CUR.size}px; height: ${CUR.size}px; overflow: visible; filter: drop-shadow(0 10px 12px rgba(17, 19, 23, .28)); }
#rips { position: absolute; left: 0; top: 0; overflow: visible; } #rips circle { fill: none; stroke: ${COL.ink}; opacity: 0; }
/* honesty: at the top of the band, so the feed's 4:5 crop keeps it */
#label { position: absolute; left: 0; top: ${SAFE.top + 7}px; width: ${W}px; display: flex; justify-content: center; }
#label span { height: 50px; padding: 0 20px; display: flex; align-items: center; font-size: 30px; font-weight: 520; white-space: nowrap; color: ${COL.ink2}; background: rgba(255,255,255,.82); border: 1px solid rgba(17,19,23,.10); border-radius: 25px; }
`;
const TICK = `<svg class="tk" viewBox="0 0 24 24"><path d="m5 12.6 4.4 4.4L19 7.4" fill="none" stroke="${MOOD.working}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const caps = CAPS.map(([id, a, b]) => `<div class="cp" id="cp-${id}" data-layout-allow-overflow>${esc(a)}${b ? `\n<span class="g">${esc(b)}</span>` : ''}</div>`).join('');
const BODY = `
<div id="stage" class="full"></div>
${STATES.map(s => `<div class="spill" id="sp-${s.k}" style="background:radial-gradient(closest-side, ${s.c}8C 0%, ${s.c}38 48%, ${s.c}00 100%)"></div>`).join('')}
<div id="cam" class="full">
 <div id="s-wake" class="grp">${vx('wk-vx', 'wake')}<div id="hook">${HOOK.map(esc).join('\n')}</div><div id="hello">Hello, Vertex.</div></div>
 <div id="s-desk" class="grp"><div id="dsp" data-layout-allow-overflow><div class="neck"></div><div class="base"></div><div class="body"></div>
   <div id="scr"><div id="scr-in"><div class="mb"><b></b><i style="width:44px"></i><i style="width:30px"></i><i style="width:36px"></i><i style="width:32px"></i></div>
    ${win('w-edit', '', [44, 58, 560, 470], `<div class="code">${bars(7, 15, 0.92)}</div>`)}${win('w-term', 'dk', [430, 176, 520, 380], `<div class="code">${bars(23, 11, 0.8)}</div>`)}
    ${win('w-web', '', [150, 84, 700, 500], `<div class="hero"></div>${[0, 1, 2].map(i => `<div class="cd" style="left:${22 + i * 226}px"><u style="top:96px;width:120px"></u><u style="top:116px;width:76px"></u></div>`).join('')}`)}
    <div id="w-full"><div class="play"></div><div class="trk"><i id="w-prog"></i></div></div></div></div></div>
  ${vx('cr-vx', 'carry')}</div>
 <div id="s-col" class="grp">${STATES.slice(1).map(s => `<div class="bigw" style="color:${s.d}" data-layout-allow-overflow>${esc(s.name)}</div>`).join('')}${vx('cl-vx', 'col')}
  ${LN.map(k => vx('ln-' + k, 'ln-' + k)).join('')}${STATES.map(s => `<div class="nm" style="color:${s.d}">${esc(s.name)}</div>`).join('')}</div>
 <div id="s-need" class="grp">${vx('nd-vx', 'needs')}<div id="nd-bub" data-layout-allow-overflow><img src="${BUBN}" alt=""></div></div>
 <div id="s-jump" class="grp"><div id="jw"><div class="bar"><b></b><b></b><b></b><span>api</span></div><div class="tx"><p><s>&gt;</s> claude</p><p><i class="d"></i>Bash(npm test)</p><p class="dim">Allowed. Running the tests.</p><div class="prog"><div class="trk"><div id="jw-fill"></div></div><span id="jw-n">0 / 42</span></div><p class="ln" id="jw-ok">${TICK}42 tests passed</p></div></div>
  <svg id="jring" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><circle id="jring-c" cx="0" cy="0" r="0" fill="none" stroke="${MOOD.working}" stroke-width="8" opacity="0"/></svg>${vx('jp-vx', 'jump')}</div>
 <div id="s-cast" class="grp">${CAST.map(([k]) => vx('ch-' + k, 'ch-' + k)).join('')}${CAST.map(([k, n]) => `<div class="nm" style="color:${COL.ink}">${esc(n)}</div>`).join('')}</div>
 <div id="s-facts" class="grp"><div id="fc">${FACES.map(n => { const s = faceSrc(n); return s ? `<img src="${s}" alt="">` : ''; }).join('')}</div>
  <div id="nine">${BEHAVIOURS.map(k => vx('bh-' + k, 'bh-' + k)).join('')}</div>
  <div class="bt" id="bt-hooks" style="top:690px;font-size:196px">No hooks.</div><div class="bt" id="bt-sent" style="top:640px;font-size:150px">Nothing sent\nanywhere.</div></div>
 <div id="s-end" class="grp">${vx('en-vx', 'end')}<div id="en-mark">Vertex Buddy</div><div id="en-line">${esc(TAG.replace('. ', '.\n'))}</div><div id="en-small">${esc(HONEST)}<b>${esc(REPO)}</b></div></div>
 <svg id="rips" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><circle r="0"/><circle r="0"/></svg>
 <div id="cur" data-layout-allow-occlusion data-layout-allow-overflow><svg viewBox="0 0 24 24"><path d="M5.2 2.6V19.4L9.6 15.3L12.6 21.6L15.2 20.4L12.3 14.3H18.4Z" fill="#111317" stroke="#FFFFFF" stroke-width="1.25" stroke-linejoin="round"/></svg></div>
</div>
${caps}
<div id="label" data-layout-allow-occlusion><span>${esc(LABEL)}</span></div>`;
const FILM = { T, CAPS, STATES, COL, GEO, POINTER, CLICKS, CUR, FONTS: hasSwz ? ['620 100px "Switzer"', '700 100px "Switzer"'] : [] };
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
${fs.readFileSync(path.join(HERE, 'hello-runtime.js'), 'utf8')}
  const tl = gsap.timeline({ paused: true });
  tl.to(window.__helloDriver, { t: ${T.END}, duration: ${T.END}, ease: "none" }, 0);
  window.__timelines["film"] = tl;
})();
</script>
</template>
`);
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>Hello, Vertex (Reel)</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${COL.stage}; }
      #root { background: ${COL.stage}; }
    </style>
  </head>
  <body>
    <!-- Generated by video/source/build/hello-reel.mjs. Edit the builder, then run: video/source/bin/make build hello-reel -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${T.END}" data-width="${W}" data-height="${H}">
      <div id="film" data-composition-id="film" data-composition-src="compositions/film.html" data-start="0" data-duration="${T.END}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>
${hasMix ? `      <audio id="mix" class="clip" src="assets/audio/vertex-mix-hello.wav" data-start="0" data-duration="${T.END}" data-volume="1" data-track-index="60" data-timeline-role="music"></audio>` : '      <!-- no sound yet: video/assets/audio/music/vertex-mix-hello.wav (bin/make music hello writes it) -->'}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
// ------------------------------------------------------------------ the reading rule, and the sound's cue list
const S = [['hook', HOOK.join(' '), 0, T.wake.out[1]], ...sentences()];
const short = S.filter(([id, text, a, b]) => b - a < 0.5 + 0.3 * text.split(' ').length - 1e-6); if (short.length) throw new Error('on screen too briefly to read: ' + short.map(s => s[0] + ' (' + (s[3] - s[2]).toFixed(2) + ' s)').join(', '));
// the mix was written for the cue list of the landscape film; this film must still have the same cues
const tlPath = path.join(VIDEO, 'storyboard/timeline-hello.json'), tlOld = fs.existsSync(tlPath) ? JSON.parse(fs.readFileSync(tlPath, 'utf8')) : null;
const inSync = !!tlOld && J(tlOld.cues) === J(cues());
console.log(`hello-reel: ${W} x ${H}, ${T.END} s, ${Math.round(T.END * FPS)} frames; sound ${hasMix ? 'linked (vertex-mix-hello.wav)' : 'not yet'}; cue list ${inSync ? 'matches the mix' : 'DIFFERS from storyboard/timeline-hello.json: run bin/make build hello, bin/make music hello'}; type ${hasSwz ? 'Switzer' : 'Inter (no Switzer file)'}; takes missing: ${Object.entries(TAKE).filter(([k, v]) => !v).map(([k]) => k).join(', ') || 'none'}; ${track} clips`);
