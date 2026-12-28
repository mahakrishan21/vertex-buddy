// "Meet Vertex" (2026-12-15): draw(t), inside the page, for both sizes. Every visible thing is a function of film time t
// (no clock, no randomness). FILM (numbers from build/meet-kit.mjs and the builder's layout) is defined before this file.
// Motion: soft and clean, slow where a sentence is read and fast where things swap; eases out of every move, a little
// overshoot on things that arrive, blur only while something is moving fast.
(function () {
  const F = FILM, T = F.T, G = F.GEO, W = G.W, H = G.H, D = G.D;
  const $ = id => document.getElementById(id), $$ = s => Array.from(document.querySelectorAll(s));
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a), 0, 1);
  const E = {
    out2: u => 1 - (1 - u) * (1 - u), out3: u => 1 - Math.pow(1 - u, 3), out4: u => 1 - Math.pow(1 - u, 4), out5: u => 1 - Math.pow(1 - u, 5),
    in2: u => u * u, in3: u => u * u * u, io2: u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), io3: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
    io4: u => u < .5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2,
    back: (u, s) => { s = s == null ? 1.5 : s; const v = u - 1; return 1 + (s + 1) * v * v * v + s * v * v; },
  };
  // ---- style writers: only touch the DOM when a value changes
  const cache = new WeakMap(), C = el => { let c = cache.get(el); if (!c) { c = {}; cache.set(el, c); } return c; };
  function put(el, o) {
    if (!el) return; const c = C(el);
    if (o.hide) { if (c.d !== 'none') { el.style.display = 'none'; c.d = 'none'; } return; }
    if (c.d !== '') { el.style.display = ''; c.d = ''; }
    let tr = 'translate(' + (o.x || 0).toFixed(2) + 'px,' + (o.y || 0).toFixed(2) + 'px)';
    if (o.rx) tr += ' rotateX(' + o.rx.toFixed(3) + 'deg)';
    if (o.r) tr += ' rotate(' + o.r.toFixed(3) + 'deg)';
    if (o.s != null && o.s !== 1) tr += ' scale(' + o.s.toFixed(4) + ')';
    if (o.sx != null || o.sy != null) tr += ' scale(' + (o.sx == null ? 1 : o.sx).toFixed(4) + ',' + (o.sy == null ? 1 : o.sy).toFixed(4) + ')';
    if (c.tr !== tr) { el.style.transform = tr; c.tr = tr; }
    const op = (o.o == null ? 1 : cl(o.o, 0, 1)).toFixed(3); if (c.op !== op) { el.style.opacity = op; c.op = op; }
    const fl = o.b > 0.05 ? 'blur(' + o.b.toFixed(2) + 'px)' : 'none'; if (c.fl !== fl) { el.style.filter = fl; c.fl = fl; }
  }
  const css = (el, k, v) => { if (!el) return; const c = C(el); if (c['s' + k] !== v) { el.style[k] = v; c['s' + k] = v; } };
  const txt = (el, s) => { if (el && el.__t !== s) { el.textContent = s; el.__t = s; } };
  const show = (el, on) => put(el, on ? {} : { hide: true });
  // ---- a Vertex is placed by its feet (fx, fy) and by how tall the character stands (hc)
  function place(el, p, o, extra) {
    if (!el) return; const w = +el.dataset.w, h = +el.dataset.h, s = p.hc / (G.kh * h) * ((extra && extra.s) || 1);
    put(el, { x: p.fx - s * w / 2, y: p.fy - s * h * G.ground, s, o: o == null ? 1 : o, b: extra && extra.b });
  }
  const mixP = (a, b, u) => ({ fx: lerp(a.fx, b.fx, u), fy: lerp(a.fy, b.fy, u), hc: lerp(a.hc, b.hc, u) });
  const SP = {}; F.STATES.forEach(s => { SP[s.k] = $('sp-' + s.k); }); let want = {};
  function spill(k, x, y, o, s) { if (o <= 0.001) return; const w = want[k]; if (!w || o > w.o) want[k] = { x, y, o, s: s || 1 }; }
  // ---- typed lines: letters arrive one by one behind a caret that blinks once the line is done
  const TY = {}; for (const d of F.TYPED) { const el = $('ty-' + d.id); TY[d.id] = { ...d, el, ch: el ? Array.from(el.querySelectorAll('.ch')) : [], caret: el ? el.querySelector('.caret') : null, done: d.t0 + d.n / d.cps }; }
  function typed(id, t, from, to, o) {
    const y = TY[id]; if (!y.el) return y; if (t < from || t >= to) { put(y.el, { hide: true }); return y; }
    put(y.el, o || {});
    let last = -1; y.ch.forEach((ch, i) => { const a = y.t0 + i / y.cps; css(ch, 'opacity', seg(t, a, a + 0.07).toFixed(3)); if (t >= a) last = i; });
    const blinkOn = t < y.done + 0.05 || Math.floor((t - y.done) / 0.42) % 2 === 1, cOn = t >= y.t0 - 0.35 && t < y.done + 1.3 && blinkOn;
    if (y.caret) { css(y.caret, 'opacity', cOn ? '1' : '0');
      const ref = last >= 0 ? y.ch[last] : y.ch[0], x = last >= 0 ? ref.offsetLeft + ref.offsetWidth + 3 : ref.offsetLeft - 2;
      css(y.caret, 'transform', 'translate(' + x.toFixed(1) + 'px,' + (ref.offsetTop + ref.offsetHeight * 0.12).toFixed(1) + 'px)'); css(y.caret, 'height', (ref.offsetHeight * 0.8).toFixed(1) + 'px'); }
    return y;
  }
  // ---- headlines rise in word by word; a marker sweeps in behind the highlighted words
  const HD = F.HEADS.map(h => ({ ...h, el: $('hd-' + h.id) })).map(h => ({ ...h, w: Array.from(h.el.querySelectorAll('.w')), mk: Array.from(h.el.querySelectorAll('.mkb')) }));
  function heads(t) {
    for (const h of HD) {
      if (t < h.from - 0.01 || t > h.to + 0.25) { put(h.el, { hide: true }); continue; } put(h.el, {});
      const out = seg(t, h.to, h.to + 0.22), fs = parseFloat(getComputedStyle(h.el).fontSize);
      h.w.forEach((w, i) => { const a = h.from + i * 0.055, u = E.out4(seg(t, a, a + 0.5)); put(w, { y: fs * 0.42 * (1 - u) - 14 * E.in2(out), o: Math.min(1, seg(t, a, a + 0.22)) * (1 - out), b: 7 * (1 - E.out3(seg(t, a, a + 0.34))) }); });
      h.mk.forEach(m => { const a = h.from + 0.25 + h.w.length * 0.055, u = E.out3(seg(t, a, a + 0.55)); css(m, 'transform', 'scaleX(' + u.toFixed(4) + ')'); });
    }
  }
  // ---- the pointer: keyed moves; it squashes when it presses and leans into its motion
  const cur = $('cur');
  const leg = (a, b, u, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.sin(Math.PI * u) * (bend || 0); return [a[0] + dx * u - dy * k, a[1] + dy * u + dx * k]; };
  let chipTip = [W / 2, H / 2], chipC = [W / 2, H / 2];
  const at = p => p === 'chip' ? chipTip : p;
  function pointerAt(t) {
    let m = null; for (const q of F.POINTER) if (t >= q.t0 - 0.0001 && t <= q.t3 + 0.0001) m = q;
    if (!m) return null; const from = at(m.from), to = at(m.to), exit = at(m.exit); let x, y, vx = 0;
    if (t < m.t1) { const u = E.out3(seg(t, m.t0, m.t1)), u2 = E.out3(seg(t + 1 / 60, m.t0, m.t1)); [x, y] = leg(from, to, u, 0.08); vx = (leg(from, to, u2, 0.08)[0] - x) * 60; }
    else if (t < m.t2) { [x, y] = to; }
    else { const u = E.in2(seg(t, m.t2, m.t3)), u2 = E.in2(seg(t + 1 / 60, m.t2, m.t3)); [x, y] = leg(to, exit, u, -0.06); vx = (leg(to, exit, u2, -0.06)[0] - x) * 60; }
    let s = 1; if (m.press != null) { const d = t - m.press; if (d >= 0 && d < 0.1) s = lerp(1, 0.84, E.in2(d / 0.1)); else if (d >= 0.1 && d < 0.32) s = lerp(0.84, 1, E.out2((d - 0.1) / 0.22)); }
    return { x, y, s, r: cl(-vx * 0.006, -11, 11) };
  }
  const rips = $$('#rips circle');
  function ripples(t) {      // three soft rings out of every press
    let k = 0;
    for (const c of F.CLICKS) for (let j = 0; j < 3; j++) { const d = t - c.t - j * 0.09; if (d < 0 || d > 0.7) continue; const el = rips[k++]; if (!el) break; const u = E.out3(d / 0.7), p = c.at === 'chip' ? chipC : [c.x, c.y];
      el.setAttribute('cx', p[0].toFixed(1)); el.setAttribute('cy', p[1].toFixed(1)); el.setAttribute('r', (18 + (90 + 40 * j) * u).toFixed(1)); css(el, 'opacity', ((1 - u) * (0.5 - 0.12 * j)).toFixed(3)); css(el, 'strokeWidth', (6 * (1 - u) + 1.2).toFixed(2)); }
    for (; k < rips.length; k++) css(rips[k], 'opacity', '0');
  }
  // ---- colour bursts across a cut: long pills sweep through, slow, fast, slow
  const BU = F.BURSTS.map((b, i) => ({ ...b, el: $('burst-' + i), pills: Array.from($('burst-' + i).querySelectorAll('.pill')) }));
  function bursts(t) {
    for (const b of BU) {
      if (t < b.t || t > b.t + b.dur) { put(b.el, { hide: true }); continue; } put(b.el, {});
      const n = b.pills.length, len = b.dur - 0.02 * (n - 1);
      b.pills.forEach((p, i) => { const u = E.io3(seg(t, b.t + i * 0.02, b.t + i * 0.02 + len)), x = lerp(-1.75 * D, 1.75 * D, u), y = (i - (n - 1) / 2) * 0.235 * D;
        css(p, 'transform', 'translate(' + (W / 2).toFixed(1) + 'px,' + (H / 2).toFixed(1) + 'px) rotate(' + b.ang + 'deg) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'); css(p, 'opacity', '1'); });
    }
  }
  // ---- the moving ground: one canvas under every scene. Drifting colour light that takes each scene's colours, two silk
  // ribbons that flow across the lower frame, and a fine dot grid that drifts while a soft shimmer passes through it.
  // It follows the camera at a third of its zoom, so the ground sits behind the picture.
  const bgc = $('bg'), bx = bgc.getContext('2d');
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mixA = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const rgba = (c, a) => 'rgba(' + c.map(v => Math.round(v)).join(',') + ',' + a.toFixed(3) + ')';
  const SC = {}; F.STATES.forEach(s => { SC[s.k] = s.c; });
  const LIGHT = { base: ['#FFFFFF', '#EEF2F9'], dot: '#28345A', dotA: 0.09, blobA: 0.5, ribA: 0.34, line: 0.75 };
  const pal = (blobs, rib, o) => { const p = { ...LIGHT, ...(o || {}), blobs, rib }; return { base: p.base.map(rgb), dot: rgb(p.dot), blobs: p.blobs.map(rgb), rib: p.rib.map(rgb), dotA: p.dotA, blobA: p.blobA, ribA: p.ribA, line: p.line }; };
  const hx = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), mh = (a, b, u) => hx(mixA(rgb(a), rgb(b), u));
  const stateP = k => { const c = SC[k]; return pal([c, mh(c, '#9DB4FF', 0.45), mh(c, '#FFFFFF', 0.25), mh(c, '#C3B3FF', 0.45)], [c, mh(c, '#FFFFFF', 0.35)], { base: [mh(c, '#FFFFFF', 0.9), mh(c, '#FFFFFF', 0.8)], dot: mh(c, '#10131C', 0.7) }); };
  const P_HOOK = pal(['#8CC4F2', '#B6A4FF', '#8FDCE0', '#9DB4FF'], ['#8FD3FF', '#C2B0FF'], { blobA: 0.32 });
  const P_FACT = pal(['#7CD3EE', '#C3B3FF', '#86E6D0', '#9DB4FF'], ['#8FD3FF', '#C9B8FF']);
  const PALS = [   // [from, crossfade seconds, palette]
    [0, 0, P_HOOK],
    [T.wake.t0, 0.01, pal(['#B3A2FF', '#9DB4FF', '#D7B8FF', '#8FC9F5'], ['#B9A8FF', '#9FC4FF'])],
    [T.wake.tap + 0.1, 0.6, pal(['#7CD3EE', '#A8C2FF', '#86E6D0', '#C3B3FF'], ['#7FD6F0', '#B0C4FF'])],
    [T.desk.t0, 0.7, pal(['#8EC5FF', '#C4B0FF', '#7EDFD8', '#FFD3A6'], ['#9FCBFF', '#D2BCFF'])],
    ...T.col.states.map((a, i) => [a, 0.5, stateP(F.STATES[i + 1].k)]),
    [T.col.line, 0.6, pal([SC.idle, SC.working, SC.done, SC.needsYou].map(c => mh(c, '#FFFFFF', 0.2)), [SC.asleep, SC.idle])],
    [T.need.t0, 0.5, pal(['#FF9DBE', '#FFC0A0', '#D0B0FF', '#FF8FB0'], ['#FFA8C4', '#FFC9B0'], { base: ['#FFFFFF', '#FBEFF4'] })],
    [T.jump.t0, 0.01, pal(['#86E8B0', '#7FD3EE', '#BDEB9A', '#9DB4FF'], ['#8FEAB8', '#8FD3FF'])],
    [T.cast.t0, 0.01, pal(['#FFD08A', '#8FD0FF', '#CDB4FF', '#FFB0C8'], ['#FFD9A0', '#BFAEFF'])],
    [T.facts.t0, 0.5, P_FACT],
    [T.facts.hooks[0], 0.01, pal([SC.idle, SC.asleep, '#3B5BDB', '#0A8EAE'], [SC.idle, SC.asleep], { base: ['#161B36', '#090C18'], dot: '#FFFFFF', dotA: 0.085, blobA: 0.5, ribA: 0.2, line: 0.35 })],
    [T.end.t0, 0.01, P_FACT],
    [T.end.t0 + 1.0, 0.8, pal(['#FFD98A', '#7CD3EE', '#C3B3FF', '#9EE8C8'], ['#FFDDA0', '#9FD8F5'])],
  ];
  const lerpP = (a, b, u) => ({ base: a.base.map((c, i) => mixA(c, b.base[i], u)), dot: mixA(a.dot, b.dot, u), blobs: a.blobs.map((c, i) => mixA(c, b.blobs[i], u)), rib: a.rib.map((c, i) => mixA(c, b.rib[i], u)),
    dotA: lerp(a.dotA, b.dotA, u), blobA: lerp(a.blobA, b.blobA, u), ribA: lerp(a.ribA, b.ribA, u), line: lerp(a.line, b.line, u) });
  function palAt(t) { let i = 0; while (i < PALS.length - 1 && t >= PALS[i + 1][0]) i++; if (i === 0) return PALS[0][2];
    const [a, d, p] = PALS[i]; return lerpP(PALS[i - 1][2], p, E.io2(seg(t, a, a + Math.max(d, 0.001)))); }
  const BP = G.PORT ? [[0.12, 0.16], [0.9, 0.34], [0.2, 0.7], [0.85, 0.9]] : [[0.1, 0.18], [0.88, 0.16], [0.28, 0.88], [0.84, 0.82]];
  const RB = G.PORT ? [[0.64, -0.16], [0.83, -0.08]] : [[0.66, -0.13], [0.82, -0.05]], TAU = Math.PI * 2, SPC = G.PORT ? 34 : 36;
  function ground(t, cs, ox, oy) {
    const P = palAt(t);
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1;
    const g = bx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(P.base[0], 1)); g.addColorStop(1, rgba(P.base[1], 1)); bx.fillStyle = g; bx.fillRect(0, 0, W, H);
    const k = 1 + (cs - 1) * 0.33; bx.setTransform(k, 0, 0, k, ox * (1 - k), oy * (1 - k));
    P.blobs.forEach((c, i) => {      // colour light, drifting on slow figure-of-eight paths
      const x = W * BP[i][0] + W * 0.2 * Math.sin(t * 0.33 + i * 1.9) + W * 0.05 * Math.sin(t * 0.9 + i * 0.7), y = H * BP[i][1] + H * 0.15 * Math.cos(t * 0.27 + i * 1.3) + H * 0.04 * Math.sin(t * 0.8 + i), r = D * (0.38 + 0.06 * Math.sin(t * 0.5 + i * 2.3));
      const rg = bx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, rgba(c, P.blobA)); rg.addColorStop(0.5, rgba(c, P.blobA * 0.42)); rg.addColorStop(1, rgba(c, 0)); bx.fillStyle = rg; bx.fillRect(x - r, y - r, 2 * r, 2 * r); });
    RB.forEach(([b, sl], j) => {      // silk ribbons: a band between two moving curves, with a bright edge
      const pts = []; for (let x = -80; x <= W + 80; x += 20) { const u = x / W;
        pts.push([x, H * b + (x - W / 2) * sl + H * 0.05 * Math.sin(u * TAU * 0.9 + t * 0.55 + j * 2) + H * 0.022 * Math.sin(u * TAU * 2.1 - t * 0.8 + j), H * (0.045 + 0.028 * Math.sin(u * TAU * 1.3 + t * 0.45 + j * 1.4))]); }
      const c1 = P.rib[j], c2 = P.rib[1 - j], lg = bx.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, rgba(c1, 0)); lg.addColorStop(0.28, rgba(c1, P.ribA)); lg.addColorStop(0.72, rgba(c2, P.ribA)); lg.addColorStop(1, rgba(c2, 0));
      bx.beginPath(); pts.forEach(([x, y, h], i) => i ? bx.lineTo(x, y - h) : bx.moveTo(x, y - h)); for (let i = pts.length - 1; i >= 0; i--) bx.lineTo(pts[i][0], pts[i][1] + pts[i][2] * 0.6); bx.closePath(); bx.fillStyle = lg; bx.fill();
      const hl = bx.createLinearGradient(0, 0, W, 0); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.5, 'rgba(255,255,255,' + P.line.toFixed(3) + ')'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      bx.beginPath(); pts.forEach(([x, y, h], i) => i ? bx.lineTo(x, y - h) : bx.moveTo(x, y - h)); bx.strokeStyle = hl; bx.lineWidth = 2.2; bx.stroke(); });
    // the dot grid: drifts slowly; quieter in the middle where the words are; a shimmer sweeps through it on the diagonal
    const offX = (t * 9) % SPC, offY = ((-t * 6) % SPC + SPC) % SPC; bx.fillStyle = rgba(P.dot, 1);
    for (let y = -SPC + offY; y < H + SPC; y += SPC) for (let x = -SPC + offX; x < W + SPC; x += SPC) {
      const dx = (x - W / 2) / (W / 2), dy = (y - H * 0.45) / (H / 2), e = cl(Math.sqrt(dx * dx + dy * dy) * 0.95 - 0.2, 0, 1);
      const sh = Math.pow(0.5 + 0.5 * Math.sin((x * 0.6 + y * 0.8) / (D * 0.55) * TAU - t * 1.5), 10), a = P.dotA * (0.25 + 0.75 * e) * (1 + 1.8 * sh);
      if (a < 0.006) continue; bx.globalAlpha = Math.min(1, a); const r = 1.35 + 1.25 * sh; bx.beginPath(); bx.arc(x, y, r, 0, TAU); bx.fill(); }
    bx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- scenes
  const HK = { el: $('s-hook'), line: $('hk'), a: $('hk-a'), chip: $('hk-chip'), f0: $('hk-f0'), f1: $('hk-f1'), slot: $('hk-slot'), words: $$('#hk-slot .sw') };
  function hook(t) {
    const k = T.hook; if (t >= k.cut) { put(HK.el, { hide: true }); return; } put(HK.el, {});
    const ws = HK.words.map(w => w.firstChild.offsetWidth); let si = 0; while (si < k.slot.length - 1 && t >= k.slot[si + 1]) si++;
    css(HK.slot, 'width', (si === 0 ? ws[0] : lerp(ws[si - 1], ws[si], E.out4(seg(t, k.slot[si], k.slot[si] + 0.38)))).toFixed(1) + 'px');   // the line re-centres softly as the word changes
    const ln = HK.line, ch = HK.chip; chipC = [ln.offsetLeft + ch.offsetLeft + ch.offsetWidth / 2, ln.offsetTop + ch.offsetTop + ch.offsetHeight / 2]; chipTip = [chipC[0] + ch.offsetWidth * 0.12, chipC[1] + ch.offsetHeight * 0.12];
    const fade = 1 - seg(t, k.out, k.out + 0.22), fs = parseFloat(getComputedStyle(ln).fontSize);
    put(HK.a, { o: fade, y: -10 * E.in2(1 - fade) });
    HK.words.forEach((w, i) => { const a = k.slot[i], b = i < k.slot.length - 1 ? k.slot[i + 1] : 1e9;
      if (t < a - 0.001 || t >= b) { put(w, { o: 0 }); return; }
      const ui = i === 0 ? 1 : E.out4(seg(t, a, a + 0.32)), uo = E.in2(seg(t, b - 0.1, b));
      put(w, { y: fs * 0.55 * (1 - ui) - fs * 0.45 * uo, o: Math.min(1, i === 0 ? 1 : seg(t, a, a + 0.1)) * (1 - uo) * (i === k.slot.length - 1 ? fade : 1), b: 8 * (1 - ui) + 6 * uo }); });
    const d = t - k.press, sq = d >= 0 && d < 0.3 ? 1 - 0.08 * Math.sin(Math.PI * d / 0.3) : 1, bob = Math.sin(t * 2.4) * 3;
    put(ch, { y: bob * (1 - seg(t, k.out, k.out + 0.3)), s: sq });
    css(HK.f1, 'opacity', seg(t, k.press + 0.06, k.press + 0.16).toFixed(3)); css(HK.f0, 'opacity', (1 - seg(t, k.press + 0.06, k.press + 0.16)).toFixed(3));
  }
  const WK = { el: $('s-wake'), vx: $('wk-vx') };
  function wake(t) {
    const w = T.wake; if (t < w.t0 || t >= w.out[1]) { put(WK.el, { hide: true }); typed('hello', t, 1, 0); return; } put(WK.el, {});
    const d = t - w.tap, nudge = d >= 0 && d < 0.32 ? 1 - 0.04 * Math.sin(Math.PI * d / 0.32) : 1;
    const ui = E.out4(seg(t, w.t0, w.t0 + 0.7)); place(WK.vx, { fx: G.hero.fx, fy: G.hero.fy + 26 * (1 - ui), hc: G.hero.hc }, 1, { s: nudge * lerp(0.94, 1, ui) });
    const ua = seg(t, w.tap + 0.1, w.tap + 0.6); spill('asleep', G.hero.fx, G.hero.fy + 12, 1 - ua); spill('idle', G.hero.fx, G.hero.fy + 12, ua);
    const ut = E.out4(seg(t, w.type - 0.05, w.type + 0.8));
    typed('hello', t, w.type - 0.4, w.out[1], { y: 18 * (1 - ut), s: lerp(1.04, 1, ut), o: 1 - seg(t, w.out[0], w.out[1]) });
  }
  const DK = { el: $('s-desk'), dsp: $('dsp'), vx: $('cr-vx'), wins: ['w-edit', 'w-term', 'w-chat'].map($), web: $('w-web'), full: $('w-full'), prog: $('w-prog') };
  function desk(t) {
    const d = T.desk, DS = G.dsp;
    const tyOn = t >= d.t0 && t < d.line1Out + 0.22, uf = E.io4(seg(t, d.fly[0], d.fly[1])), top = parseFloat(TY.desk1.el.style.top), hs = parseFloat(getComputedStyle($('hd-desk2')).fontSize) / parseFloat(TY.desk1.el.style.fontSize);
    const headTop = parseFloat(getComputedStyle($('hd-desk2')).top);
    typed('desk1', t, tyOn ? d.t0 : 1e9, d.line1Out + 0.22, { y: (headTop - top) * uf, s: lerp(1, hs, uf), o: 1 - seg(t, d.line1Out, d.line1Out + 0.2) });
    if (t < d.t0 || t >= d.out[1]) { put(DK.el, { hide: true }); return 1; } put(DK.el, {});
    const ud = seg(t, d.dsp[0], d.dsp[1]); put(DK.dsp, { y: H * 0.55 * (1 - E.back(ud, 0.9)), o: Math.min(1, ud * 4) });
    DK.wins.forEach((el, i) => { const a = d.wins[i], u = seg(t, a, a + 0.45); put(el, { y: 26 * (1 - E.out4(u)), s: lerp(0.86, 1, E.back(u, 1.4)), o: Math.min(1, u * 3) }); });
    const uw = E.out4(seg(t, d.web, d.web + 0.55)); put(DK.web, { x: -760 * (1 - uw), o: t >= d.web ? 1 : 0, r: -3 * (1 - uw) });
    const ufs = seg(t, d.full[0], d.full[1]); put(DK.full, { s: lerp(0.3, 1, E.out4(ufs)), o: Math.min(1, ufs * 6) });
    css(DK.prog, 'width', (30 + 22 * seg(t, d.full[0], d.out[1])).toFixed(2) + '%');
    const ux = seg(t, d.drop, d.drop + 0.5), bump = t > d.full[1] && t < d.full[1] + 0.35 ? 1 + 0.06 * Math.sin(Math.PI * (t - d.full[1]) / 0.35) : 1;
    if (t < d.drop) put(DK.vx, { o: 0 }); else place(DK.vx, { fx: DS.in.fx, fy: DS.in.fy - 70 * (1 - E.out4(ux)), hc: DS.in.hc }, Math.min(1, ux * 5), { s: lerp(0.5, 1, E.back(ux, 1.8)) * bump });
    spill('idle', DS.in.fx, DS.in.fy + 4, t >= d.drop ? 0.55 : 0, DS.in.hc / 520);
    return lerp(1, DS.push, E.io2(seg(t, d.drop + 0.2, d.out[1])));
  }
  const CL = { el: $('s-col'), vx: $('cl-vx'), floods: $$('#s-col .flood'), words: $$('#s-col .bigw'), row: ['asleep', 'idle', 'work', 'turn', 'needs'].map(k => $('ln-' + k)), names: $$('#s-col .nm') };
  CL.letters = CL.words.map(w => Array.from(w.querySelectorAll('.l')));
  function colours(t) {
    const c = T.col; if (t < c.t0 || t >= c.out[1]) { put(CL.el, { hide: true }); return; } put(CL.el, {});
    const ul = E.io3(seg(t, c.line, c.line + 0.45)), hero = G.col.hero, cx = hero.fx, cy = hero.fy - hero.hc * 0.5;
    const fa = [...c.states, c.line];   // each flood is a little see-through so the moving ground shows; the one under it goes once it is covered
    CL.floods.forEach((el, i) => { const a = fa[i], u = E.out3(seg(t, a, a + 0.65)); if (t < a || (i < fa.length - 1 && t >= fa[i + 1] + 0.65)) { put(el, { o: 0 }); return; } put(el, { x: cx, y: cy, s: Math.max(0.001, u), o: 0.74 }); });
    let bump = 1; for (const a of c.states) if (t >= a && t < a + 0.36) bump = 1 + 0.045 * Math.sin(Math.PI * seg(t, a, a + 0.36));
    place(CL.vx, mixP(hero, G.col.row[4], ul), 1 - seg(t, c.line + 0.25, c.line + 0.45), { s: bump });
    CL.words.forEach((el, i) => { const a = c.states[i], b = i < 3 ? c.states[i + 1] : c.line; if (t < a || t >= b) { put(el, { hide: true }); return; } put(el, {});
      const fs = parseFloat(getComputedStyle(el).fontSize), uo = E.in2(seg(t, b - 0.1, b));
      CL.letters[i].forEach((l, j) => { const la = a + j * 0.022, u = E.out4(seg(t, la, la + 0.36)); put(l, { y: fs * 0.32 * (1 - u) - fs * 0.25 * uo, o: Math.min(1, seg(t, la, la + 0.14)) * (1 - uo), b: 6 * (1 - u) }); }); });
    CL.row.forEach((el, i) => { const a = c.lineIn[0] + 0.1 + i * 0.08, u = seg(t, a, a + 0.55), p = G.col.row[i]; if (t < a) { put(el, { o: 0 }); return; }
      place(el, { fx: p.fx, fy: p.fy + 50 * (1 - E.out4(u)), hc: p.hc }, Math.min(1, u * 3), { s: lerp(0.75, 1, E.back(u, 1.5)) }); });
    CL.names.forEach((el, i) => { const a = c.lineIn[0] + 0.4 + i * 0.08, u = E.out3(seg(t, a, a + 0.4)), p = G.col.row[i]; put(el, { x: p.fx - 175, y: p.fy + 16 + 12 * (1 - u), o: u }); });
  }
  const ND = { el: $('s-need'), vx: $('nd-vx'), bub: $('nd-bub'), glow: $('nd-glow') };
  function need(t) {
    const n = T.need; typed('need', t, n.type - 0.4, n.cut);
    if (t < n.t0 || t >= n.cut) { put(ND.el, { hide: true }); return 1; } put(ND.el, {});
    const ui = E.out4(seg(t, n.t0, n.t0 + 0.5)); place(ND.vx, { fx: G.need.vx.fx, fy: G.need.vx.fy + 30 * (1 - ui), hc: G.need.vx.hc }, Math.min(1, ui * 2));
    const d = t - n.press, sq = d >= 0 && d < 0.25 ? 1 - 0.02 * Math.sin(Math.PI * d / 0.25) : 1;
    const ub = seg(t, n.bub, n.bub + 0.5); put(ND.bub, { x: G.need.bub.x, y: G.need.bub.y + Math.sin((t - n.bub) * 2.2) * 3, s: Math.max(0.001, E.back(ub, 1.6)) * sq, o: Math.min(1, ub * 3) });
    const ug = seg(t, n.zoom[0] + 0.3, n.zoom[1] + 0.2); css(ND.glow, 'opacity', (ug * (0.55 + 0.45 * Math.sin((t - n.zoom[0]) * 7))).toFixed(3));
    put(ND.glow, { y: Math.sin((t - n.bub) * 2.2) * 3, o: ug * (0.55 + 0.45 * Math.sin((t - n.zoom[0]) * 7)) });
    spill('needsYou', G.need.vx.fx, G.need.vx.fy + 6, ui, 0.6);
    return lerp(1, G.need.zoom, E.io3(seg(t, n.zoom[0], n.zoom[1])));
  }
  const JP = { el: $('s-jump'), win: $('jw'), vx: $('jp-vx'), lines: $$('#jw .tx > p, #jw .tx > .prog'), fill: $('jw-fill'), n: $('jw-n'), flash: $('jw-flash') };
  function jump(t) {
    const j = T.jump; if (t < j.t0 || t >= j.out[1]) { put(JP.el, { hide: true }); return; } put(JP.el, {});
    const u = seg(t, j.t0, j.t0 + 0.75); put(JP.win, { y: 90 * (1 - E.out4(u)), rx: 30 * (1 - E.out4(u)), s: lerp(0.88, 1, E.out4(u)), o: Math.min(1, u * 4) });
    const at = [j.t0 + 0.35, j.t0 + 0.55, j.t0 + 0.75, j.t0 + 0.85, j.run[1]];
    JP.lines.forEach((el, i) => { const ue = E.out4(seg(t, at[i], at[i] + 0.3)); put(el, { x: -24 * (1 - ue), o: ue }); });
    const up = E.io2(seg(t, j.run[0], j.run[1])); css(JP.fill, 'width', (up * 100).toFixed(2) + '%'); txt(JP.n, Math.round(42 * up) + ' / 42');
    css(JP.flash, 'opacity', (Math.sin(Math.PI * seg(t, j.run[1], j.run[1] + 0.8)) * 0.9).toFixed(3));
    const uv = seg(t, j.t0 + 0.15, j.t0 + 0.75); place(JP.vx, { fx: G.jump.vx.fx + 90 * (1 - E.out4(uv)), fy: G.jump.vx.fy, hc: G.jump.vx.hc }, Math.min(1, uv * 3), { s: lerp(0.85, 1, E.back(uv, 1.4)) });
    spill('working', G.jump.vx.fx, G.jump.vx.fy + 8, uv, 0.8);
  }
  const CS = { el: $('s-cast'), vx: $$('#s-cast .vx'), names: $$('#s-cast .nm') };
  function cast(t) {
    const c = T.cast; if (t < c.t0 || t >= c.out[1]) { put(CS.el, { hide: true }); return; } put(CS.el, {});
    CS.vx.forEach((el, i) => { const a = c.in[i], p = G.cast.row[i], u = seg(t, a, a + 0.6); if (t < a) { put(el, { o: 0 }); return; }
      place(el, { fx: p.fx, fy: p.fy + 120 * (1 - E.out4(u)), hc: p.hc }, Math.min(1, u * 4), { s: lerp(0.6, 1, E.back(u, 1.7)), b: 6 * (1 - E.out3(u)) }); });
    CS.names.forEach((el, i) => { const a = c.in[i] + 0.3, u = E.out3(seg(t, a, a + 0.4)), p = G.cast.row[i]; put(el, { x: p.fx - 175, y: p.fy + 14 + 14 * (1 - u), o: u }); });
  }
  const FC = { el: $('s-facts'), fc: $('fc'), faces: $$('#fc img'), n: $('fc-n'), nine: $('nine'), tiles: $$('#nine .vx') };
  function facts(t) {
    const f = T.facts; if (t < f.t0 || t >= f.nine[1]) { put(FC.el, { hide: true }); return; } put(FC.el, {});
    const onF = t >= f.faces[0] && t < f.faces[1]; show(FC.fc, onF); show(FC.n, onF);
    if (onF) { const n = FC.faces.length, step = (f.faces[1] - f.faces[0]) / n, i = Math.min(n - 1, Math.floor((t - f.faces[0]) / step)), u = E.out3(seg(t, f.faces[0] + i * step, f.faces[0] + i * step + 0.12));
      FC.faces.forEach((im, k) => put(im, k === i ? { s: lerp(1.035, 1, u), o: 1 } : { o: 0 })); txt(FC.n, String(i + 1).padStart(2, '0') + ' / 12'); }
    const onN = t >= f.nine[0]; show(FC.nine, onN);
    if (onN) FC.tiles.forEach((el, i) => { const r = Math.floor(i / 3), c = i % 3, a = f.nine[0] + (Math.abs(r - 1) + Math.abs(c - 1)) * 0.07, u = seg(t, a, a + 0.45), p = G.nine[i];
      place(el, { fx: p.fx, fy: p.fy + 30 * (1 - E.out4(u)), hc: p.hc }, Math.min(1, u * 3), { s: lerp(0.6, 1, E.back(u, 1.7)) }); });
  }
  const CD = { el: $('cards'), hooks: $('bt-hooks'), sent: $('bt-sent') };
  function cards(t) {
    const f = T.facts; if (t < f.hooks[0] || t >= f.sent[1]) { put(CD.el, { hide: true }); return; } put(CD.el, {});
    [[CD.hooks, f.hooks], [CD.sent, f.sent]].forEach(([el, w]) => { if (t < w[0] || t >= w[1]) { put(el, { o: 0 }); return; } const u = E.out4(seg(t, w[0], w[0] + 0.32));
      put(el, { sx: lerp(1.16, 1, u), sy: 1, o: Math.min(1, seg(t, w[0], w[0] + 0.1)), b: 16 * (1 - E.out3(seg(t, w[0], w[0] + 0.26))) }); });
  }
  const EN = { el: $('s-end'), vx: $('en-vx'), words: $$('#en-line .w'), small: $('en-small') };
  function end(t) {
    const e = T.end; if (t < e.t0) { put(EN.el, { hide: true }); return; } put(EN.el, {});
    const d = t - e.pat, sq = d >= 0 && d < 0.3 ? 1 - 0.04 * Math.sin(Math.PI * d / 0.3) : 1, ui = E.out4(seg(t, e.t0, e.t0 + 0.6));
    place(EN.vx, { fx: G.end.vx.fx, fy: G.end.vx.fy + 24 * (1 - ui), hc: G.end.vx.hc }, 1, { s: sq * lerp(0.95, 1, ui) });
    typed('mark', t, e.mark - 0.35, T.END + 1);
    EN.words.forEach((w, i) => { const a = e.line + i * 0.05, u = E.out3(seg(t, a, a + 0.45)); put(w, { y: 18 * (1 - u), o: u, b: 4 * (1 - u) }); });
    const us = E.out3(seg(t, e.small, e.small + 0.5)); put(EN.small, { y: 10 * (1 - us), o: us });
    const uy = seg(t, e.t0 + 1.0, e.t0 + 1.4) * (1 - seg(t, e.t0 + 3.6, e.t0 + 4.1)); spill('idle', G.end.vx.fx, G.end.vx.fy + 6, 1 - uy, 0.62); spill('done', G.end.vx.fx, G.end.vx.fy + 6, uy, 0.62);
  }
  // ---------------------------------------------------------------- the frame
  const camEl = $('cam');
  const CUTS = [0, T.wake.t0, T.desk.t0, T.col.t0, T.need.t0, T.jump.t0, T.cast.t0, T.facts.faces[0], T.facts.nine[0], T.facts.hooks[0], T.end.t0, T.END];
  let lastT = 0;
  function draw(t) {
    lastT = t; want = {};
    hook(t); wake(t); const push = desk(t); colours(t); const nz = need(t); jump(t); cast(t); facts(t); cards(t); end(t); heads(t); bursts(t);
    let k = 0; while (k < CUTS.length - 2 && t >= CUTS[k + 1]) k++;
    const creep = 1 + 0.016 * seg(t, CUTS[k], Math.min(CUTS[k + 1], CUTS[k] + 6));
    const settle = k === 0 ? 1 : 1 + 0.03 * (1 - E.out4(seg(t, CUTS[k], CUTS[k] + 0.45)));       // every cut lands a touch close and settles
    let s = creep * settle, o = [W / 2, H * 0.45];
    if (t < T.hook.cut) { s = lerp(1, 2.3, E.io4(seg(t, T.hook.zoom[0], T.hook.zoom[1]))); o = chipC; }
    else if (t >= T.desk.t0 && t < T.desk.out[1]) { s = push * settle; o = [G.dsp.ax, G.dsp.ay]; }
    else if (t >= T.need.t0 && t < T.need.cut) { s = nz * settle; o = [G.need.row.x, G.need.row.y]; }
    css(camEl, 'transformOrigin', o[0].toFixed(1) + 'px ' + o[1].toFixed(1) + 'px'); put(camEl, { s });
    ground(t, s, o[0], o[1]);
    for (const st of F.STATES) { const w = want[st.k]; if (w) put(SP[st.k], { x: w.x, y: w.y, s: w.s, o: w.o }); else put(SP[st.k], { o: 0 }); }
    const pt = pointerAt(t); if (pt) put(cur, { x: pt.x - F.CUR.tipX, y: pt.y - F.CUR.tipY, s: pt.s, r: pt.r }); else put(cur, { x: -400, y: -400 });
    ripples(t);
  }
  const drv = { _t: 0 }; Object.defineProperty(drv, 't', { get() { return this._t; }, set(v) { this._t = v; draw(v); } });
  window.__meetDriver = drv; window.__meetDraw = draw;
  window.addEventListener('hf-seek', e => { if (e && e.detail && typeof e.detail.time === 'number') draw(e.detail.time); });
  if (document.fonts && document.fonts.load && F.FONTS.length) Promise.all(F.FONTS.map(f => document.fonts.load(f))).then(() => draw(lastT), () => draw(lastT));
  draw(0);
})();
