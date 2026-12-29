// "Hello, Vertex" (2026-12-15): draw(t), inside the page. Every visible thing is a function of film time t (no clock, no randomness).
// FILM (the film's numbers, from build/hello-kit.mjs and the builder) is defined before this file. The builder puts this text
// inside compositions/film.html. Scenes cut hard, as a product film does; inside a scene things move.
(function () {
  const F = FILM, T = F.T, G = F.GEO, W = 1920, H = 1080;
  const $ = id => document.getElementById(id), $$ = s => Array.from(document.querySelectorAll(s));
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a), 0, 1);
  const E = {
    out2: u => 1 - (1 - u) * (1 - u), out3: u => 1 - Math.pow(1 - u, 3), out4: u => 1 - Math.pow(1 - u, 4),
    in2: u => u * u, in3: u => u * u * u, io2: u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), io3: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
    back: (u, s) => { s = s == null ? 1.5 : s; const v = u - 1; return 1 + (s + 1) * v * v * v + s * v * v; },
  };
  // ---- style writer: only touches the DOM when a value changes
  const cache = new WeakMap();
  function put(el, o) {
    if (!el) return; let c = cache.get(el); if (!c) { c = {}; cache.set(el, c); }
    if (o.hide) { if (c.d !== 'none') { el.style.display = 'none'; c.d = 'none'; } return; }
    if (c.d !== '') { el.style.display = ''; c.d = ''; }
    let tr = 'translate(' + (o.x || 0).toFixed(2) + 'px,' + (o.y || 0).toFixed(2) + 'px)';
    if (o.r) tr += ' rotate(' + o.r.toFixed(3) + 'deg)';
    if (o.s != null && o.s !== 1) tr += ' scale(' + o.s.toFixed(4) + ')';
    if (o.sx != null || o.sy != null) tr += ' scale(' + (o.sx == null ? 1 : o.sx).toFixed(4) + ',' + (o.sy == null ? 1 : o.sy).toFixed(4) + ')';
    if (c.tr !== tr) { el.style.transform = tr; c.tr = tr; }
    const op = (o.o == null ? 1 : cl(o.o, 0, 1)).toFixed(3); if (c.op !== op) { el.style.opacity = op; c.op = op; }
    const fl = o.b > 0.05 ? 'blur(' + o.b.toFixed(2) + 'px)' : 'none'; if (c.fl !== fl) { el.style.filter = fl; c.fl = fl; }
  }
  const css = (el, k, v) => { if (!el) return; let c = cache.get(el); if (!c) { c = {}; cache.set(el, c); } if (c['s' + k] !== v) { el.style[k] = v; c['s' + k] = v; } };
  const txt = (el, s) => { if (el && el.__t !== s) { el.textContent = s; el.__t = s; } };
  // ---- a Vertex is placed by its feet (fx, fy) and by how tall the character stands (hc)
  function place(el, p, o, extra) {
    if (!el) return; const w = +el.dataset.w, h = +el.dataset.h, s = p.hc / (G.kh * h) * ((extra && extra.s) || 1);
    put(el, { x: p.fx - s * w / 2, y: p.fy - s * h * G.ground, s, o: o == null ? 1 : o, b: extra && extra.b });
  }
  const mixP = (a, b, u) => ({ fx: lerp(a.fx, b.fx, u), fy: lerp(a.fy, b.fy, u), hc: lerp(a.hc, b.hc, u) });
  // ---- the colour a Vertex throws on the white floor: one soft ellipse for each status colour
  const SP = {}; F.STATES.forEach(s => { SP[s.k] = $('sp-' + s.k); }); let want = {};
  function spill(k, x, y, o, s) { if (o <= 0.001) return; const w = want[k]; if (!w || o > w.o) want[k] = { x, y, o, s: s || 1 }; }
  // ---- the pointer: keyed moves; press squash; it leans into its motion
  const cur = $('cur');
  const leg = (a, b, u, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.sin(Math.PI * u) * (bend || 0); return [a[0] + dx * u - dy * k, a[1] + dy * u + dx * k]; };
  function pointerAt(t) {
    let m = null; for (const q of F.POINTER) if (t >= q.t0 - 0.0001 && t <= q.t3 + 0.0001) m = q;
    if (!m) return null; let x, y, vx = 0;
    if (t < m.t1) { const u = E.out3(seg(t, m.t0, m.t1)), u2 = E.out3(seg(t + 1 / 60, m.t0, m.t1)); [x, y] = leg(m.from, m.to, u, 0.08); vx = (leg(m.from, m.to, u2, 0.08)[0] - x) * 60; }
    else if (t < m.t2) { [x, y] = m.to; }
    else { const u = E.in2(seg(t, m.t2, m.t3)), u2 = E.in2(seg(t + 1 / 60, m.t2, m.t3)); [x, y] = leg(m.to, m.exit, u, -0.06); vx = (leg(m.to, m.exit, u2, -0.06)[0] - x) * 60; }
    let s = 1; if (m.press != null) { const d = t - m.press; if (d >= 0 && d < 0.1) s = lerp(1, 0.84, E.in2(d / 0.1)); else if (d >= 0.1 && d < 0.32) s = lerp(0.84, 1, E.out2((d - 0.1) / 0.22)); }
    return { x, y, s, r: cl(-vx * 0.006, -11, 11) };
  }
  const rips = $$('#rips circle');
  function ripples(t) {
    let k = 0; for (const c of F.CLICKS) { const d = t - c.t; if (d < 0 || d > 0.55) continue; const el = rips[k++]; if (!el) break; const u = E.out3(d / 0.55);
      el.setAttribute('cx', c.x.toFixed(1)); el.setAttribute('cy', c.y.toFixed(1)); el.setAttribute('r', (16 + 96 * u).toFixed(1)); css(el, 'opacity', ((1 - u) * 0.55).toFixed(3)); css(el, 'strokeWidth', (7 * (1 - u) + 1.5).toFixed(2)); }
    for (; k < rips.length; k++) css(rips[k], 'opacity', '0');
  }
  // ---------------------------------------------------------------- scenes
  const WK = { el: $('s-wake'), vx: $('wk-vx'), word: $('hello') };
  function wake(t) {
    const w = T.wake; if (t >= w.out[1]) { put(WK.el, { hide: true }); return; } put(WK.el, {});
    const d = t - w.tap, nudge = d >= 0 && d < 0.3 ? 1 - 0.035 * Math.sin(Math.PI * d / 0.3) : 1;                    // the tap lands
    place(WK.vx, G.hero, 1, { s: nudge });
    const u = E.out4(seg(t, w.word, w.word + 0.45)); put(WK.word, { y: 26 * (1 - u), s: lerp(0.96, 1, u), o: Math.min(1, seg(t, w.word, w.word + 0.2)) });
    const ua = seg(t, w.tap + 0.1, w.tap + 0.6); spill('asleep', G.hero.fx, G.hero.fy + 12, 1 - ua); spill('idle', G.hero.fx, G.hero.fy + 12, ua);
  }
  // the pick-up, the display, the desktop: one shot
  const DK = { el: $('s-desk'), dsp: $('dsp'), vx: $('cr-vx'), web: $('w-web'), full: $('w-full'), prog: $('w-prog') };
  const START = G.dsp.start || { fx: 960, fy: 800, hc: 480 }, PFROM = G.dsp.pFrom || [1540, 1200], PEXIT = G.dsp.pExit || [1700, 1180];   // a second layout (build/hello-reel.mjs) brings its own
  function carried(t) {                                                    // where the pointer has Vertex
    const d = T.desk, D = G.dsp;
    if (t < d.lift[0]) return START;
    if (t < d.move[0]) return mixP(START, D.lift, E.io3(seg(t, d.lift[0], d.lift[1])));
    if (t < d.move[1]) return mixP(D.lift, D.over, E.io3(seg(t, d.move[0], d.move[1])));
    return mixP(D.over, D.in, E.in2(seg(t, d.move[1], d.drop)));
  }
  const tipOf = p => [p.fx + 34 * p.hc / 598, p.fy - 0.5 * p.hc];
  function deskPointer(t) {
    const d = T.desk; if (t < d.cur[0] || t > d.drop + 0.75) return null;
    if (t < d.grab) { const u = E.out3(seg(t, d.cur[0], d.cur[1])), [x, y] = leg(PFROM, tipOf(START), u, 0.08); return { x, y, s: 1, r: 0 }; }
    if (t <= d.drop) { const [x, y] = tipOf(carried(t)), [x2] = tipOf(carried(t + 1 / 60)); return { x, y, s: lerp(1, 0.86, seg(t, d.grab, d.grab + 0.1)), r: cl(-(x2 - x) * 60 * 0.006, -11, 11) }; }
    const u = E.in2(seg(t, d.drop + 0.08, d.drop + 0.75)), [x, y] = leg(tipOf(G.dsp.in), PEXIT, u, -0.06); return { x, y, s: lerp(0.86, 1, seg(t, d.drop, d.drop + 0.12)), r: 0 };
  }
  function desk(t) {
    const d = T.desk, D = G.dsp; if (t < d.t0 || t >= d.out[1]) { put(DK.el, { hide: true }); return 1; } put(DK.el, {});
    const ui = E.out4(seg(t, d.dsp[0], d.dsp[1])); put(DK.dsp, { x: D.from * (1 - ui), o: t >= d.dsp[0] ? 1 : 0 });
    const p = carried(t); place(DK.vx, p, 1);
    spill('idle', p.fx, p.fy + 10, (1 - seg(t, d.move[0], d.move[0] + 0.5)) * 0.9, p.hc / 598);
    const uw = E.out4(seg(t, d.win2[0], d.win2[1])); put(DK.web, { x: -860 * (1 - uw), o: t >= d.win2[0] ? 1 : 0 });
    const uf = E.out4(seg(t, d.full[0], d.full[1])); put(DK.full, { s: lerp(0.3, 1, uf), o: Math.min(1, seg(t, d.full[0], d.full[0] + 0.12)) });
    css(DK.prog, 'width', (30 + 22 * seg(t, d.full[0], d.out[1])).toFixed(2) + '%');
    return lerp(1, D.push, E.io3(seg(t, d.push[0], d.push[1])));           // the camera moves closer
  }
  const CL = { el: $('s-col'), vx: $('cl-vx'), words: $$('#s-col .bigw'), row: ['asleep', 'idle', 'work', 'turn', 'needs'].map(k => $('ln-' + k)), names: $$('#s-col .nm') };
  function colours(t) {
    const c = T.col; if (t < c.t0 || t >= c.out[1]) { put(CL.el, { hide: true }); return; } put(CL.el, {});
    const ul = E.io3(seg(t, c.line, c.line + 0.4)); let bump = 1; for (const a of c.states) if (t >= a && t < a + 0.34) bump = 1 + 0.035 * (1 - E.out3(seg(t, a, a + 0.34)));   // it jumps a little with each colour
    place(CL.vx, mixP(G.col.hero, G.col.row[4], ul), 1 - seg(t, c.line + 0.22, c.line + 0.4), { s: bump });
    CL.words.forEach((el, i) => { const a = c.states[i], b = i < 3 ? c.states[i + 1] : c.line + 0.12, ui = E.out4(seg(t, a, a + 0.3));
      if (t < a || t >= b) { put(el, { o: 0 }); return; } put(el, { y: 40 * (1 - ui), s: lerp(1.08, 1, ui), o: Math.min(1, seg(t, a - 0.01, a + 0.07)) * (i === 3 ? 1 - seg(t, c.line, c.line + 0.12) : 1) });   // each word replaces the last on the beat
      const k = F.STATES[i + 1].k, so = seg(t, a, a + 0.3) * (1 - seg(t, b, b + 0.3)) * (1 - ul); spill(k, G.col.spill.x, G.col.spill.y, so); });
    CL.row.forEach((el, i) => { const a = c.lineIn[0] + i * 0.09, u = E.out4(seg(t, a, a + 0.55)), p = G.col.row[i]; if (t < a) { put(el, { o: 0 }); return; }
      place(el, { fx: p.fx, fy: p.fy + 46 * (1 - u), hc: p.hc }, Math.min(1, seg(t, a, a + 0.16)), { s: lerp(0.9, 1, u) }); });
    CL.names.forEach((el, i) => { const a = c.lineIn[0] + 0.34 + i * 0.08, u = E.out3(seg(t, a, a + 0.35)); put(el, { x: G.col.row[i].fx - 175, y: (G.col.row[i].ny || G.col.nameY) + 12 * (1 - u), o: u }); });
  }
  const ND = { el: $('s-need'), vx: $('nd-vx'), bub: $('nd-bub') };
  function need(t) {
    const n = T.need; if (t < n.t0 || t >= n.cut) { put(ND.el, { hide: true }); return; } put(ND.el, {});
    const d = t - n.press, sq = d >= 0 && d < 0.3 ? 1 - 0.05 * Math.sin(Math.PI * d / 0.3) : 1; place(ND.vx, G.need.vx, 1, { s: sq });
    const ub = seg(t, n.bub, n.bub + 0.45); put(ND.bub, { x: G.need.bub.x, y: G.need.bub.y + Math.sin((t - n.bub) * 2.2) * 3, s: Math.max(0.001, E.back(ub, 1.6)), o: Math.min(1, ub * 3) });   // the bubble grows out of its tail
    spill('needsYou', G.need.vx.fx, G.need.vx.fy + 6, 1, 0.6);
  }
  const JP = { el: $('s-jump'), win: $('jw'), vx: $('jp-vx'), fill: $('jw-fill'), n: $('jw-n'), ok: $('jw-ok'), ring: $('jring-c') };
  function jump(t) {
    const j = T.jump; if (t < j.t0 || t >= j.out[1]) { put(JP.el, { hide: true }); return; } put(JP.el, {});
    const w = G.jump.win, u = seg(t, j.t0, j.t0 + 0.42); put(JP.win, { x: w.x, y: w.y, s: lerp(0.72, 1, E.back(u, 1.4)), o: Math.min(1, u * 4) });      // the window comes to you
    const ur = E.out3(seg(t, j.t0 + 0.05, j.t0 + 0.6)); JP.ring.setAttribute('cx', (w.x + w.w * 0.42).toFixed(1)); JP.ring.setAttribute('cy', (w.y + w.h * 0.6).toFixed(1)); JP.ring.setAttribute('r', (120 + 760 * ur).toFixed(1)); css(JP.ring, 'opacity', (0.55 * (1 - ur)).toFixed(3));
    const uv = E.out4(seg(t, j.t0, j.t0 + 0.4)); place(JP.vx, { fx: G.jump.vx.fx + 70 * (1 - uv), fy: G.jump.vx.fy, hc: G.jump.vx.hc }, Math.min(1, uv * 2));
    const up = E.io2(seg(t, j.run[0], j.run[1])); css(JP.fill, 'width', (up * 100).toFixed(2) + '%'); txt(JP.n, Math.round(42 * up) + ' / 42');
    const uk = E.out3(seg(t, j.run[1], j.run[1] + 0.3)); css(JP.ok, 'opacity', uk.toFixed(3));
    spill('working', G.jump.vx.fx, G.jump.vx.fy + 8, uv, 0.8);
  }
  const CS = { el: $('s-cast'), vx: $$('#s-cast .vx'), names: $$('#s-cast .nm') };
  function cast(t) {
    const c = T.cast; if (t < c.t0 || t >= c.out[1]) { put(CS.el, { hide: true }); return; } put(CS.el, {});
    CS.vx.forEach((el, i) => { const a = c.in[i], p = G.cast.row[i], u = seg(t, a, a + 0.7); if (t < a) { put(el, { o: 0 }); return; }
      place(el, { fx: p.fx + G.cast.from * (1 - E.back(u, 0.7)), fy: p.fy, hc: p.hc }, 1); });                      // they slide in like products on a table
    CS.names.forEach((el, i) => { const a = c.in[i] + 0.5, u = E.out3(seg(t, a, a + 0.35)); put(el, { x: G.cast.row[i].fx - 175, y: (G.cast.row[i].ny || G.cast.nameY) + 12 * (1 - u), o: u }); });
  }
  const FC = { el: $('s-facts'), fc: $('fc'), faces: $$('#fc img'), nine: $('nine'), tiles: $$('#nine .vx'), hooks: $('bt-hooks'), sent: $('bt-sent') };
  function facts(t) {
    const f = T.facts; if (t < f.t0 || t >= f.sent[1]) { put(FC.el, { hide: true }); return; } put(FC.el, {});
    const onF = t >= f.faces[0] && t < f.faces[1]; put(FC.fc, onF ? { s: 1 } : { hide: true });
    if (onF) { const n = FC.faces.length, i = Math.min(n - 1, Math.floor((t - f.faces[0]) / ((f.faces[1] - f.faces[0]) / n))); FC.faces.forEach((im, k) => css(im, 'opacity', k === i ? '1' : '0')); }   // each face once
    const onN = t >= f.nine[0] && t < f.nine[1]; put(FC.nine, onN ? {} : { hide: true });
    if (onN) FC.tiles.forEach((el, i) => { const a = f.nine[0] + i * 0.035, u = seg(t, a, a + 0.34), p = G.nine.row[i]; place(el, { fx: p.fx, fy: p.fy + 30 * (1 - E.out4(u)), hc: p.hc }, Math.min(1, u * 3), { s: lerp(0.7, 1, E.back(u, 1.6)) }); });
    [[FC.hooks, f.hooks], [FC.sent, f.sent]].forEach(([el, w]) => { if (t < w[0] || t >= w[1]) { put(el, { o: 0 }); return; } const u = E.out4(seg(t, w[0], w[0] + 0.3)); put(el, { s: lerp(1.1, 1, u), o: Math.min(1, seg(t, w[0], w[0] + 0.1)) }); });
  }
  const EN = { el: $('s-end'), vx: $('en-vx'), mark: $('en-mark'), line: $('en-line'), small: $('en-small') };
  function end(t) {
    const e = T.end; if (t < e.t0) { put(EN.el, { hide: true }); return; } put(EN.el, {});
    const d = t - e.pat, sq = d >= 0 && d < 0.3 ? 1 - 0.04 * Math.sin(Math.PI * d / 0.3) : 1; place(EN.vx, G.end.vx, 1, { s: sq });
    const um = E.out4(seg(t, e.mark, e.mark + 0.55)); put(EN.mark, { y: 30 * (1 - um), s: lerp(0.95, 1, um), o: Math.min(1, seg(t, e.mark, e.mark + 0.22)) });
    const ul = E.out3(seg(t, e.line, e.line + 0.45)); put(EN.line, { y: 16 * (1 - ul), o: ul });
    const us = E.out3(seg(t, e.small, e.small + 0.45)); put(EN.small, { y: 10 * (1 - us), o: us });
    const uy = seg(t, e.t0 + 1.0, e.t0 + 1.4) * (1 - seg(t, e.t0 + 3.6, e.t0 + 4.1)); spill('idle', G.end.vx.fx, G.end.vx.fy + 6, 1 - uy, 0.62); spill('done', G.end.vx.fx, G.end.vx.fy + 6, uy, 0.62);
  }
  const CP = F.CAPS.map(c => ({ el: $('cp-' + c[0]), from: c[3], to: c[4] }));
  function captions(t) { for (const c of CP) { if (t < c.from || t > c.to + 0.22) { put(c.el, { o: 0 }); continue; } const u = E.out3(seg(t, c.from, c.from + 0.32)); put(c.el, { y: 16 * (1 - u), o: u * (1 - seg(t, c.to, c.to + 0.2)) }); } }
  // ---------------------------------------------------------------- the frame
  const camEl = $('cam');
  // a very slow move inside each scene, so nothing is ever quite still; the desk shot has its own
  const SCENES = [T.wake.t0, T.desk.t0, T.col.t0, T.need.t0, T.jump.t0, T.cast.t0, T.facts.faces[0], T.facts.nine[0], T.facts.hooks[0], T.facts.sent[0], T.end.t0, T.END];
  let lastT = 0;
  function draw(t) {
    lastT = t; want = {};
    wake(t); const push = desk(t); colours(t); need(t); jump(t); cast(t); facts(t); end(t); captions(t);
    const inDesk = t >= T.desk.t0 && t < T.desk.out[1]; let k = 0; while (k < SCENES.length - 2 && t >= SCENES[k + 1]) k++;
    const creep = inDesk ? 1 : 1 + 0.014 * seg(t, SCENES[k], Math.min(SCENES[k + 1], SCENES[k] + 6));
    const settle = t < T.wake.out[1] ? 1 : 1 + 0.024 * (1 - E.out4(seg(t, SCENES[k], SCENES[k] + 0.42)));      // every cut lands a touch close and settles
    css(camEl, 'transformOrigin', inDesk ? G.dsp.ax + 'px ' + G.dsp.ay + 'px' : (G.cam || '960px 560px')); put(camEl, { s: (inDesk ? push : creep) * settle });
    for (const s of F.STATES) { const w = want[s.k]; if (w) put(SP[s.k], { x: w.x, y: w.y, s: w.s, o: w.o }); else put(SP[s.k], { o: 0 }); }
    const pt = deskPointer(t) || pointerAt(t); if (pt) put(cur, { x: pt.x - F.CUR.tipX, y: pt.y - F.CUR.tipY, s: pt.s, r: pt.r }); else put(cur, { x: -400, y: -400 });
    ripples(t);
  }
  const drv = { _t: 0 }; Object.defineProperty(drv, 't', { get() { return this._t; }, set(v) { this._t = v; draw(v); } });
  window.__helloDriver = drv; window.__helloDraw = draw;
  window.addEventListener('hf-seek', e => { if (e && e.detail && typeof e.detail.time === 'number') draw(e.detail.time); });
  if (document.fonts && document.fonts.load && F.FONTS.length) Promise.all(F.FONTS.map(f => document.fonts.load(f))).then(() => draw(lastT), () => draw(lastT));
  draw(0);
})();
