// Vertex Buddy promo (2026-12-15): the builder of the HyperFrames project video/source/promo (1920 x 1080, 30 fps, about 80 s).
// Made the way the FORMA launch film was made: "every word becomes the thing it names". One short sentence a scene, typed; its key
// word turns colour, the rest clears, and the word turns into the picture. Vertex is recorded from the app (bin/make footage promo);
// the session rows and the bubble are the app's own bubble, cut out of its export; the app-icon tile, the cards, the desktop windows,
// the reminder bar and the ring are the film's illustration.
// Writes: source/promo/ (index.html, compositions/film.html, assets/), storyboard/timeline-promo.json.
// In the page: build/promo-runtime.js (draw(t)).
//   node build/promo.mjs          (bin/make build promo)
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url'; import crypto from 'node:crypto';
import { VIDEO, r3, esc, strokes } from './kit.mjs';
import { W, H, FPS, LABEL, REPO, TAG, HONEST, NAMES, CAST, COL, GRAD, PINK, STATES, HOOK, T, VOICE, SENT, BEAT, cues, sentences } from './promo-kit.mjs';

const P = 'promo', HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(VIDEO, 'source', P), J = JSON.stringify;
const FOOT = path.join(VIDEO, 'assets/footage-promo');
// ------------------------------------------------------------------ a grain tile (seeded; PNG written here)
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function png(w, h, ch, data) {
  const raw = Buffer.alloc((w * ch + 1) * h); for (let y = 0; y < h; y++) Buffer.from(data.buffer, y * w * ch, w * ch).copy(raw, y * (w * ch + 1) + 1);
  const chunk = (t, b) => { const td = Buffer.concat([Buffer.from(t), b]), o = Buffer.alloc(8 + td.length); o.writeUInt32BE(b.length, 0); td.copy(o, 4); o.writeUInt32BE(crc(td), 4 + td.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = ch === 2 ? 4 : ch === 4 ? 6 : 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function grainTile(N, seed) { const R = rng(seed), g = new Float32Array(N * N).map(() => { let s = 0; for (let k = 0; k < 4; k++) s += R(); return (s - 2) * 1.73; }), out = new Uint8Array(N * N * 2);
  for (let i = 0; i < N * N; i++) { const v = g[i]; out[i * 2] = v > 0 ? 255 : 0; out[i * 2 + 1] = Math.round(Math.min(1, Math.abs(v) / 2.6) * 255); } return png(N, N, 2, out); }
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ the project folder and its assets
for (const d of ['compositions', 'assets/tex', 'assets/stills', 'assets/footage', 'assets/fonts', 'assets/audio']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const asset = (from, to) => { const dst = path.join(OUT, 'assets', to); fs.mkdirSync(path.dirname(dst), { recursive: true }); if (fs.existsSync(dst)) fs.rmSync(dst); try { fs.linkSync(from, dst); } catch { fs.copyFileSync(from, dst); } return 'assets/' + to; };
// type: Switzer (Indian Type Foundry, free licence; kept out of git, see video/assets/fonts/README.md). Without the file the film falls back to Inter.
const SWZ = path.join(VIDEO, 'assets/fonts/switzer/switzer-var.woff2'), hasSwz = fs.existsSync(SWZ);
if (hasSwz) { asset(SWZ, 'fonts/switzer-var.woff2'); asset(path.join(VIDEO, 'assets/fonts/switzer/SWITZER-LICENSE.txt'), 'fonts/SWITZER-LICENSE.txt'); }
for (const f of ['jetbrains-mono-var-latin.woff2', 'OFL.txt']) asset(path.join(VIDEO, 'assets/fonts', f), 'fonts/' + f);
fs.writeFileSync(path.join(OUT, 'assets/tex/grain.png'), grainTile(256, 1215));
// the takes: where each stands in the film (a, b: film seconds)
const BH = ['idle', 'working', 'thinking', 'walking', 'following', 'watching', 'sleeping', 'happy', 'curious'], WD = 0.6;
const TAKES = {
  ...Object.fromEntries(CAST.map(([k]) => ['pk-' + k, { a: T.chr.cards[0], b: T.chr.out[1] }])),
  ...Object.fromEntries(BH.map((k, i) => ['bh-' + k, { a: T.meet.burst, b: i === 0 ? T.meet.out[1] : T.meet.fly[1] + 0.2 }])),
  'wd-work': { a: T.col.w1[0], b: T.col.w2[0] + WD + 0.05 }, 'wd-turn': { a: T.col.w2[0], b: T.col.w3[0] + WD + 0.05 }, 'wd-needs': { a: T.col.w3[0], b: T.col.out[1] },
  needs: { a: T.need.panel[0], b: T.need.out[1] }, click: { a: T.clk.press - 1.37, b: T.clk.out[1] + 0.05 },   // the take's poke (1.37 s in) is the film's press
  back: { a: T.back.open[0], b: T.back.end + 0.6 }, end: { a: T.end.gather[0], b: T.END },
};
const TAKE = {}; for (const [k, v] of Object.entries(TAKES)) { const webm = path.join(FOOT, k + '.webm'), js = path.join(FOOT, k, 'take.json');
  if (fs.existsSync(webm) && fs.existsSync(js)) { asset(webm, `footage/${k}.webm`); const m = JSON.parse(fs.readFileSync(js, 'utf8')); TAKE[k] = { ...v, frames: m.frames, w: m.size.w, h: m.size.h, ground: m.ground, headTop: m.headTop }; } else TAKE[k] = null; }
const still = (take, frame, name) => { const src = path.join(FOOT, take, String(frame).padStart(4, '0') + '.png'); return fs.existsSync(src) ? asset(src, 'stills/' + name + '.png') : null; };
const FACES = ['neutral', 'happy', 'excited', 'curious', 'confused', 'focused', 'playful', 'pondering', 'sleepy', 'sneaky', 'surprised', 'worried'];
const faceSrc = n => { const src = path.join(FOOT, 'faces', n + '.png'); return fs.existsSync(src) ? asset(src, 'stills/face-' + n + '.png') : null; };
const BUB5 = asset(path.join(FOOT, 'bubble-five.png'), 'stills/bubble-five.png'), BUBN = asset(path.join(FOOT, 'bubble-needs.png'), 'stills/bubble-needs.png');
const MIX = path.join(VIDEO, 'assets/audio/music/vertex-mix-promo.wav'), hasMix = fs.existsSync(MIX); if (hasMix) asset(MIX, 'audio/vertex-mix-promo.wav');
const putOnce = (f, s) => { if (!fs.existsSync(path.join(OUT, f))) fs.writeFileSync(path.join(OUT, f), s); };
putOnce('hyperframes.json', J({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n');
putOnce('meta.json', J({ id: P, name: 'vertex-buddy-promo', createdAt: '2026-12-15T00:00:00.000Z' }, null, 2) + '\n');
putOnce('package.json', J({ name: P, private: true, type: 'module' }, null, 2) + '\n');

// ------------------------------------------------------------------ the film's own icons (illustration): a white glyph on a gradient tile
const S = 'fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const GLYPH = {
  terminal: `<path d="M5 7.4 10 12l-5 4.6" ${S}/><path d="M12.6 17.2h6.6" ${S} opacity=".6"/>`,
  editor: `<path d="M8.4 6.8 3.4 12l5 5.2M15.6 6.8l5 5.2-5 5.2" ${S}/><path d="M13.5 4.8 10.5 19.2" ${S} opacity=".5" stroke-width="1.8"/>`,
  build: `<path d="M12 2.8 20 7.2v9.6l-8 4.4-8-4.4V7.2Z" ${S}/><path d="M4.2 7.4 12 11.8l7.8-4.4M12 11.8v9.2" ${S} opacity=".55" stroke-width="1.8"/>`,
  tests: `<circle cx="12" cy="12" r="9" fill="#fff"/><path d="m7.9 12.3 2.8 2.8 5.4-5.8" fill="none" stroke="var(--ic)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,
  tab: `<rect x="2.6" y="4.4" width="18.8" height="15.2" rx="3.2" ${S}/><path d="M2.8 9.4h18.4" ${S} stroke-width="1.8" opacity=".6"/><circle cx="5.9" cy="6.9" r=".95" fill="#fff"/><circle cx="8.9" cy="6.9" r=".95" fill="#fff" opacity=".6"/>`,
  logs: `<path d="M4.6 6.2h14.8M4.6 10.4h9.6" ${S}/><path d="M4.6 14.6h14.8M4.6 18.8h7" ${S} opacity=".55"/>`,
  again: `<path d="M19.4 12.2a7.4 7.4 0 1 1-2.3-5.5" ${S}/><path d="M17.9 2.8v4.4h-4.4" ${S}/>`,
  tick: `<path d="m7.4 12.4 3 3 6.2-6.6" ${S} stroke-width="2.6"/>`,
};
function tile(id, g, size, uid) { const r = Math.round(size * 0.26), gid = 'tg-' + uid;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="--ic:${g[1]};overflow:visible" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient><linearGradient id="${gid}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`
    + `<rect width="${size}" height="${size}" rx="${r}" fill="url(#${gid})"/><rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${r - 1}" fill="url(#${gid}h)"/><rect x=".75" y=".75" width="${size - 1.5}" height="${size - 1.5}" rx="${r}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/>`
    + `<g transform="translate(${size * 0.21} ${size * 0.21}) scale(${size * 0.58 / 24})">${GLYPH[id]}</g></svg>`; }
function tickDisc(size, g, uid) { const gid = 'tk-' + uid;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient></defs><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="url(#${gid})"/><g transform="scale(${size / 24})">${GLYPH.tick}</g></svg>`; }

// ------------------------------------------------------------------ geometry (film px)
const GEO = {}, MOOD = Object.fromEntries(STATES.map(([k, c]) => [k, c]));
// one buddy: the app-icon tile under the words
GEO.ob = { cx: 960, cy: 728, size: 250 };
// which character: four cards in a row; the pointer picks the last (Cozy)
GEO.chr = { head: 214, cw: 380, ch: 470, pickY: 610, pickS: 1.2, pick: 3, cards: [0, 1, 2, 3].map(i => ({ x: 960 + (i - 1.5) * 408, y: 612 + [8, -6, 6, -8][i], r: [-1.6, 1.0, -0.8, 1.4][i] })) };
const TINT = { cloud: ['#F0E8FF', '#FFE4EF'], pixel: ['#DBF5FB', '#E1EBFF'], robo: ['#E4ECF6', '#D9E4F8'], cozy: ['#DAF8E5', '#D5F2F7'] };
// it reads your sessions: the film's card; its rows are the app's own bubble rows, cut out of the export (bubble-five.png, 1264 x 1312)
const kR = 0.68, RB = { x: 120, y: 288, w: 1024, h: 160, pitch: 172, img: 1264 }, RW = r3(RB.w * kR), RH = r3(RB.h * kR), RP = 121, CARD = { w: 900, h: 850 }, cardX = 960 - CARD.w / 2, cardY = 115;
const RPOS = [0, 1, 2, 3, 4].map(i => [132, 176 + i * RP]);
const rows = RPOS.map(([x, y], i) => `<div class="row" style="left:${x}px;top:${y}px;width:${RW}px;height:${RH}px"><img src="${BUB5}" alt="" style="left:${r3(-RB.x * kR)}px;top:${r3(-(RB.y + RB.pitch * i) * kR)}px;width:${r3(RB.img * kR)}px"></div><div class="tick" style="left:${x - 58}px;top:${r3(y + RH / 2 - 19)}px">${tickDisc(38, GRAD, 'r' + i)}</div>`).join('');
GEO.ses = { x: cardX, y: cardY, r: -1.2, title: { left: cardX + 74, y: cardY + 98, s: 1 }, pushTo: { x: cardX + 320, y: cardY + 770 } };
// meet Vertex: nine takes (the nine behaviours) burst out of the word, line up, then fly to the corner of a drawn desktop
const TW = 300, TH = r3(TW * 435 / 480);
GEO.meet = { tw: TW, th: TH, ps: 0.86, push: 1.06, anchor: { x: 960, y: 540 }, to: { x: 960, y: 585 }, corner: { x: 1590, y: 800, w: 420 },
  row: BH.map((k, i) => ({ x: 960 + (i - 4) * 200, y: 490 })),
  scatter: BH.map((k, i) => { const ang = (i / 9) * Math.PI * 2 + 0.4 + (hash(i + 3) - 0.5) * 0.5, rr = 330 + hash(i + 11) * 120; return { x0: 960 + (i - 4) * 52, y0: 520 + (hash(i + 5) - 0.5) * 70, x: r3(960 + Math.cos(ang) * rr * 1.45), y: r3(540 + Math.sin(ang) * rr * 0.86), s: r3(0.86 + hash(i + 17) * 0.5), r: r3((hash(i + 23) - 0.5) * 22) }; }) };
// its colour: one big frame at 0.9 of the picture holds three worlds; the line that becomes the frame's edge
GEO.col = { ps: 0.9, wipe: WD };
const PR = { x0: 960 - 864, x1: 960 + 864, y0: 540 - 486, y1: 540 + 486, r: 32 };
const drSw = `M1168 584 C 1360 650, 1700 720, ${PR.x1} 900`, drPath = `M ${PR.x1} 900 L ${PR.x1} ${PR.y0 + PR.r} Q ${PR.x1} ${PR.y0} ${PR.x1 - PR.r} ${PR.y0} L ${PR.x0 + PR.r} ${PR.y0} Q ${PR.x0} ${PR.y0} ${PR.x0} ${PR.y0 + PR.r} L ${PR.x0} ${PR.y1 - PR.r} Q ${PR.x0} ${PR.y1} ${PR.x0 + PR.r} ${PR.y1} L ${PR.x1 - PR.r} ${PR.y1} Q ${PR.x1} ${PR.y1} ${PR.x1} ${PR.y1 - PR.r} L ${PR.x1} 900`;
const WORLDS = [
  { k: 'work', take: 'wd-work', word: 'Working', cap: 'Green: Claude is working', dot: MOOD.working, bg: `radial-gradient(1200px 900px at 18% 12%, #9DF7BE 0%, rgba(157,247,190,0) 60%), radial-gradient(1100px 900px at 88% 92%, #16C4B4 0%, rgba(22,196,180,0) 60%), linear-gradient(120deg, #48D97F, #22C79A)` },
  { k: 'turn', take: 'wd-turn', word: 'Finished', cap: 'Yellow: finished, your turn', dot: MOOD.done, bg: `radial-gradient(1200px 900px at 18% 12%, #FFE98F 0%, rgba(255,233,143,0) 60%), radial-gradient(1100px 900px at 88% 92%, #FF9A3D 0%, rgba(255,154,61,0) 60%), linear-gradient(120deg, #FFD046, #FFB23A)` },
  { k: 'needs', take: 'wd-needs', word: 'Needs you', cap: 'Pink: it needs your answer', dot: MOOD.needsYou, bg: `radial-gradient(1200px 900px at 18% 12%, #FFA9C2 0%, rgba(255,169,194,0) 60%), radial-gradient(1100px 900px at 88% 92%, #B46BFF 0%, rgba(180,107,255,0) 60%), linear-gradient(120deg, #FF6C92, #F0559F)` },
];
// when one needs you: the word in the margin, Vertex, the app's bubble over its head (bubble-needs.png, 1264 x 968; tail tip at 631.5, 855)
const kB = 0.78, NV = { w: 521, h: 473 };
GEO.need = { word: { left: 110, y: 150, s: 0.86 }, vx: { x: 870, y: 577 }, bub: { x: r3(870 + NV.w / 2 - 631.5 * kB), y: r3(577 + NV.h * 0.287 - 855 * kB - 2) }, card: { x: 110, y: 770 } };
// one click: Vertex in the middle; the pointer presses its face
const CV = { w: 792, h: 717 };
GEO.clk = { head: 212, vx: { x: 960 - CV.w / 2, y: 262 }, btn: { x: 968, y: r3(262 + CV.h * 0.5) } };
GEO.ringR = 470; GEO.irisMax = 1150;
// you're back in: the drawn desktop, full frame; Vertex bottom right
const BV = { w: 600, h: 543 };
GEO.back = { vx: { x: 1196, y: 474 } };
GEO.list = { r: [-2, 1.6, -1.4, 1.8, -1.6] };
// the end: Vertex over the wordmark, the five status colours in a row under it
const EV = { w: 400, h: 362 };
GEO.end = { vx: { x: 960 - EV.w / 2, y: 58 }, ls: 0.2, dot: 26,
  from: STATES.map((s, i) => { const ang = (i / 5) * Math.PI * 2 + 1.1; return { x: r3(960 + Math.cos(ang) * 1150), y: r3(540 + Math.sin(ang) * 760), s: 2.4 }; }),
  to: STATES.map((s, i) => ({ x: 960 + (i - 2) * 62, y: 436 })) };
// the hook: fourteen places for the icons (seven places you check, twice), round the two lines of words
const SLOTS = [[300, 232, 164, -8], [1622, 262, 152, 7], [252, 822, 150, 6], [1662, 830, 162, -6], [716, 158, 128, 5], [1218, 160, 128, -5], [960, 926, 140, -4],
  [112, 520, 108, 10], [1808, 530, 108, -9], [512, 322, 98, -6], [1420, 336, 104, 8], [560, 934, 114, 7], [1372, 942, 110, -7], [112, 124, 96, -8]].map(([x, y, size, r]) => ({ x, y, size, r }));
const hookIcons = SLOTS.map((s, k) => { const R = HOOK[k % HOOK.length]; return `<div class="ic" style="width:${s.size}px;height:${s.size}px">${tile(R.id, R.g, s.size, 'h' + k)}</div>`; }).join('');
// the pointer: [t0 enter, t1 arrive, t2 leave, t3 gone], from, to (the tip), exit, press
const pick = GEO.chr.cards[GEO.chr.pick];
const POINTER = [
  { t0: T.one.cur[0], t1: T.one.cur[1], t2: T.one.out[0] + 0.05, t3: T.one.out[1] + 0.05, from: [1560, 1230], to: [GEO.ob.cx + 44, GEO.ob.cy + 34], exit: [1600, 1260], press: T.one.press },
  { t0: T.chr.cur[0], t1: T.chr.cur[1], t2: T.chr.pick[0] + 0.05, t3: T.chr.pick[0] + 0.62, from: [1700, 1250], to: [pick.x + 70, pick.y + 20], exit: [1760, 1260], press: T.chr.press },
  { t0: T.clk.cur[0], t1: T.clk.cur[1], t2: T.clk.out[0] + 0.05, t3: T.clk.out[1] + 0.05, from: [1640, 1250], to: [GEO.clk.btn.x + 16, GEO.clk.btn.y + 10], exit: [1640, 1270], press: T.clk.press },
];
const CLICKS = [...POINTER.map(m => ({ t: m.press, x: m.to[0], y: m.to[1] })), { t: T.meet.burst, x: 960, y: 520, big: 1 }];
const CUR = { size: 134, tipX: 29.0, tipY: 14.5 };

// ------------------------------------------------------------------ the composition
const fN = t => Math.round(t * FPS); let track = 0;
const clip = (id, k) => { const v = TAKE[k]; if (!v) return `<!-- no take yet: ${k} -->`; const frames = Math.min(v.frames, fN(v.b) - fN(v.a));
  return `<video id="${id}" class="clip" src="assets/footage/${k}.webm" muted playsinline data-layout-allow-occlusion data-layout-allow-overflow data-start="${r3(fN(v.a) / FPS)}" data-duration="${r3(frames / FPS)}" data-track-index="${++track}"></video>`; };
const slot = i => `<div class="tl" id="tl${i}" data-layout-allow-overflow data-layout-allow-overlap><span class="pre"></span><span class="key"></span><span class="post"></span><i class="car"></i></div>`;
const FONT = hasSwz ? '"Switzer", "Helvetica Neue", Arial, sans-serif' : '"Inter", "Helvetica Neue", Arial, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
const SHADOW = 'rgba(24, 60, 70, .16)', SHADOW2 = 'rgba(24, 60, 70, .09)';
// a drawn desktop: wallpaper, a menu bar, an editor and a terminal (illustration)
const code = (seed, n, k = 1) => strokes(seed, n).map(s => `<u style="width:${Math.round(s.w * k)}px;margin-left:${s.ind}px${s.tint > 0.72 ? ';background:rgba(72,217,127,.6)' : s.tint < 0.16 ? ';background:rgba(69,212,232,.65)' : ''}"></u>`).join('');
const win = (cls, b, title, body) => `<div class="wn ${cls}" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px"><div class="bar"><b></b><b></b><b></b><span>${esc(title)}</span></div>${body}</div>`;
const desk = (edit, term, termBody) => `<div class="mb"><b></b><i style="width:66px"></i><i style="width:44px"></i><i style="width:54px"></i><i style="width:48px"></i></div>${win('lt', edit, 'website', `<div class="code">${code(7, 15, 1.5)}</div>`)}${win('dk', term, 'api', `<div class="tx">${termBody}</div>`)}`;
const DOT = c => `<i class="d" style="background:${c}"></i>`;
const TICK = `<svg class="tk" viewBox="0 0 24 24"><path d="m5 12.6 4.4 4.4L19 7.4" fill="none" stroke="${MOOD.working}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const termMeet = `<p><s>&gt;</s> claude</p><p>${DOT(MOOD.working)}Edit(routes/users.ts)</p><p class="dim">12 lines changed</p><p>${DOT(MOOD.working)}Bash(npm test)</p><p class="dim">running</p>`;
const termBack = `<p><s>&gt;</s> claude</p><p>${DOT(MOOD.working)}Bash(npm test)</p><p class="dim ln" id="bk-l0">Allowed. Running the tests.</p><div class="ln prog" id="bk-l1"><div class="trk"><div id="bk-fill"></div></div><span id="bk-n">0 / 42</span></div><p class="ln" id="bk-l2">${TICK}42 tests passed</p><p class="ln" id="bk-l3">${DOT(MOOD.done)}Done. Your turn.</p>`;
const gradCss = `linear-gradient(100deg, ${GRAD[0]} 0%, ${GRAD[1]} 46%, ${COL.ink} 54%, ${COL.ink} 100%)`;
const CSS = `
${hasSwz ? '@font-face { font-family: "Switzer"; src: url("assets/fonts/switzer-var.woff2") format("woff2"); font-weight: 100 900; font-display: block; }' : ''}
@font-face { font-family: "JetBrains Mono"; src: url("assets/fonts/jetbrains-mono-var-latin.woff2") format("woff2"); font-weight: 400 700; font-display: block; }
#root { position: absolute; inset: 0; overflow: hidden; background: ${COL.base}; color: ${COL.ink}; font-family: ${FONT}; font-kerning: normal; -webkit-font-smoothing: antialiased; }
#root * { box-sizing: border-box; margin: 0; padding: 0; }
.full { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
canvas.full { width: ${W}px; height: ${H}px; }
#grain { background-image: url("assets/tex/grain.png"); background-size: 256px; opacity: .05; pointer-events: none; }
#cam { transform-origin: 960px 540px; }
.grp { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
#meas { position: absolute; left: 0; top: -400px; white-space: pre; letter-spacing: -0.03em; opacity: 0; }
video { display: block; }
/* the typed sentence */
.tl { position: absolute; left: 0; top: 0; white-space: pre; font-weight: 560; letter-spacing: -0.03em; line-height: 1.24; color: ${COL.ink}; }
.tl span { display: inline-block; white-space: pre; transform-origin: 50% 58%; }
.tl .key { background-image: ${gradCss}; background-size: 220% 100%; background-position: 100% 0; -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 0.04em; margin: 0 -0.04em; }
.tl .car { display: inline-block; width: 0.06em; margin-left: 0.04em; vertical-align: -0.12em; background: ${GRAD[0]}; border-radius: 3px; }
/* the hook */
#hk-l1w { position: absolute; left: 0; top: 380px; width: ${W}px; text-align: left; font-size: 84px; font-weight: 520; letter-spacing: -0.03em; white-space: pre; }
#hk-l1 { display: inline-block; }
#hk-car { display: inline-block; width: 6px; height: 74px; margin-left: 6px; vertical-align: -10px; background: ${GRAD[0]}; border-radius: 3px; }
.hk-u { position: absolute; left: 0; top: 486px; width: ${W}px; text-align: center; font-size: 156px; letter-spacing: -0.04em; white-space: pre; line-height: 1.2; }
.hk-u .art { font-weight: 520; color: ${COL.ink}; }
.hk-u .wd { font-weight: 660; -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 0.05em; }
#hk-icons .ic { position: absolute; left: 0; top: 0; transform-origin: 50% 50%; }
#hk-icons .ic svg { display: block; filter: drop-shadow(0 18px 26px rgba(40, 60, 110, .20)); }
/* one buddy */
#ob-text { position: absolute; left: 0; top: 296px; width: ${W}px; text-align: center; font-size: 210px; font-weight: 640; letter-spacing: -0.045em; white-space: pre; line-height: 1.15; transform-origin: 50% 60%; }
#ob-text .g { background-image: linear-gradient(100deg, ${GRAD[0]}, ${GRAD[1]}); -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 0.04em; filter: drop-shadow(0 16px 40px rgba(14,160,150,.28)); }
#ob-btn { position: absolute; left: 0; top: 0; width: ${GEO.ob.size}px; height: ${GEO.ob.size}px; transform-origin: 50% 50%; border-radius: 26%; overflow: hidden; background: radial-gradient(120% 90% at 50% 105%, #1E6E48 0%, rgba(30,110,72,0) 60%), linear-gradient(160deg, #2A2E38 0%, #14161C 100%); box-shadow: 0 34px 70px rgba(16, 60, 50, .30), 0 8px 20px rgba(16, 60, 50, .16), inset 0 0 0 2px rgba(255,255,255,.10); }
#ob-btn img { position: absolute; left: -73px; top: -55px; width: 396px; display: block; }
#ob-btn .hl { position: absolute; inset: 0; border-radius: 26%; background: linear-gradient(180deg, rgba(255,255,255,.20), rgba(255,255,255,0) 46%); }
/* which character */
.cd { position: absolute; left: 0; top: 0; width: ${GEO.chr.cw}px; height: ${GEO.chr.ch}px; transform-origin: 50% 50%; border-radius: 36px; background: #FFFFFF; box-shadow: 0 34px 80px ${SHADOW}, 0 6px 18px ${SHADOW2}; }
.cd .pv { position: absolute; left: 14px; top: 14px; width: 352px; height: 352px; border-radius: 26px; overflow: hidden; }
.cd .pv video { position: absolute; left: -9px; top: -8px; width: 370px; height: ${r3(370 * 544 / 600)}px; }
.cd .nm { position: absolute; left: 0; top: 384px; width: 100%; text-align: center; font-size: 46px; font-weight: 640; letter-spacing: -0.03em; color: ${COL.ink}; }
.cd .sel { position: absolute; inset: -6px; border-radius: 42px; padding: 7px; background: linear-gradient(120deg, ${GRAD[0]}, ${GRAD[1]}); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0; }
.cd .ck { position: absolute; right: -16px; top: -16px; width: 60px; height: 60px; transform-origin: 50% 50%; opacity: 0; filter: drop-shadow(0 8px 14px rgba(14,120,110,.3)); }
/* the sessions card (illustration); its rows are the app's own */
#se-card { position: absolute; left: 0; top: 0; width: ${CARD.w}px; height: ${CARD.h}px; transform-origin: 50% 0; border-radius: 40px; background: #FFFFFF; box-shadow: 0 50px 110px ${SHADOW}, 0 10px 26px ${SHADOW2}; }
#se-card::before { content: ""; position: absolute; left: 0; top: 0; right: 0; height: 12px; border-radius: 40px 40px 0 0; background: linear-gradient(90deg, ${GRAD[0]}, ${GRAD[1]}, #A9A4F0); }
#se-card .row, #se-card .tick { position: absolute; transform-origin: 0 50%; }
#se-card .row { overflow: hidden; border-radius: 19px; box-shadow: 0 10px 24px rgba(24,60,70,.08); }
#se-card .row img { position: absolute; display: block; }
#se-chip { position: absolute; left: 132px; top: ${176 + 5 * RP - 4}px; height: 50px; padding: 0 22px 0 46px; display: flex; align-items: center; border-radius: 25px; background: rgba(15,175,98,.10); font-size: 28px; font-weight: 600; letter-spacing: -0.01em; color: #0B7F4A; white-space: nowrap; transform-origin: 0 50%; }
#se-chip i { position: absolute; left: 18px; top: 18px; width: 14px; height: 14px; border-radius: 50%; background: ${GRAD[0]}; }
#se-ring { position: absolute; left: 18px; top: 18px; width: 14px; height: 14px; border-radius: 50%; border: 2.5px solid ${GRAD[0]}; transform-origin: 50% 50%; }
/* meet Vertex */
#mt-tiles .tile { position: absolute; left: 0; top: 0; width: ${TW}px; height: ${TH}px; transform-origin: 50% 50%; }
#mt-tiles .tile video { position: absolute; left: 0; top: 0; width: ${TW}px; height: ${TH}px; }
#mt-names .nm { position: absolute; left: 0; top: 0; width: 200px; text-align: center; font-size: 32px; line-height: 1.16; font-weight: 600; color: ${COL.ink2}; letter-spacing: -0.01em; }
/* panels and the drawn desktop */
.pnl { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 960px 540px; border-radius: 36px; overflow: hidden; background: ${COL.base}; box-shadow: 0 60px 140px rgba(24, 60, 70, .22), 0 12px 30px rgba(24, 60, 70, .10); }
.pnl .edge { position: absolute; inset: 0; border-radius: 36px; padding: 6px; background: linear-gradient(120deg, ${GRAD[0]}, ${GRAD[1]} 55%, #A9A4F0); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
.desk { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; background: radial-gradient(1300px 900px at 12% 10%, #CFF5DF 0%, rgba(207,245,223,0) 60%), radial-gradient(1200px 900px at 92% 88%, #D9D4FB 0%, rgba(217,212,251,0) 60%), linear-gradient(135deg, #E3F4EC 0%, #DCEBFA 60%, #E9E4FB 100%); }
.desk .mb { position: absolute; left: 0; top: 0; right: 0; height: 46px; display: flex; align-items: center; gap: 26px; padding: 0 28px; background: rgba(255,255,255,.55); }
.desk .mb b { width: 20px; height: 20px; border-radius: 6px; background: rgba(21,24,28,.5); } .desk .mb i { height: 12px; border-radius: 6px; background: rgba(21,24,28,.26); }
.wn { position: absolute; border-radius: 22px; overflow: hidden; background: #FFFFFF; box-shadow: 0 50px 110px -40px rgba(30,50,80,.42), 0 0 0 1.5px rgba(21,24,28,.07); }
.wn .bar { height: 72px; display: flex; align-items: center; gap: 12px; padding: 0 26px; border-bottom: 1.5px solid rgba(21,24,28,.07); font-family: ${MONO}; font-weight: 500; font-size: 37px; color: rgba(21,24,28,.6); }
.wn .bar b { width: 15px; height: 15px; border-radius: 50%; background: rgba(21,24,28,.14); } .wn .bar span { margin-left: 14px; }
.wn .code { position: absolute; left: 38px; top: 112px; } .wn .code u { display: block; height: 17px; border-radius: 9px; margin-bottom: 22px; background: rgba(21,24,28,.11); }
.wn.dk { background: #1B1D29; box-shadow: 0 50px 110px -40px rgba(0,0,0,.7), 0 0 0 1.5px rgba(255,255,255,.08); } .wn.dk .bar { border-bottom-color: rgba(255,255,255,.07); color: rgba(255,255,255,.55); } .wn.dk .bar b { background: rgba(255,255,255,.16); }
.wn .tx { position: absolute; left: 44px; top: 104px; right: 44px; font-family: ${MONO}; font-size: 38px; font-weight: 500; line-height: 1; color: #FFFFFF; }
.wn .tx p, .wn .tx .prog { height: 70px; display: flex; align-items: center; white-space: nowrap; } .wn .tx s { text-decoration: none; color: ${MOOD.working}; margin-right: 18px; }
.wn .tx .dim { color: rgba(255,255,255,.55); padding-left: 38px; } .wn .tx .d { width: 18px; height: 18px; border-radius: 50%; margin-right: 20px; flex: none; } .wn .tx .tk { width: 34px; height: 34px; margin: 0 14px 0 34px; flex: none; }
.wn .tx .prog { padding-left: 38px; gap: 24px; color: rgba(255,255,255,.7); } .wn .tx .trk { width: 520px; height: 16px; border-radius: 8px; background: rgba(255,255,255,.12); overflow: hidden; } #bk-fill { width: 0; height: 100%; border-radius: 8px; background: linear-gradient(90deg, ${MOOD.working}, #45D4E8); }
.vx { position: absolute; left: 0; top: 0; transform-origin: 50% 80%; } .vx video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
/* its colour: the frame, its worlds */
#dr-svg { position: absolute; left: 0; top: 0; overflow: visible; }
#dr-frame .lay { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 960px 540px; }
#dr-frame .lay .wd { position: absolute; left: 150px; top: 380px; font-size: 200px; font-weight: 680; letter-spacing: -0.045em; line-height: 1.1; color: ${COL.ink}; white-space: pre; }
#dr-frame .lay .wv { position: absolute; left: 900px; top: 120px; width: 960px; height: ${r3(960 * 1088 / 1200)}px; } #dr-frame .lay .wv video { width: 100%; height: 100%; }
#dr-wsvg { position: absolute; left: 0; top: 0; overflow: visible; }
.cap { position: absolute; left: 54px; bottom: 54px; height: 92px; padding: 0 38px 0 30px; display: flex; align-items: center; gap: 20px; border-radius: 46px; background: rgba(255,255,255,.94); box-shadow: 0 20px 50px rgba(24,60,70,.18); font-size: 38px; font-weight: 600; letter-spacing: -0.015em; color: ${COL.ink}; white-space: nowrap; opacity: 0; }
.cap i { width: 30px; height: 30px; border-radius: 50%; box-shadow: 0 0 0 5px rgba(21,24,28,.06); }
/* when one needs you */
#nd-vx { width: ${NV.w}px; height: ${NV.h}px; } #nd-bub { position: absolute; left: 0; top: 0; width: ${r3(1264 * kB)}px; transform-origin: ${r3(631.5 * kB)}px ${r3(855 * kB)}px; } #nd-bub img { width: 100%; display: block; }
#cs-card { position: absolute; left: 0; top: 0; width: 470px; height: 214px; border-radius: 32px; background: #FFFFFF; box-shadow: 0 40px 90px ${SHADOW}, 0 8px 22px ${SHADOW2}; transform-origin: 0 50%; }
#cs-track { position: absolute; left: 44px; right: 44px; top: 60px; height: 30px; border-radius: 15px; background: rgba(21,24,28,.07); overflow: hidden; }
#cs-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 15px; background: linear-gradient(90deg, ${PINK[0]}, ${PINK[1]}); }
#cs-lab { position: absolute; left: 44px; top: 122px; font-size: 29px; font-weight: 600; letter-spacing: -0.015em; color: ${COL.ink}; white-space: nowrap; }
#cs-ring { position: absolute; left: -8px; top: -8px; right: -8px; bottom: -8px; border-radius: 40px; border: 5px solid ${PINK[0]}; opacity: 0; transform-origin: 50% 50%; }
/* one click, the ring, back in */
#ck-vx { width: ${CV.w}px; height: ${CV.h}px; }
#ring { position: absolute; left: 0; top: 0; overflow: visible; }
#wk-iris { transform-origin: 960px 540px; } #wk-cam { transform-origin: 1380px 700px; }
#bk-vx { width: ${BV.w}px; height: ${BV.h}px; }
#wk-vig { background: radial-gradient(130% 120% at 50% 50%, rgba(10,30,30,0) 62%, rgba(10,30,30,.16) 100%); }
.ln { opacity: 0; }
/* the list on the colour field */
#fieldwipe { position: absolute; left: -80px; top: -80px; width: ${W + 160}px; height: ${H + 160}px; transform-origin: 1040px 620px; background: radial-gradient(1400px 900px at 18% 12%, #25D08A 0%, rgba(37,208,138,0) 60%), radial-gradient(1300px 900px at 88% 86%, #3A6BFF 0%, rgba(58,107,255,0) 58%), radial-gradient(900px 700px at 90% 8%, #22C3E6 0%, rgba(34,195,230,0) 60%), linear-gradient(120deg, #0BA36C, #0C7FD2); }
#ls-ph .ph { position: absolute; left: 170px; top: 392px; font-size: 136px; font-weight: 660; letter-spacing: -0.045em; color: #FFFFFF; white-space: pre; line-height: 1.06; text-shadow: 0 18px 50px rgba(6, 50, 60, .28); }
#ls-pic .pic { position: absolute; left: 1150px; top: 330px; width: 620px; height: 410px; border-radius: 30px; overflow: hidden; border: 6px solid rgba(255,255,255,.92); box-shadow: 0 40px 90px rgba(6, 50, 60, .35); transform-origin: 50% 50%; background: linear-gradient(160deg, #FFFFFF, #EEF7F2); }
#ls-pic .pic img { position: absolute; display: block; } #ls-pic .pic .fc { position: absolute; overflow: hidden; border-radius: 16px; background: #F1F4F2; } #ls-pic .pic svg { position: absolute; left: 164px; top: 59px; width: 280px; height: 280px; }
/* the end */
#en-vx { width: ${EV.w}px; height: ${EV.h}px; }
#en-dots i { position: absolute; left: 0; top: 0; width: ${GEO.end.dot}px; height: ${GEO.end.dot}px; border-radius: 50%; }
#en-mark { position: absolute; left: 0; top: 462px; width: ${W}px; transform-origin: 960px 70px; text-align: center; font-size: 118px; font-weight: 700; letter-spacing: 0.2em; text-indent: 0.2em; color: ${COL.ink}; white-space: pre; line-height: 1.1; }
#en-mark .lt { display: inline-block; }
#en-rule { position: absolute; left: 520px; top: 616px; width: 880px; height: 6px; border-radius: 3px; transform-origin: 50% 50%; background: linear-gradient(90deg, ${GRAD[0]}, ${GRAD[1]} 60%, #A9A4F0); box-shadow: 0 0 22px rgba(14,160,150,.35); opacity: 0; }
#en-line { position: absolute; left: 0; top: 652px; width: ${W}px; text-align: center; font-size: 62px; font-weight: 560; letter-spacing: -0.03em; color: ${COL.ink}; white-space: pre; }
#en-line .g { background-image: linear-gradient(100deg, ${GRAD[0]}, ${GRAD[1]}); -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 .03em; }
#en-small { position: absolute; left: 0; top: 940px; width: ${W}px; text-align: center; font-size: 28px; font-weight: 500; color: ${COL.ink2}; white-space: pre; }
#en-small .sep { display: inline-block; width: 64px; } #en-small b { font-family: ${MONO}; font-weight: 600; font-size: 28px; color: ${COL.ink}; }
/* the pointer */
#cur { position: absolute; left: 0; top: 0; width: ${CUR.size}px; height: ${CUR.size}px; transform-origin: ${CUR.tipX}px ${CUR.tipY}px; }
#cur svg { width: ${CUR.size}px; height: ${CUR.size}px; overflow: visible; filter: drop-shadow(0 9px 12px rgba(20, 22, 40, .32)); }
#rips { position: absolute; left: 0; top: 0; overflow: visible; }
#rips circle { fill: none; stroke: url(#ripg); opacity: 0; }
/* honesty */
.tag { position: absolute; right: 30px; height: 48px; padding: 0 18px; display: flex; align-items: center; font-size: 28px; font-weight: 520; letter-spacing: 0.002em; white-space: nowrap; color: ${COL.ink2}; background: rgba(255,255,255,.62); border: 1px solid rgba(21,24,28,.12); border-radius: 24px; }
.tag.fl { color: #FFFFFF; background: rgba(255,255,255,.14); border-color: rgba(255,255,255,.36); }
#label { top: 22px; }
`;
const vx = (id, k) => `<div class="vx" id="${id}" data-layout-allow-occlusion data-layout-allow-overflow>${clip(id + '-v', k)}</div>`;
// pictures for the fast list: stills of this film's own takes; two glyphs
const stillsCast = CAST.map(([k], i) => { const s = still('pk-' + k, 70, 'cast-' + k); return s ? `<img src="${s}" alt="" style="left:${r3(-38 + i * 149)}px;top:69px;width:236px">` : ''; }).join('');
const stillsNine = BH.map((k, i) => { const s = still('bh-' + k, 70, 'nine-' + k); return s ? `<img src="${s}" alt="" style="left:${r3(19 + (i % 3) * 190)}px;top:${r3(-18 + Math.floor(i / 3) * 124)}px;width:170px">` : ''; }).join('');
const stillsFaces = FACES.map((n, i) => { const s = faceSrc(n); return s ? `<div class="fc" style="left:${r3(13 + (i % 4) * 147)}px;top:${r3(13 + Math.floor(i / 4) * 126)}px;width:139px;height:118px"><img src="${s}" alt="" style="left:-52px;top:-47px;width:243px"></div>` : ''; }).join('');
const GS = id => `fill="none" stroke="url(#lsg-${id})" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"`, GD = id => `<defs><linearGradient id="lsg-${id}" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="${GRAD[0]}"/><stop offset="1" stop-color="${GRAD[1]}"/></linearGradient></defs>`;   // one gradient each: a gradient inside a hidden picture does not paint another picture's strokes
const SLASH = `<path d="M3.6 3.6 20.4 20.4" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/><path d="M3.6 3.6 20.4 20.4" fill="none" stroke="${COL.ink}" stroke-width="2.1" stroke-linecap="round"/>`;
const PICS = { cast: stillsCast, nine: stillsNine, faces: stillsFaces,
  hooks: `<svg viewBox="0 0 24 24">${GD('h')}<circle cx="14.4" cy="4.2" r="1.7" ${GS('h')}/><path d="M14.4 5.9v8.3a4.9 4.9 0 0 1-9.8 0v-2.4l2.6 2.3" ${GS('h')}/>${SLASH}</svg>`,
  sent: `<svg viewBox="0 0 24 24">${GD('s')}<path d="M7.2 18.6a4.6 4.6 0 0 1-.7-9.15 5.9 5.9 0 0 1 11.4-.75A4.95 4.95 0 0 1 17 18.6Z" ${GS('s')}/><path d="M12 15.8v-4.6M9.9 13.2 12 11.1l2.1 2.1" ${GS('s')}/>${SLASH}</svg>` };
const twoLine = w => { const ws = w.split(' '); return ws.length < 2 ? esc(w) : esc(ws.slice(0, -1).join(' ')) + '<br>' + esc(ws[ws.length - 1]); };
const listItems = T.list.items.map(([t, w]) => `<div class="ph" data-layout-allow-overflow>${twoLine(w)}</div>`).join('');
const listPics = T.list.items.map(([t, w, pic]) => `<div class="pic">${PICS[pic] || ''}</div>`).join('');
const faceIcon = faceSrc('happy');
const BODY = `
<canvas id="glow" class="full" width="384" height="216" data-layout-allow-occlusion data-layout-allow-overflow></canvas>
<div id="meas" aria-hidden="true">M</div>
<div id="s-back" class="grp"><div id="wk-iris" class="full"><div id="wk-cam" class="full"><div class="desk">${desk([900, 96, 900, 600], [150, 170, 1150, 660], termBack)}</div>${vx('bk-vx', 'back')}</div><div id="wk-vig" class="full"></div>
 <div class="cap" id="bk-c0"><i style="background:${MOOD.working}"></i><span>api: working</span></div><div class="cap" id="bk-c1"><i style="background:${MOOD.done}"></i><span>api: finished, your turn</span></div></div></div>
<div id="fieldwipe"></div>
<svg id="fring" class="full" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="opacity:0;overflow:visible"><defs><linearGradient id="frg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#D6FFE9"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient><linearGradient id="drg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GRAD[0]}"/><stop offset=".6" stop-color="${GRAD[1]}"/><stop offset="1" stop-color="#A9A4F0"/></linearGradient></defs><filter id="frgl" x="-200%" y="-10%" width="500%" height="120%"><feGaussianBlur stdDeviation="16"/></filter><line x1="0" y1="-80" x2="0" y2="1160" stroke="url(#drg2)" stroke-width="46" stroke-linecap="round" filter="url(#frgl)" opacity=".6"/><line x1="0" y1="-80" x2="0" y2="1160" stroke="url(#frg)" stroke-width="9" stroke-linecap="round"/></svg>
<div id="cam" class="full">
 <div id="s-hook" class="grp"><div id="hk-icons">${hookIcons}</div><div id="hk-l1w"><span id="hk-l1"></span><i id="hk-car"></i></div>
  <div class="hk-u" id="hk-u0"><span class="art"></span><span class="wd"></span></div><div class="hk-u" id="hk-u1"><span class="art"></span><span class="wd"></span></div></div>
 <div id="s-one" class="grp"><div id="ob-text">One <span class="g">buddy.</span></div><div id="ob-btn">${faceIcon ? `<img src="${faceIcon}" alt="">` : ''}<div class="hl"></div></div></div>
 <div id="s-chr" class="grp"><div id="chr-cards">${CAST.map(([k, n], i) => `<div class="cd" data-layout-allow-overflow><div class="pv" style="background:linear-gradient(150deg, ${TINT[k][0]}, ${TINT[k][1]})">${clip('pk-' + k + '-v', 'pk-' + k)}</div><div class="nm">${esc(n)}</div><div class="sel"></div><div class="ck">${tickDisc(60, GRAD, 'c' + i)}</div></div>`).join('')}</div></div>
 <div id="s-ses" class="grp"><div id="se-card">${rows}<div id="se-chip"><i></i><b id="se-ring"></b>checked once a second</div></div></div>
 <div id="s-meet" class="grp"><div class="pnl" id="pnl-desk" data-layout-allow-occlusion data-layout-allow-overflow><div class="desk">${desk([120, 110, 1000, 640], [700, 360, 900, 560], termMeet)}</div></div>
  <div id="mt-names">${NAMES.map(n => `<div class="nm">${esc(n)}</div>`).join('')}</div><div id="mt-tiles">${BH.map(k => `<div class="tile" data-layout-allow-overflow>${clip('bh-' + k + '-v', 'bh-' + k)}</div>`).join('')}</div></div>
 <div id="s-col" class="grp"><div id="dr-frame" class="pnl" data-layout-allow-occlusion data-layout-allow-overflow>${WORLDS.map(w => `<div class="lay" id="pnl-${w.k}" style="background:${w.bg}"><div class="wd">${esc(w.word)}</div><div class="wv">${clip('v-' + w.k, w.take)}</div></div>`).join('')}
  <svg id="dr-wsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><line id="dr-wlg" x1="0" y1="0" x2="0" y2="${H}" stroke="#FFFFFF" stroke-width="40" stroke-linecap="round" filter="url(#dwg)" opacity="0"/><line id="dr-wl" x1="0" y1="0" x2="0" y2="${H}" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0"/></svg>
  ${WORLDS.map(w => `<div class="cap"><i style="background:${w.dot}"></i><span>${esc(w.cap)}</span></div>`).join('')}<div class="edge"></div></div>
  <svg id="dr-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="drg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${GRAD[0]}"/><stop offset=".6" stop-color="${GRAD[1]}"/><stop offset="1" stop-color="#A9A4F0"/></linearGradient><filter id="dwg" x="-200%" y="-10%" width="500%" height="120%"><feGaussianBlur stdDeviation="14"/></filter></defs><path id="dr-sw" d="${drSw}" fill="none" stroke="url(#drg)" stroke-width="7" stroke-linecap="round"/><path id="dr-path" d="${drPath}" fill="none" stroke="url(#drg)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
 <div id="s-need" class="grp">${vx('nd-vx', 'needs')}<div id="nd-bub" data-layout-allow-overflow><img src="${BUBN}" alt=""></div><div id="cs-card"><div id="cs-ring"></div><div id="cs-track"><div id="cs-fill"></div></div><div id="cs-lab">Reminds you every 5 minutes</div></div></div>
 <div id="s-clk" class="grp">${vx('ck-vx', 'click')}</div>
 <svg id="ring" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="rgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GRAD[0]}"/><stop offset=".55" stop-color="${GRAD[1]}"/><stop offset="1" stop-color="#A9A4F0"/></linearGradient></defs><circle id="ring-c" cx="960" cy="540" r="0" fill="none" stroke="url(#rgg)" stroke-width="10"/></svg>
 <div id="s-list" class="grp"><div id="ls-pic">${listPics}</div><div id="ls-ph">${listItems}</div></div>
 <div id="s-end" class="grp">${vx('en-vx', 'end')}<div id="en-dots">${STATES.map(([k, c]) => `<i style="background:${c};box-shadow:0 0 18px ${c}"></i>`).join('')}</div>
  <div id="en-mark">${'VERTEX BUDDY'.split('').map(c => `<span class="lt">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div><div id="en-rule"></div><div id="en-line">${esc(TAG[0])} <span class="g">${esc(TAG[1])}</span></div><div id="en-small">${esc(HONEST)}<span class="sep"></span><b>${esc(REPO)}</b></div></div>
 ${slot(0)}${slot(1)}
 <svg id="rips" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ripg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GRAD[0]}"/><stop offset="1" stop-color="${GRAD[1]}"/></linearGradient></defs><circle r="0"/><circle r="0"/></svg>
 <div id="cur" data-layout-allow-occlusion data-layout-allow-overflow><svg viewBox="0 0 24 24"><path d="M5.2 2.6V19.4L9.6 15.3L12.6 21.6L15.2 20.4L12.3 14.3H18.4Z" fill="#141518" stroke="#FFFFFF" stroke-width="1.25" stroke-linejoin="round"/></svg></div>
</div>
<div id="grain" class="full"></div>
<div id="label" class="tag" data-layout-allow-occlusion>${esc(LABEL)}</div>`;
const FILM = { T, SENT, HOOK, COL, GRAD, PINK, GEO, SLOTS, POINTER, CLICKS, CUR, MOOD, FONTS: hasSwz ? ['560 100px "Switzer"', '700 100px "Switzer"'] : [] };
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
${fs.readFileSync(path.join(HERE, 'promo-runtime.js'), 'utf8')}
  const tl = gsap.timeline({ paused: true });
  tl.to(window.__promoDriver, { t: ${T.END}, duration: ${T.END}, ease: "none" }, 0);
  window.__timelines["film"] = tl;
})();
</script>
</template>
`);
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>Vertex Buddy: the promo</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${COL.base}; }
      #root { background: ${COL.base}; }
    </style>
  </head>
  <body>
    <!-- Generated by video/source/build/promo.mjs. Edit the builder, then run: video/source/bin/make build promo -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${T.END}" data-width="${W}" data-height="${H}">
      <div id="film" data-composition-id="film" data-composition-src="compositions/film.html" data-start="0" data-duration="${T.END}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>
${hasMix ? `      <audio id="mix" class="clip" src="assets/audio/vertex-mix-promo.wav" data-start="0" data-duration="${T.END}" data-volume="1" data-track-index="40" data-timeline-role="music"></audio>` : '      <!-- no mix on disk yet: video/assets/audio/music/vertex-mix-promo.wav (bin/make music promo writes it) -->'}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
// ------------------------------------------------------------------ the timeline (the score's contract) and the reading rule
const vm = path.join(VIDEO, 'assets/audio/voice/promo/manifest.json'), voice = fs.existsSync(vm) ? JSON.parse(fs.readFileSync(vm, 'utf8')) : null;
if (voice) { const vs = voice.lines.map(l => [VOICE[l.id], VOICE[l.id] + l.duration, l.id]).sort((a, b) => a[0] - b[0]); for (let i = 1; i < vs.length; i++) if (vs[i][0] < vs[i - 1][1] + 0.3) throw new Error('voice lines overlap: ' + vs[i - 1][2] + ' / ' + vs[i][2]); }
const short = sentences().filter(([id, text, a, b]) => b - a < 0.5 + 0.3 * text.split(' ').length - 1e-6); if (short.length) throw new Error('on screen too briefly to read: ' + short.map(s => s[0]).join(', '));
const TL = { film: 'promo', duration: T.END, fps: FPS, beat: BEAT, key: 'D major', note: 'Written by build/promo.mjs from build/promo-kit.mjs. The score (audio/score_promo.py) follows these cues; its sidecar names this file\'s SHA-256.', cues: cues(voice) };
const tlTxt = JSON.stringify(TL, null, 1) + '\n', tlPath = path.join(VIDEO, 'storyboard/timeline-promo.json');
const old = fs.existsSync(tlPath) ? fs.readFileSync(tlPath, 'utf8') : ''; if (old !== tlTxt) fs.writeFileSync(tlPath, tlTxt);
console.log(`promo: ${T.END} s, ${Math.round(T.END * FPS)} frames; timeline ${old === tlTxt ? 'unchanged' : 'written'} (sha256 ${crypto.createHash('sha256').update(tlTxt).digest('hex').slice(0, 12)}); mix ${hasMix ? 'linked' : 'MISSING'}; type ${hasSwz ? 'Switzer' : 'Inter (no Switzer file)'}; takes missing: ${Object.entries(TAKE).filter(([k, v]) => !v).map(([k]) => k).join(', ') || 'none'}; ${track} clips`);
