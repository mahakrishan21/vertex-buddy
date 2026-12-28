// Four looks, one film. The same eleven shots, narration and sound, drawn in four visual worlds from the options board
// (docs/options): look-a Desktop story, look-b Toy studio, look-c Pixel arcade, look-d One light. Full length, 16:9.
// Sixteen shots; each shot lasts as long as its narration line needs.
// Run: video/source/bin/make build look-a   (or look-b, look-c, look-d)
// Vertex and its speech bubble are recorded from the app itself. Windows are plain drawings, not a real app.
import fs from 'node:fs'; import path from 'node:path';
import { VIDEO, r3, J, esc, MOOD, CSS, scope, linker, CUR, cp, curTo, tap, popIn, pieceIn, wfIn } from './kit.mjs';

const P = process.argv[2] || 'look-a', LOOK = P.slice(-1), OUT = path.join(VIDEO, 'source', P), FOOT = 'footage-launch2';
if (!'abcd'.includes(LOOK) || P.length !== 6) throw new Error('usage: node build/looks.mjs look-a|look-b|look-c|look-d');
const NAMES = { a: 'Desktop story', b: 'Toy studio', c: 'Pixel arcade', d: 'One light' };
const W = 1920, H = 1080, BPM = 120, B = 60 / BPM, REPO = 'github.com/mahakrishan21/vertex-buddy', ACC = '#39F06A', INK = '#121212';
const asset = linker(OUT);
const VO = JSON.parse(fs.readFileSync(path.join(VIDEO, 'assets/audio/voice/looks/manifest.json'), 'utf8')).lines, voDur = Object.fromEntries(VO.map(l => [l.id, l.duration]));
const SFX = { click: ['click-soft.mp3', 0.37], key: ['key-press.mp3', 0.43], whooshA: ['whoosh-short.mp3', 0.57], whooshB: ['whoosh.mp3', 0.57], pop: ['pop.mp3', 0.72], impact: ['impact-bass-1.mp3', 2.12], riser: ['riser.mp3', 4.0, 0.7] };
const GAIN = { impact: 0.5, riser: 0.55, whooshA: 0.8, whooshB: 0.8 }, VOICE = 1.6;
const sfx = [], vo = [];
const snd = (t, key, vol) => sfx.push({ t: r3(t), key, vol }), speak = (t, id) => vo.push({ id, at: r3(t), duration: voDur[id] });
const mix = (hex, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0')).join('');
const DEEP = { working: '#0E7A40', idle: '#0B7C8C', needsYou: '#B3123F', done: '#B57A00', asleep: '#4A45A8' }, LABEL = { working: 'WORKING', idle: 'IDLE', needsYou: 'WAITING', done: 'FINISHED', asleep: 'ASLEEP' };

// ---- the film: the same for every look
const dur = (id, pad = 0.8, min = 2) => Math.max(min, Math.ceil((voDur[id] + pad) * 2) / 2);
const SHOTS = [
  { id: 'k1', vo: 'q1', line: 'Claude Code runs a whole task on its own.', key: 'On its own.', take: 'work', mood: 'working', kind: 'work' },
  { id: 'k2', vo: 'q2', line: 'So you hand it over, and get on with your day.', key: 'Away.', take: 'desk', mood: 'idle', kind: 'away' },
  { id: 'k3', vo: 'q3', line: 'And then it stops. It needs you.', key: 'Needs you.', take: 'needs', mood: 'needsYou', kind: 'needs', bubble: 'needs' },
  { id: 'k4', vo: 'q4', line: 'Meet Vertex Buddy.', key: 'Vertex.', take: 'trust', mood: 'idle', kind: 'meet' },
  { id: 'k5', vo: 'q5', line: 'It floats above every app on your Mac.', key: 'Every app.', take: 'desk', mood: 'idle', kind: 'float' },
  { id: 's1', vo: 'q6', line: 'No sessions? It sleeps.', key: 'Asleep.', take: 'st-sleep', mood: 'asleep', kind: 'state' },
  { id: 's2', vo: 'q7', line: 'Sessions open: it looks around.', key: 'Idle.', take: 'desk', mood: 'idle', kind: 'state' },
  { id: 's3', vo: 'q8', line: "Claude's working: it types along.", key: 'Working.', take: 'work', mood: 'working', kind: 'state' },
  { id: 's4', vo: 'q9', line: 'One finishes: it smiles and waves.', key: 'Finished.', take: 'turn', mood: 'done', kind: 'state', bubble: 'done' },
  { id: 's5', vo: 'q10', line: 'One needs you: it hops and chimes.', key: 'Needs you.', take: 'needs', mood: 'needsYou', kind: 'state', bubble: 'needs' },
  { id: 'h1', vo: 'q11', line: 'Hover, and see every session.', key: 'Hover.', take: 'demo', mood: 'needsYou', kind: 'hover', bubble: 'needs' },
  { id: 'k8', vo: 'q12', line: "Click, and you're straight back in.", key: 'Click.', take: 'demo', media: 4.55, mood: 'working', kind: 'click' },
  { id: 'k9', vo: 'q13', line: 'Four characters to choose from.', key: 'Four.', mood: 'done', kind: 'cast' },
  { id: 'f1', vo: 'q14', line: 'Nine behaviours, twelve faces.', key: 'Twelve.', take: 'turn', mood: 'idle', kind: 'faces' },
  { id: 'k10', vo: 'q15', line: 'No hooks. No settings to change. Nothing leaves your Mac.', key: 'Private.', take: 'trust', mood: 'idle', kind: 'trust' },
  { id: 'k11', vo: 'q16', line: 'Claude does the work. Vertex keeps you in the loop.', key: 'In the loop.', take: 'end', media: 2.2, mood: 'working', kind: 'end' },
].map(s => ({ ...s, d: s.kind === 'end' ? Math.ceil((voDur[s.vo] + 4.6) * 2) / 2 : dur(s.vo) }));
const FACES = ['neutral', 'happy', 'excited', 'curious', 'confused', 'sleepy', 'surprised', 'playful', 'focused', 'worried', 'pondering', 'sneaky'];
const PX = { 'st-sleep': 'px-sleep', work: 'px-work', desk: 'px-idle', needs: 'px-needs', turn: 'px-turn', trust: 'px-idle', demo: 'px-needs', end: 'px-turn' };
const CAST = [['cloud', 'Cloud Vertex'], ['pixel', 'Pixel Vertex'], ['robo', 'Robo Vertex'], ['cozy', 'Cozy Vertex']];

// ---- shared pieces
const vclip = (id, src, D, x, y, w, h, media = 0, track = 1, z = 6) => `<div class="vw" id="${id}w" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z}" data-layout-allow-occlusion><video id="${id}" class="clip" src="assets/${FOOT}/${src}.webm" muted playsinline data-start="0" data-duration="${D}"${media ? ` data-media-start="${media}"` : ''} data-track-index="${track}" data-layout-allow-occlusion></video></div>`;
const castRow = (id, D, x0, y, w, step) => CAST.map(([k], i) => vclip(`${id}-c${i}`, 'cast-' + k, Math.min(D, 4.1), x0 + i * step, y, w, Math.round(w * 0.907), 0, 1 + i)).join('');
const faceGrid = (id, x0, y0, w, step) => FACES.map((f, i) => `<div class="fcell" id="${id}-f${i}" style="left:${x0 + (i % 6) * step}px;top:${y0 + Math.floor(i / 6) * step}px;width:${w}px;height:${w}px"><img src="assets/${FOOT}/faces/${f}.png" alt=""></div>`).join('');
const faceIn = (id, at = 0.1) => FACES.map((f, i) => popIn(`#${id}-f${i}`, at + i * 0.06, 0.5)).join('');
const castIn = (id, at = 0.1) => CAST.map((c, i) => popIn(`#${id}-c${i}w`, at + i * 0.12, 0.5)).join('');
const words = (id, text, it = 1) => { const ws = text.split(' '); return { n: ws.length, html: ws.map((w, i) => `<span class="kw" id="${id}-${i}"${i >= ws.length - it ? ' style="font-style:italic"' : ''}>${esc(w)}</span>`).join('') }; };
function typeOn(id, text, at, { cps = 30, cur = ACC, hold = 0.6 } = {}) { let js = ''; const n = text.length, dt = 1 / cps;
  const html = `<span id="${id}">` + [...text].map((c, i) => `<span class="ch" id="${id}-${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('') + '</span>';
  for (let i = 0; i < n; i++) { const a = r3(at + i * dt); js += `tl.set("#${id}-${i}", { opacity: 1, borderRightColor: "${cur}" }, ${a});\ntl.set("#${id}-${i}", { borderRightColor: "transparent" }, ${r3(a + dt + (i < n - 1 ? 0 : hold))});\n`; }
  return { html, js }; }
const drift = (sel, D, a, b, origin = '50% 50%') => `gsap.set("${sel}", { scale: ${a}, transformOrigin: "${origin}" });\ntl.to("${sel}", { scale: ${b}, duration: ${D}, ease: "none" }, 0);\n`;
const bubble = (id, which, x, y, w, at, D) => ({ html: `<div class="bub clip" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${Math.round(w * 0.766)}px" data-start="${at}" data-duration="${r3(D - at)}" data-track-index="7" data-layout-allow-occlusion><img id="${id}i" src="assets/${FOOT}/bubble-${which}.png" alt=""></div>`, js: `tl.fromTo("#${id}i", { scale: 0.45, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.6)" }, ${at});\n` });
const codeWin = (id, title, x, y, w, h, dark, n = 9) => `<div class="w${dark ? ' dk' : ''}" id="${id}" data-layout-ignore style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="tb">${title}</div>${Array.from({ length: n }, (_, i) => `<u style="width:${[38, 62, 50, 70, 44, 58, 30, 66, 48][i % 9]}%;margin-left:${[40, 40, 90, 90, 140, 90, 40, 90, 40][i % 9]}px${i % 4 === 1 ? ';background:#45D4E8' : i % 5 === 3 ? ';background:#48D97F' : ''}"></u>`).join('')}</div>`;

const EXTRA = `
.shot { position: absolute; inset: 0; }
.flash { position: absolute; inset: 0; background: #FFFFFF; z-index: 90; }
.ch { opacity: 0; border-right: .08em solid transparent; margin-right: -.08em; }
.kw { display: inline-block; } .kw + .kw { margin-left: .24em; }
.cam { position: absolute; inset: 0; }
.mb { position: absolute; left: 0; right: 0; top: 0; height: 46px; background: rgba(255,255,255,.62); z-index: 3; }
.mb i { position: absolute; top: 17px; height: 12px; border-radius: 6px; background: rgba(0,0,0,.34); }
.w { position: absolute; border-radius: 22px; background: #FFFFFF; box-shadow: 0 50px 110px -40px rgba(30,30,80,.5), 0 0 0 1.5px rgba(20,20,40,.07); overflow: hidden; z-index: 4; }
.w.dk { background: linear-gradient(160deg, #262936 0%, #171922 100%); }
.w .tb { height: 58px; padding: 16px 0 0 96px; border-bottom: 1.5px solid rgba(0,0,0,.08); font: 500 26px "JetBrains Mono", monospace; color: rgba(0,0,0,.5); position: relative; }
.w.dk .tb { border-color: rgba(255,255,255,.08); color: rgba(255,255,255,.55); }
.w .tb::before { content: ""; position: absolute; left: 24px; top: 21px; width: 15px; height: 15px; border-radius: 50%; background: #B9BBC6; box-shadow: 24px 0 #B9BBC6, 48px 0 #B9BBC6; }
.w u { display: block; height: 15px; border-radius: 8px; background: rgba(0,0,0,.12); margin-top: 24px; }
.w.dk u { background: rgba(255,255,255,.16); }
.cap { position: absolute; left: 0; right: 0; bottom: 60px; z-index: 30; display: flex; justify-content: center; }
.cap span { padding: 18px 40px; border-radius: 18px; background: rgba(18,18,22,.93); color: #FFFFFF; font-weight: 500; font-size: 44px; white-space: nowrap; }
.card { position: absolute; left: 540px; top: 300px; width: 840px; z-index: 31; padding: 46px 50px; border-radius: 34px; background: rgba(255,255,255,.94); box-shadow: 0 60px 120px -40px rgba(20,20,60,.6); text-align: center; color: ${INK}; }
.card b { display: block; font-size: 76px; font-weight: 900; letter-spacing: -0.03em; } .card em { display: block; font: 500 30px "JetBrains Mono", monospace; margin-top: 14px; white-space: nowrap; color: rgba(18,18,18,.6); } .card i { display: block; font-style: normal; font-size: 28px; margin-top: 12px; color: rgba(18,18,18,.55); }
.giant { position: absolute; font-family: "League Gothic", "Oswald", sans-serif; text-transform: uppercase; line-height: .84; white-space: nowrap; z-index: 2; }
.floor { position: absolute; left: 0; right: 0; bottom: 0; height: 330px; background: linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.6)); z-index: 1; }
.fcell { position: absolute; border-radius: 26%; overflow: hidden; background: linear-gradient(160deg, #DDF7E8 0%, #FFFFFF 100%); box-shadow: 0 14px 30px -14px rgba(0,0,0,.45); z-index: 8; }
.fcell img { position: absolute; left: 0; top: -4%; width: 100%; transform: scale(1.7); transform-origin: 50% 48%; }
.stkw { position: absolute; left: 0; right: 0; display: flex; justify-content: center; z-index: 30; }
.stkw .stk { position: relative; }
.stk { position: absolute; z-index: 30; padding: 16px 38px; border-radius: 60px; background: #FFFFFF; color: ${INK}; font-weight: 800; font-size: 40px; letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; box-shadow: 0 22px 50px -18px rgba(0,0,0,.55); }
.scan { position: absolute; inset: 0; z-index: 40; background: repeating-linear-gradient(0deg, rgba(0,0,0,.34) 0 3px, transparent 3px 6px); }
.hud { position: absolute; left: 60px; right: 60px; top: 46px; display: flex; justify-content: space-between; font: 700 34px "JetBrains Mono", monospace; letter-spacing: .08em; z-index: 20; }
.gnd { position: absolute; left: 0; right: 0; top: 800px; height: 10px; z-index: 3; }
.arc { position: absolute; font: 700 44px "JetBrains Mono", monospace; letter-spacing: .05em; text-transform: uppercase; white-space: nowrap; z-index: 20; }
.blk { position: absolute; display: flex; gap: 12px; z-index: 20; } .blk i { width: 44px; height: 44px; }
.abox { position: absolute; z-index: 20; padding: 22px 40px; border: 8px solid; font: 700 58px "JetBrains Mono", monospace; letter-spacing: .06em; white-space: nowrap; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(90deg, rgba(128,128,128,.16) 1.5px, transparent 1.5px); background-size: 240px 100%; z-index: 1; }
.kick { position: absolute; left: 96px; top: 70px; font: 500 30px "JetBrains Mono", monospace; letter-spacing: .16em; text-transform: uppercase; opacity: .62; z-index: 20; }
.serif { position: absolute; left: 96px; bottom: 96px; font-family: "Playfair Display", "EB Garamond", serif; font-size: 150px; line-height: 1.04; letter-spacing: -0.02em; z-index: 20; max-width: 1240px; }
.light { position: absolute; border-radius: 50%; z-index: 5; }
.small { position: absolute; z-index: 20; white-space: nowrap; }
`;

// ================= the four looks: each draws one shot =================
const LOOKS = {
  // A. one Mac desktop at true size; subtitles
  a(s, i, T0, D) { const vx = 1420, vy = 520, id = s.id; let js = drift(`#${id}-cam`, D, 1.0, 1.05, '82% 74%'), extra = '';
    let wins = codeWin(id + '-api', 'api', 120, 120, 1120, 660, true);
    if (s.kind === 'away' || s.kind === 'needs' || s.kind === 'click') { wins += codeWin(id + '-mail', 'mail', 380, 200, 1000, 620, false, 7); js += s.kind === 'away' ? pieceIn(`#${id}-mail`, 0.5, 520) : ''; }
    if (s.bubble) { const at = s.kind === 'hover' ? 0.8 : 0.5, b = bubble(id + '-b', s.bubble, 1290, 110, 620, at, D); extra += b.html; js += b.js; snd(T0 + at, 'pop', 0.45); }
    if (s.kind === 'hover') { extra += CUR(id + '-cur'); js += `gsap.set("#${id}-cur", ${J(cp(900, 1180))});\n` + curTo(id + '-cur', vx + 250, vy + 260, 0.1, 0.6); }
    if (s.kind === 'click') { extra += CUR(id + '-cur'); js += `gsap.set("#${id}-cur", ${J(cp(900, 1180))});\n` + curTo(id + '-cur', vx + 230, vy + 250, 0.05, 0.62) + tap(id + '-cur', 0.75) + `tl.set("#${id}-api", { zIndex: 5, boxShadow: "0 0 0 6px #48D97F, 0 50px 110px -40px rgba(30,30,80,.5)" }, 0.75);\ntl.fromTo("#${id}-api", { scale: 0.96 }, { scale: 1, x: 90, y: 40, duration: 0.4, ease: "power4.out", immediateRender: false }, 0.75);\n`; snd(T0 + 0.75, 'click', 0.85); }
    const v = s.kind === 'cast' ? castRow(id, D, 700, 520, 300, 300) : (s.kind === 'faces' ? faceGrid(id, 230, 230, 150, 164) : '') + vclip(id + '-v', s.take, D, vx, vy, 460, 417, s.media);
    if (s.kind === 'cast') js += castIn(id); if (s.kind === 'faces') js += faceIn(id);
    const card = s.kind === 'end' ? `<div class="card" id="${id}-card"><b>Vertex Buddy</b><em>${REPO}</em><i>An independent project. Not made by Anthropic.</i></div>` : '';
    if (s.kind === 'end') js += popIn(`#${id}-card`, 1.6, 0.6);
    return { bg: 'linear-gradient(140deg, #CFE3FF 0%, #E9DEFF 55%, #FFE7D6 100%)', js: js + popIn(`#${id}-cap`, 0.15, 0.7),
      body: `<div class="mb" data-layout-ignore><i style="left:30px;width:22px"></i><i style="left:76px;width:70px"></i><i style="left:166px;width:50px"></i><i style="right:34px;width:120px"></i></div><div class="cam" id="${id}-cam">${wins}${v}${extra}</div><div class="cap"><span id="${id}-cap">${esc(s.line)}</span></div>${card}` }; },

  // B. a collectible on a photo sweep; poster type
  b(s, i, T0, D) { const id = s.id, c = MOOD[s.mood], left = i % 2, vx = left ? 60 : 960, fs = Math.min(520, Math.floor(1500 / (s.key.length * 0.4)));
    let js = `gsap.set("#${id}-g", { x: ${left ? 260 : -260}, opacity: 0 });\ntl.set("#${id}-g", { opacity: 1 }, 0);\ntl.to("#${id}-g", { x: 0, duration: 0.4, ease: "power4.out" }, 0);\ntl.to("#${id}-g", { x: ${left ? -40 : 40}, duration: ${D - 0.4}, ease: "none" }, 0.4);\n`;
    const wide = s.kind === 'cast' || s.kind === 'faces', v = s.kind === 'cast' ? castRow(id, D, 60, 330, 480, 450) : s.kind === 'faces' ? faceGrid(id, 96, 330, 270, 292) : vclip(id + '-v', s.take, D, vx, 200, 900, 815, s.media);
    const bub = s.bubble ? bubble(id + '-b', s.bubble, left ? 1180 : 120, 420, 600, 0.5, D) : null; if (bub) { js += bub.js; snd(T0 + 0.5, 'pop', 0.45); }
    js += s.kind === 'cast' ? castIn(id) : s.kind === 'faces' ? faceIn(id) : `gsap.set("#${id}-vw", { scale: 1.2, transformOrigin: "50% 85%" });\ntl.to("#${id}-vw", { scale: 1, duration: 0.35, ease: "back.out(1.4)" }, 0);\ntl.to("#${id}-vw", { scale: 1.05, duration: ${D - 0.35}, ease: "none" }, 0.35);\n`;
    const end = s.kind === 'end' ? `<div class="stkw" style="top:984px"><div class="stk" id="${id}-u" style="font-size:26px;letter-spacing:.01em;text-transform:none;padding:10px 26px">${REPO} · an independent project, not made by Anthropic</div></div>` : '';
    if (s.kind === 'end') js += popIn(`#${id}-u`, 1.8, 0.6);
    return { bg: `linear-gradient(180deg, ${c} 0%, ${mix(c, 0.45)} 60%, ${mix(c, 0.8)} 100%)`, js: js + popIn(`#${id}-s`, 0.3, 0.5),
      body: `<div class="floor" data-layout-ignore></div><div class="giant" id="${id}-g" style="${wide ? 'left:70px;top:30px' : (left ? 'right:70px' : 'left:70px') + ';top:150px'};font-size:${wide ? 280 : s.kind === 'end' ? Math.min(fs, 300) : fs}px;color:${DEEP[s.mood]}" data-layout-allow-overflow data-layout-allow-overlap>${esc(s.kind === 'end' ? 'Vertex Buddy' : s.key)}</div>${v}<div class="stkw" style="top:${s.kind === 'end' ? 880 : 930}px"><div class="stk" id="${id}-s" style="font-size:${s.line.length > 40 ? 30 : 40}px">${esc(s.line)}</div></div>${end}${bub ? bub.html : ''}` }; },

  // C. a retro game starring Pixel Vertex
  c(s, i, T0, D) { const id = s.id, c = s.mood === 'working' || s.mood === 'idle' ? ACC : MOOD[s.mood], t = typeOn(id + '-t', s.line.toUpperCase(), 0.25, { cur: c });
    let side = '', js = t.js;
    if (s.kind === 'work' || (s.kind === 'state' && s.mood === 'working')) { side = `<div class="blk" style="left:940px;top:440px">${Array.from({ length: 12 }, (_, k) => `<i id="${id}-k${k}" style="background:${ACC}"></i>`).join('')}</div><div class="arc" style="left:940px;top:520px;font-size:34px;color:${ACC}">CLAUDE &gt; WRITING CODE_</div>`; js += Array.from({ length: 12 }, (_, k) => `gsap.set("#${id}-k${k}", { opacity: 0.2 });\ntl.set("#${id}-k${k}", { opacity: 1 }, ${r3(0.2 + k * 0.17)});\n`).join(''); }
    else if (s.mood === 'needsYou') { side = `<div class="abox" id="${id}-a" style="left:940px;top:400px;color:${c};border-color:${c};background:${c}1F">! IT NEEDS YOU</div><div class="arc" style="left:940px;top:560px;font-size:34px;color:${c}">BASH(NPM TEST) &gt; ALLOW? [Y/N]</div>`; js += [0.5, 1.0, 1.5, 2.0].map(a => `tl.set("#${id}-a", { opacity: 0.25 }, ${a});\ntl.set("#${id}-a", { opacity: 1 }, ${a + 0.22});\n`).join(''); }
    else if (s.kind === 'click') { side = `<div class="abox" id="${id}-a" style="left:940px;top:400px;color:${ACC};border-color:${ACC};background:${ACC}1F">&gt; PRESS START</div>`; js += popIn(`#${id}-a`, 0.75, 0.6); snd(T0 + 0.75, 'click', 0.85); }
    else if (s.kind === 'trust') { side = ['[X] NO HOOKS', '[X] NO SETTINGS TO CHANGE', '[X] NOTHING LEAVES YOUR MAC'].map((x, k) => `<div class="arc" id="${id}-l${k}" style="left:940px;top:${380 + k * 90}px;color:${ACC}">${x}</div>`).join(''); js += [0, 1, 2].map(k => popIn(`#${id}-l${k}`, 0.4 + k * 0.6, 0.8)).join(''); }
    else if (s.kind === 'end' || s.kind === 'meet') { side = `<div class="arc" id="${id}-n" style="left:0;right:0;top:180px;text-align:center;font-size:110px;letter-spacing:.2em;color:${MOOD.done}">VERTEX BUDDY</div>` + (s.kind === 'end' ? `<div class="arc small" id="${id}-u" style="left:0;right:0;top:990px;text-align:center;font-size:30px;text-transform:none;color:rgba(255,255,255,.7)">${REPO} · an independent project, not made by Anthropic</div>` : ''); js += popIn(`#${id}-n`, 0.2, 0.7) + (s.kind === 'end' ? popIn(`#${id}-u`, 1.8, 0.8) : ''); }
    else if (s.kind === 'state') side = `<div class="abox" id="${id}-a" style="left:940px;top:400px;color:${c};border-color:${c};background:${c}1F">${LABEL[s.mood]}</div>`;
    else if (s.kind === 'cast') side = `<div class="arc" style="left:0;right:0;top:170px;text-align:center;font-size:70px;color:${MOOD.done}">SELECT YOUR PLAYER</div>`;
    const mid = s.kind === 'end' || s.kind === 'meet', v = s.kind === 'cast' ? castRow(id, D, 190, 330, 420, 390) : s.kind === 'faces' ? faceGrid(id, 150, 250, 250, 272) : vclip(id + '-v', PX[s.take], D, mid ? 680 : 240, 290, 560, 508);
    if (s.kind === 'cast') js += castIn(id); if (s.kind === 'faces') js += faceIn(id);
    return { bg: 'radial-gradient(ellipse at 50% 40%, #10201A 0%, #07090C 70%)', js,
      body: `<div class="hud" style="color:${c}"><span>SESSION 03 / API</span><span>STATUS: ${s.kind === 'end' ? 'IN THE LOOP' : LABEL[s.mood]}</span></div><div class="gnd" data-layout-ignore style="background:repeating-linear-gradient(90deg, ${c} 0 30px, transparent 30px 48px)"></div>${v}${side}<div class="arc" style="left:60px;top:880px;color:${c}">${t.html}</div><div class="scan" data-layout-ignore></div>` }; },

  // D. black, white, a serif and one light
  d(s, i, T0, D) { const id = s.id, dark = i % 2 === 1, fg = dark ? '#FFFFFF' : '#141414', c = MOOD[s.mood], w = words(id + '-w', s.line, s.kind === 'end' ? 3 : s.line.split(' ').length > 3 ? 2 : 1), ring = s.kind === 'end';
    let js = wfIn(id + '-w', w.n, 0.25, { gap: 0.1, dy: 60 }) + `gsap.set("#${id}-l", { scale: 0.3, opacity: 0 });\ntl.to("#${id}-l", { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.1);\ntl.to("#${id}-l", { scale: 1.12, duration: ${D - 0.6}, ease: "sine.inOut" }, 0.6);\n`;
    const v = s.kind === 'cast' ? castRow(id, D, 900, 300, 240, 240) : s.kind === 'faces' ? faceGrid(id, 800, 150, 170, 184) : vclip(id + '-v', s.take, D, 1330, 480, 540, 490, s.media);
    const bub = s.bubble ? bubble(id + '-b', s.bubble, 640, 90, 600, 0.6, D) : null; if (bub) { js += bub.js; snd(T0 + 0.6, 'pop', 0.45); }
    js += s.kind === 'cast' ? castIn(id, 0.3) : s.kind === 'faces' ? faceIn(id, 0.3) : popIn(`#${id}-vw`, 0.15, 0.7);
    const end = ring ? `<div class="kick small" id="${id}-u" style="top:auto;bottom:40px;opacity:.7;font-size:28px;letter-spacing:.02em;text-transform:none;color:${fg}">${REPO} · an independent project, not made by Anthropic</div>` : '';
    if (ring) js += popIn(`#${id}-u`, 1.8, 0.8);
    return { bg: dark ? 'radial-gradient(ellipse at 78% 30%, #1E1F26 0%, #0C0C0E 70%)' : 'linear-gradient(160deg, #F7F5EE 0%, #ECE9DF 100%)', js,
      body: `<div class="grid" data-layout-ignore></div><div class="kick" style="color:${fg}">${String(i + 1).padStart(2, '0')} · ${ring ? 'vertex buddy' : LABEL[s.mood].toLowerCase()}</div><div class="light" id="${id}-l" data-layout-ignore style="left:1500px;top:230px;width:150px;height:150px;${ring ? `border:26px solid ${c};box-shadow:0 0 90px 14px ${c}88` : `background:radial-gradient(circle, ${mix(c, 0.45)}, ${c});box-shadow:0 0 150px 46px ${c}99`}"></div>${v}<div class="serif" style="color:${fg};font-size:${s.line.length > 44 ? 92 : s.line.length > 26 ? 118 : 150}px">${w.html}</div>${end}${bub ? bub.html : ''}` }; },
};

// ================= assemble =================
const scenes = []; let cursor = 0;
SHOTS.forEach((s, i) => { const T0 = r3(cursor), D = s.d; cursor += D; const r = LOOKS[LOOK](s, i, T0, D);
  speak(T0 + 0.3, s.vo); snd(Math.max(0, T0 - 0.05), i % 2 ? 'whooshB' : 'whooshA', 0.42);
  if (s.kind === 'needs') snd(T0 + 0.05, 'impact', 0.6); if (s.kind === 'meet') { snd(T0 - 4.0 < 0 ? 0 : T0 - 4.0, 'riser', 0.3); snd(T0 + 0.02, 'impact', 0.5); } if (s.kind === 'end') snd(T0 + 0.02, 'impact', 0.6); if (s.kind === 'state' || s.kind === 'cast') snd(T0 + 0.15, 'pop', 0.4);
  scenes.push({ id: s.id, start: T0, dur: D, hit: s.kind === 'needs' || s.kind === 'meet' || s.kind === 'end', ...r }); });
const DUR = r3(cursor);

fs.mkdirSync(path.join(OUT, 'compositions'), { recursive: true });
const FDIR = path.join(VIDEO, 'assets', FOOT);
for (const f of fs.readdirSync(FDIR)) { if (/\.(webm|png)$/.test(f)) asset(path.join(FDIR, f), `${FOOT}/${f}`); }
for (const f of fs.readdirSync(path.join(FDIR, 'faces'))) asset(path.join(FDIR, 'faces', f), `${FOOT}/faces/${f}`);
for (const [f] of Object.values(SFX)) asset(path.join(VIDEO, 'assets/audio/sfx', f), 'audio/sfx/' + f);
for (const f of ['jetbrains-mono-var-latin.woff2', 'OFL.txt']) asset(path.join(VIDEO, 'assets/fonts', f), 'fonts/' + f);
for (const l of VO) asset(path.join(VIDEO, l.file), `audio/voice/${l.id}.wav`);
const MUSIC = ['looks.mp3', 'looks.wav', 'looks-bed.wav'].map(f => path.join(VIDEO, 'assets/audio/music', f)).find(f => fs.existsSync(f));
if (MUSIC) asset(MUSIC, 'audio/music/' + path.basename(MUSIC));
const pre = s => `gsap.set("#${s.id}-fl", { opacity: 0 });\ntl.fromTo("#${s.id}-shot", { scale: 1.05 }, { scale: 1, duration: 0.26, ease: "power3.out" }, 0);\n` + (s.hit ? `tl.fromTo("#${s.id}-fl", { opacity: 0.45 }, { opacity: 0, duration: 0.28, ease: "power2.out", immediateRender: false }, 0.02);\ntl.to("#${s.id}-shot", { keyframes: [{ x: 14, y: -8 }, { x: -11, y: 7 }, { x: 7, y: 4 }, { x: 0, y: 0 }], duration: 0.26, ease: "none" }, 0.28);\n` : '');
for (const s of scenes) fs.writeFileSync(path.join(OUT, 'compositions', s.id + '.html'),
  `<template>\n<style>\n${scope(CSS + EXTRA)}\n#root { background: ${s.bg}; color: ${INK}; }\n</style>\n<div id="root" data-composition-id="${s.id}" data-width="${W}" data-height="${H}">\n<div class="shot" id="${s.id}-shot">\n${s.body}\n</div><div class="flash" id="${s.id}-fl" data-layout-ignore></div>\n</div>\n<script>\n(function () {\n  const tl = gsap.timeline({ paused: true });\n${(pre(s) + s.js).split('\n').map(l => '  ' + l).join('\n')}\n  window.__timelines["${s.id}"] = tl;\n})();\n</script>\n</template>\n`);
const hosts = scenes.map(s => `      <div id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.dur}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`).join('\n');
sfx.sort((a, b) => a.t - b.t); const ends = []; const lane = (st, d) => { let i = ends.findIndex(e => e <= st + 1e-6); if (i < 0) { i = ends.length; ends.push(0); } ends[i] = st + d; return 12 + i; };
const fx = sfx.map((e, i) => { const [f, d, m] = SFX[e.key]; return `      <audio id="sfx-${i}-${e.key}" class="clip" src="assets/audio/sfx/${f}" data-start="${e.t}" data-duration="${d}"${m ? ` data-media-start="${m}"` : ''} data-volume="${r3(e.vol * (GAIN[e.key] || 1))}" data-track-index="${lane(e.t, d)}"></audio>`; }).join('\n');
vo.sort((a, b) => a.at - b.at);
for (let i = 1; i < vo.length; i++) if (vo[i].at < vo[i - 1].at + vo[i - 1].duration + 0.05) throw new Error(`narration ${vo[i].id} starts before ${vo[i - 1].id} has finished`);
const voice = vo.map(v => `      <audio id="vo-${v.id}" class="clip" src="assets/audio/voice/${v.id}.wav" data-start="${v.at}" data-duration="${v.duration}" data-volume="${VOICE}" data-track-index="11" data-timeline-role="voice"></audio>`).join('\n');
const music = MUSIC ? `      <audio id="music-bed" class="clip" src="assets/audio/music/${path.basename(MUSIC)}" data-start="0" data-duration="${DUR}" data-volume="0.3" data-track-index="10" data-timeline-role="music"></audio>\n` : '';
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>Vertex Buddy: look ${LOOK.toUpperCase()}, ${NAMES[LOOK]}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #0C0C0E; }
    </style>
  </head>
  <body>
    <!-- Generated by video/source/build/looks.mjs. Edit the builder, then run: video/source/bin/make build ${P} -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
${hosts}
${music}${voice}
${fx}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
const put = (f, t) => { if (!fs.existsSync(path.join(OUT, f))) fs.writeFileSync(path.join(OUT, f), t); };
put('hyperframes.json', J({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n');
put('meta.json', J({ id: P, name: 'vertex-buddy-' + P, createdAt: '2026-11-22T00:00:00.000Z' }, null, 2) + '\n');
put('package.json', J({ name: P, private: true, type: 'module' }, null, 2) + '\n');
const meet = scenes.find(s => s.id === 'k4').start, last = scenes[scenes.length - 1].start;
fs.writeFileSync(path.join(VIDEO, 'storyboard/timeline-looks.json'), J({ film: 'Vertex Buddy: four looks, one film', width: W, height: H, fps: 30, bpm: BPM, duration: DUR,
  music: { drive: true, drama: true, break_at: scenes.find(s => s.id === 'k10').start, bpm: BPM, open_at: meet, close_at: last, file: MUSIC ? path.basename(MUSIC) : null },
  scenes: scenes.map(s => ({ id: s.id, start: s.start, dur: s.dur })), vo: vo.map(v => ({ ...v, text: VO.find(l => l.id === v.id).text })), sfx: sfx.map(e => ({ t: e.t, sound: SFX[e.key][0], volume: e.vol })) }, null, 1));
console.log(`${P} (${NAMES[LOOK]}): ${scenes.length} shots | ${DUR} s | narration ${vo.length} lines | sfx ${sfx.length} | music ${MUSIC ? path.basename(MUSIC) : 'none yet'}`);
