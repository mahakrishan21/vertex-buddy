// Vertex Buddy promo (2026-12-15): draw(t), inside the page. Every visible thing is a function of film time t (no clock, no unseeded
// randomness). FILM (the film's numbers, from build/promo-kit.mjs and the builder) is defined before this file. The builder puts
// this text inside compositions/film.html. Follows the FORMA launch film's runtime (FORMA/video/source/build/launch-runtime.js).
(function () {
  const F = FILM, T = F.T, W = 1920, H = 1080;
  const $ = id => document.getElementById(id), $$ = s => Array.from(document.querySelectorAll(s));
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a), 0, 1);
  const E = {
    out2: u => 1 - (1 - u) * (1 - u), out3: u => 1 - Math.pow(1 - u, 3), out4: u => 1 - Math.pow(1 - u, 4), out5: u => 1 - Math.pow(1 - u, 5),
    in2: u => u * u, in3: u => u * u * u, io2: u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), io3: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
    io4: u => u < .5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2,
    back: (u, s) => { s = s == null ? 1.5 : s; const v = u - 1; return 1 + (s + 1) * v * v * v + s * v * v; },
  };
  // ---- style writer: only touches the DOM when a value changes
  const cache = new WeakMap();
  function put(el, o) {
    if (!el) return; let c = cache.get(el); if (!c) { c = {}; cache.set(el, c); }
    if (o.hide) { if (c.d !== 'none') { el.style.display = 'none'; c.d = 'none'; } return; }
    if (c.d !== '') { el.style.display = ''; c.d = ''; }
    let tr = '';
    if (o.p) tr += 'perspective(' + o.p + 'px) ';
    tr += 'translate(' + (o.x || 0).toFixed(2) + 'px,' + (o.y || 0).toFixed(2) + 'px)';
    if (o.rx) tr += ' rotateX(' + o.rx.toFixed(3) + 'deg)'; if (o.ry) tr += ' rotateY(' + o.ry.toFixed(3) + 'deg)';
    if (o.r) tr += ' rotate(' + o.r.toFixed(3) + 'deg)';
    if (o.s != null && o.s !== 1) tr += ' scale(' + o.s.toFixed(4) + ')';
    if (o.sx != null || o.sy != null) tr += ' scale(' + (o.sx == null ? 1 : o.sx).toFixed(4) + ',' + (o.sy == null ? 1 : o.sy).toFixed(4) + ')';
    if (c.tr !== tr) { el.style.transform = tr; c.tr = tr; }
    const op = (o.o == null ? 1 : cl(o.o, 0, 1)).toFixed(3); if (c.op !== op) { el.style.opacity = op; c.op = op; }
    const fl = o.b > 0.05 ? 'blur(' + o.b.toFixed(2) + 'px)' : 'none'; if (c.fl !== fl) { el.style.filter = fl; c.fl = fl; }
  }
  const css = (el, k, v) => { if (!el) return; let c = cache.get(el); if (!c) { c = {}; cache.set(el, c); } if (c['s' + k] !== v) { el.style[k] = v; c['s' + k] = v; } };
  const txt = (el, s) => { if (el && el.__t !== s) { el.textContent = s; el.__t = s; } };
  // ---- measuring text (cached; cleared when the fonts arrive)
  const meas = $('meas'); let mc = {};
  function tw(s, size, weight, ls) { const k = s + '|' + size + '|' + weight + '|' + (ls || 0); if (mc[k] != null) return mc[k]; meas.style.fontSize = size + 'px'; meas.style.fontWeight = weight; meas.style.letterSpacing = (ls || 0) + 'em'; meas.textContent = s; return (mc[k] = meas.getBoundingClientRect().width); }
  // ---- the background: a small canvas of soft glows shown full size (Vertex's status colours), and the colour field
  const gc = $('glow'), g = gc.getContext('2d'), GW = gc.width, GH = gc.height;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, u) => [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], u)));
  const BASE = hex(F.COL.base), FIELD = hex('#0C9C86'), ROSE = hex('#FF7FA2');
  const BLOBS = [
    { c: hex('#5FE39A'), f: hex('#3BE38F'), x: .18, y: .2, ax: .08, ay: .06, w: .19, r: .55, a: .30, fa: .95 },
    { c: hex('#6FD3F2'), f: hex('#3A78FF'), x: .86, y: .78, ax: .07, ay: .08, w: .15, r: .5, a: .26, fa: .85 },
    { c: hex('#FFD772'), f: hex('#5BE6D0'), x: .82, y: .12, ax: .06, ay: .05, w: .13, r: .38, a: .17, fa: .55 },
    { c: hex('#B9B2F7'), f: hex('#22C3E6'), x: .1, y: .9, ax: .06, ay: .05, w: .17, r: .42, a: .20, fa: .75 },
  ];
  function glow(t, field, power, rose) {
    const bc = mix(BASE, FIELD, field); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(' + bc.join(',') + ')'; g.fillRect(0, 0, GW, GH);
    for (let i = 0; i < BLOBS.length; i++) { const b = BLOBS[i], x = (b.x + b.ax * Math.sin(t * b.w + i * 1.7)) * GW, y = (b.y + b.ay * Math.cos(t * b.w * 0.83 + i * 2.3)) * GH, r = b.r * GW * (1 + 0.25 * field);
      const c = mix(mix(b.c, ROSE, rose * (i < 2 ? 0.85 : 0.4)), b.f, field), a = lerp(b.a * power * (1 + 0.25 * rose), b.fa, field), gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(' + c.join(',') + ',' + a.toFixed(3) + ')'); gr.addColorStop(0.55, 'rgba(' + c.join(',') + ',' + (a * 0.35).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + c.join(',') + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, GW, GH); }
  }
  // ---- the camera: a slow drift always, plus a push toward a point
  function drift(t) { return { x: 9 * Math.sin(t * 0.23) + 5 * Math.sin(t * 0.11 + 1.3), y: 6 * Math.sin(t * 0.19 + 2.1) + 3 * Math.sin(t * 0.07), r: 0.25 * Math.sin(t * 0.13 + 0.4), s: 1 + 0.012 * Math.sin(t * 0.15 + 0.8) }; }
  // ---- the pointer: keyed moves; press squash; it leans into its motion
  const cur = $('cur');
  function pointerAt(t) {
    const P = F.POINTER; let best = null;
    for (const m of P) if (t >= m.t0 - 0.0001 && t <= m.t3 + 0.0001) best = m;
    if (!best) return null;
    const m = best; let x, y, vx = 0;
    const leg = (a, b, u, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.sin(Math.PI * u) * (bend || 0); return [a[0] + dx * u - dy * k, a[1] + dy * u + dx * k]; };
    if (t < m.t1) { const u = E.out3(seg(t, m.t0, m.t1)), u2 = E.out3(seg(t + 1 / 60, m.t0, m.t1)); [x, y] = leg(m.from, m.to, u, 0.08); vx = (leg(m.from, m.to, u2, 0.08)[0] - x) * 60; }
    else if (t < m.t2) { [x, y] = m.to; }
    else { const u = E.in2(seg(t, m.t2, m.t3)), u2 = E.in2(seg(t + 1 / 60, m.t2, m.t3)); [x, y] = leg(m.to, m.exit, u, -0.06); vx = (leg(m.to, m.exit, u2, -0.06)[0] - x) * 60; }
    let s = 1; if (m.press != null) { const d = t - m.press; if (d >= 0 && d < 0.1) s = lerp(1, 0.84, E.in2(d / 0.1)); else if (d >= 0.1 && d < 0.32) s = lerp(0.84, 1, E.out2((d - 0.1) / 0.22)); }
    return { x, y, s, r: cl(-vx * 0.006, -11, 11) };
  }
  // ---- click ripples (and one large ring at the burst)
  const rips = $$('#rips circle');
  function ripples(t) {
    let k = 0; for (const c of F.CLICKS) { const L = c.big ? 0.9 : 0.6, d = t - c.t; if (d < 0 || d > L) continue; const el = rips[k++]; if (!el) break; const u = E.out3(d / L);
      el.setAttribute('cx', c.x.toFixed(1)); el.setAttribute('cy', c.y.toFixed(1)); el.setAttribute('r', (c.big ? 60 + 760 * u : 14 + 86 * u).toFixed(1)); css(el, 'opacity', ((1 - u) * 0.85).toFixed(3)); css(el, 'strokeWidth', ((c.big ? 16 : 6) * (1 - u) + 1.5).toFixed(2)); }
    for (; k < rips.length; k++) css(rips[k], 'opacity', '0');
  }
  // ---- a typed sentence in one of two slots: typed with a caret, the key word turns colour, the rest clears, the key word moves
  const SL = [0, 1].map(i => ({ el: $('tl' + i), pre: $('tl' + i).querySelector('.pre'), key: $('tl' + i).querySelector('.key'), post: $('tl' + i).querySelector('.post'), car: $('tl' + i).querySelector('.car') }));
  /** o: { t0 (typing starts), key, clear: [a, b], move: [a, b], to: { x, y, s }, out: [a, b] (the key word goes), outTo: { s, y, b }, cx, cy } */
  function typed(slot, S, t, o) {
    const sl = SL[slot], size = S.size, cx = o.cx == null ? 960 : o.cx, cy = o.cy == null ? 540 : o.cy;
    const tEnd = o.out ? o.out[1] : 1e9; if (t < o.t0 || t >= tEnd) return null;
    sl.used = true;
    const text = S.text, k0 = S.k[0], k1 = S.k[1], n = Math.min(text.length, Math.floor((t - o.t0) * 24 + 1e-6) + 1), G = S.g || F.GRAD;
    const pre = text.slice(0, k0), key = text.slice(k0, k1), post = text.slice(k1);
    txt(sl.pre, pre.slice(0, Math.min(n, k0))); txt(sl.key, key.slice(0, cl(n - k0, 0, key.length))); txt(sl.post, post.slice(0, cl(n - k1, 0, post.length)));
    css(sl.el, 'fontSize', size + 'px'); css(sl.key, 'backgroundImage', 'linear-gradient(100deg, ' + G[0] + ' 0%, ' + G[1] + ' 46%, ' + F.COL.ink + ' 54%, ' + F.COL.ink + ' 100%)'); css(sl.car, 'background', G[0]);
    const Wf = tw(text, size, 560, -0.03), wPre = tw(pre, size, 560, -0.03), wKey = tw(key, size, 560, -0.03);
    const x0 = cx - Wf / 2, y0 = cy - size * 0.62;
    // the caret: blinks while it waits; gone when the key word turns
    const done = o.t0 + text.length / 24, blink = t < done ? 1 : (Math.floor((t - done) * 2.2) % 2 ? 0.15 : 1);
    css(sl.car, 'opacity', t < o.key ? String(blink) : '0'); css(sl.car, 'height', (size * 0.86).toFixed(0) + 'px');
    put(sl.el, { x: x0, y: y0 });
    const uk = E.io2(seg(t, o.key, o.key + 0.38)); css(sl.key, 'backgroundPosition', ((1 - uk) * 100).toFixed(2) + '% 0');
    const uc = E.io3(seg(t, o.clear[0], o.clear[1]));
    put(sl.pre, { x: -34 * uc, o: 1 - uc, b: 7 * uc }); put(sl.post, { x: 34 * uc, o: 1 - uc, b: 7 * uc });
    const um = o.move ? E.io4(seg(t, o.move[0], o.move[1])) : 0, to = Object.assign({ x: cx, y: cy, s: 1 }, o.to || {}); if (o.to && o.to.left != null) to.x = o.to.left + wKey * to.s / 2;
    const kx = x0 + wPre + wKey / 2, dx = (to.x - kx) * um, dy = (to.y - cy) * um, ks = lerp(1, to.s, um);
    let ko = 1, kb = 0, kys = 0, kss = 1;
    if (o.out) { const uo = E.in2(seg(t, o.out[0], o.out[1])), ot = o.outTo || {}; ko = 1 - uo; kb = (ot.b == null ? 8 : ot.b) * uo; kys = (ot.y || 0) * uo; kss = lerp(1, ot.s == null ? 1 : ot.s, uo); }
    put(sl.key, { x: dx, y: dy + kys, s: ks * kss, o: ko, b: 0 });
    const sh = hex(G[1]);
    css(sl.key, 'filter', (kb > 0.05 ? 'blur(' + kb.toFixed(2) + 'px) ' : '') + 'drop-shadow(0 ' + (10 * uk).toFixed(1) + 'px ' + (34 * uk).toFixed(1) + 'px rgba(' + sh.join(',') + ',' + (0.30 * uk * ko).toFixed(3) + '))');
    return { x0, y0, wPre, wKey, Wf, kx: kx + dx, ky: cy + dy, ks: ks * kss, size };
  }
  // ---------------------------------------------------------------- scenes
  const HK = { l1: $('hk-l1'), car: $('hk-car'), u: [$('hk-u0'), $('hk-u1')], icons: $$('#hk-icons .ic') };
  function setWord(el, i) { if (el.__i === i) return; el.__i = i; const R = F.HOOK[i % F.HOOK.length]; el.querySelector('.art').textContent = R.art + ' '; const w = el.querySelector('.wd'); w.textContent = R.word; w.style.backgroundImage = 'linear-gradient(100deg,' + R.g[0] + ',' + R.g[1] + ')'; w.style.filter = 'drop-shadow(0 12px 30px ' + R.g[1] + '55)'; }
  function hook(t) {
    const h = T.hook; if (t >= h.clear[1]) { put($('s-hook'), { hide: true }); return; } put($('s-hook'), {});
    const n = Math.min(h.line1.length, Math.max(0, Math.floor((t - h.type0) * h.cps + 1e-6) + 1)); txt(HK.l1, t < h.type0 ? '' : h.line1.slice(0, n));
    css($('hk-l1w'), 'paddingLeft', (960 - tw(h.line1, 84, 520, -0.03) / 2).toFixed(1) + 'px');     // typed from the left edge of where the whole line will stand
    const typing = t < h.swaps[0]; css(HK.car, 'opacity', typing && t >= 0 ? ((Math.floor(t * 2.4) % 2 && n >= h.line1.length) ? '0.15' : '1') : '0');
    const uc = E.in3(seg(t, h.clear[0], h.clear[1]));
    const tf = Math.min(t, h.stop);                                         // the dead stop: from here nothing drifts
    // the swapping place: two units alternate; the new one rises in, the old one rises out
    let i = -1; for (let k = 0; k < h.swaps.length; k++) if (t >= h.swaps[k]) i = k;
    for (let k = 0; k < 2; k++) put(HK.u[k], { o: 0 });
    if (i >= 0) {
      const gap = i + 1 < h.swaps.length ? h.swaps[i + 1] - h.swaps[i] : 0.3, d = Math.min(0.16, gap * 0.45), u = E.out3(seg(t, h.swaps[i], h.swaps[i] + d));
      const c = HK.u[i % 2], old = HK.u[(i + 1) % 2]; setWord(c, i);
      put(c, { y: 46 * (1 - u) - 30 * uc, o: u * (1 - uc), b: 8 * (1 - u) + 10 * uc, s: 1 - 0.06 * uc });
      if (i > 0) { setWord(old, i - 1); const u2 = E.out2(seg(t, h.swaps[i], h.swaps[i] + d * 0.55)); put(old, { y: -46 * u2, o: 1 - u2, b: 10 * u2 }); }
    }
    put(HK.l1, { y: -24 * uc, o: 1 - uc, b: 10 * uc });
    // the icons: each leaves the word when its place is named, flies to its spot, floats; at the stop they freeze; then all clear
    HK.icons.forEach((el, k) => { const sl = F.SLOTS[k], ts = h.swaps[k]; if (t < ts) { put(el, { o: 0 }); return; }
      const u = E.out4(seg(t, ts, ts + 0.5)), bob = (tf - ts) > 0 ? Math.sin((tf - ts) * 1.9 + k) * 5 : 0, x0 = 960, y0 = 600;
      const x = lerp(x0, sl.x, u), y = lerp(y0, sl.y, u) + bob * u, s = lerp(0.25, 1, E.back(seg(t, ts, ts + 0.42), 1.6)), r = lerp(0, sl.r, u) + Math.sin((tf - ts) * 1.3 + k * 2) * 1.6 * u;
      const cx = lerp(x, 960, 0.35 * uc), cy = lerp(y, 540, 0.35 * uc);
      put(el, { x: cx - sl.size / 2, y: cy - sl.size / 2, s: s * (1 - 0.4 * uc), r, o: Math.min(1, seg(t, ts, ts + 0.08)) * (1 - uc), b: 6 * uc + (sl.size < 116 ? 1.3 : 0) }); });
  }
  const OB = { el: $('s-one'), txt: $('ob-text'), btn: $('ob-btn') };
  function one(t) {
    const b = T.one, G = F.GEO.ob; if (t < b.in - 0.01 || t >= b.out[1]) { put(OB.el, { hide: true }); return; } put(OB.el, {});
    const u = E.out4(seg(t, b.in, b.in + 0.36)), uo = E.in3(seg(t, b.out[0], b.out[1]));
    put(OB.txt, { y: 30 * (1 - u) - 70 * uo, s: lerp(1.1, 1, u) * (1 + 0.06 * uo), o: Math.min(1, seg(t, b.in, b.in + 0.14)) * (1 - uo), b: 12 * (1 - u) + 12 * uo });
    // the app icon: pops in, lifts under the pointer, squashes on the press and bounces once, as an app does when it opens
    const ub = E.back(seg(t, b.btn[0], b.btn[1]), 1.7), hov = E.out2(seg(t, b.hover, b.hover + 0.18)), d = t - b.press;
    let ps = 1 + 0.05 * hov, hop = 0; if (d >= 0) { ps *= d < 0.1 ? lerp(1, 0.88, E.out2(d / 0.1)) : lerp(0.88, 1, E.back(seg(d, 0.1, 0.42), 2.2)); hop = -54 * Math.sin(Math.PI * seg(d, 0.1, 0.52)); }
    put(OB.btn, { x: G.cx - G.size / 2, y: G.cy - G.size / 2 + hop - 60 * uo, s: Math.max(0.001, ub) * ps * (1 + 0.04 * uo), o: Math.min(1, seg(t, b.btn[0], b.btn[0] + 0.12)) * (1 - uo), b: 10 * uo });
  }
  const CH = { el: $('s-chr'), cards: $$('#chr-cards .cd') }; CH.sel = CH.cards.map(c => c.querySelector('.sel')); CH.ck = CH.cards.map(c => c.querySelector('.ck'));
  function chr(t) {
    const r = T.chr, G = F.GEO.chr;
    typed(0, F.SENT.chr, t, { t0: r.type0, key: r.key, clear: r.clear, move: r.move, to: { x: 960, y: G.head, s: 1 }, out: [r.pick[0] + 0.05, r.pick[0] + 0.45], outTo: { y: -26, b: 8 } });
    if (t < r.cards[0] || t >= r.out[1]) { put(CH.el, { hide: true }); return; } put(CH.el, {});
    const up = E.io3(seg(t, r.pick[0], r.pick[1])), uo = E.in3(seg(t, r.out[0], r.out[1]));
    let k = 0;
    CH.cards.forEach((el, i) => { const c = G.cards[i], ts = r.cards[0] + i * 0.11, u = seg(t, ts, ts + 0.55), ue = E.back(u, 1.2), uf = E.out4(u);
      const bob = Math.sin((t - ts) * 1.6 + i * 1.9) * 3 * uf;                        // each card opens in its own place; they never overlap
      let x = c.x, y = c.y + 70 * (1 - uf) + bob, s = lerp(0.9, 1, ue), rr = lerp(c.r * 4, c.r, uf), o = Math.min(1, u * 2.2), b = 6 * (1 - uf);
      if (i === G.pick) { const hov = E.out2(seg(t, r.hover, r.hover + 0.2)), pk = t >= r.press ? lerp(1.05, 1, E.out2(seg(t, r.press, r.press + 0.3))) : 1;
        x = lerp(x, 960, up); y = lerp(y, G.pickY, up) - 14 * hov * (1 - up) - 300 * uo; s = s * pk * (1 + 0.03 * hov) * lerp(1, G.pickS, up) * (1 - 0.2 * uo); rr = lerp(rr, 0, up); o *= 1 - uo; b = 8 * uo;
        const us = seg(t, r.press, r.press + 0.22); css(CH.sel[i], 'opacity', E.out2(us).toFixed(3)); put(CH.ck[i], { s: Math.max(0.001, E.back(seg(t, r.press + 0.05, r.press + 0.4), 2.2)), o: Math.min(1, us * 2) }); }
      else { const ud = E.in3(seg(t, r.pick[0] + k * 0.06, r.pick[0] + 0.45 + k * 0.06)); k++; y += 110 * ud; o *= 1 - ud; b = 6 * ud; }
      put(el, { x: x - G.cw / 2, y: y - G.ch / 2, s, r: rr, o, b }); });
  }
  const SE = { el: $('s-ses'), card: $('se-card'), rows: $$('#se-card .row'), ticks: $$('#se-card .tick'), chip: $('se-chip'), ring: $('se-ring') };
  function ses(t) {
    const r = T.ses, G = F.GEO.ses;
    typed(1, F.SENT.ses, t, { t0: r.type0, key: r.key, clear: r.clear, move: [r.clear[0], r.card[1]], to: { left: G.title.left, y: G.title.y, s: G.title.s }, out: r.out, outTo: { y: 60, b: 10, s: 0.92 } });
    if (t < r.card[0] || t >= r.out[1]) { put(SE.el, { hide: true }); return; } put(SE.el, {});
    const uc = E.out4(seg(t, r.card[0], r.card[1])), uo = E.in3(seg(t, r.out[0], r.out[1]));
    put(SE.card, { x: G.x, y: G.y + 60 * uo, r: G.r, sy: Math.max(0.02, uc), sx: lerp(0.94, 1, uc) * (1 - 0.08 * uo), o: Math.min(1, uc * 2) * (1 - uo), b: 10 * uo });
    SE.rows.forEach((el, i) => { const ts = r.rows[i], u = seg(t, ts, ts + 0.5), ue = E.back(u, 1.4), uf = E.out3(u);
      put(el, { x: 520 * (1 - uf), y: 70 * (1 - uf), r: 9 * (1 - uf), s: lerp(0.8, 1, ue), o: Math.min(1, u * 2.5) });
      const tk = SE.ticks[i], ut = seg(t, ts + 0.36, ts + 0.62); put(tk, { s: Math.max(0.001, E.back(ut, 2.2)), o: Math.min(1, ut * 3) }); });
    // the chip: its dot beats once a second, as the app reads the files
    const ub = seg(t, r.chip, r.chip + 0.45); put(SE.chip, { s: Math.max(0.001, E.back(ub, 1.6)), o: Math.min(1, ub * 3) });
    const ph = t >= r.chip ? (t - r.chip) % 1 : 1; put(SE.ring, { s: 1 + 2.4 * E.out3(ph), o: (1 - ph) * 0.9 });
  }
  const MT = { el: $('s-meet'), tiles: $$('#mt-tiles .tile'), names: $$('#mt-names .nm'), pnl: $('pnl-desk') };
  function meet(t) {
    const r = T.meet, G = F.GEO.meet;
    typed(0, F.SENT.meet, t, { t0: r.type0, key: r.key, clear: r.clear, move: r.grow, to: { x: 960, y: 520, s: 2.1 }, out: [r.burst, r.burst + 0.14], outTo: { s: 1.15, b: 6 } });
    if (t < r.burst - 0.05 || t >= r.out[1]) { put(MT.el, { hide: true }); return; } put(MT.el, {});
    const up = E.out3(seg(t, r.panel[0], r.panel[1])), uo = E.in3(seg(t, r.out[0], r.out[1])), push = E.io2(seg(t, r.panel[1], r.out[0]));
    // the desktop comes up from below; Vertex's place on it is its lower right corner
    const ps = G.ps * lerp(0.9, 1, up) * lerp(1, G.push, push) * (1 - 0.12 * uo), A = G.anchor, TO = G.to;
    const pnl = { x: TO.x - 960 - (A.x - 960) * ps, y: TO.y - 540 - (A.y - 540) * ps + 560 * (1 - up) - 30 * uo, s: ps, o: Math.min(1, up * 1.6) * (1 - uo), b: 12 * (1 - up) + 10 * uo };
    put(MT.pnl, { x: pnl.x, y: pnl.y, s: pnl.s, o: pnl.o, b: pnl.b });
    const dk = G.corner, dx = 960 + (dk.x - 960) * ps + pnl.x, dy = 540 + (dk.y - 540) * ps + pnl.y;           // the corner in film px, through the panel's transform
    MT.tiles.forEach((el, i) => { const sc = G.scatter[i], row = G.row[i], ub = E.out3(seg(t, r.burst, r.burst + 0.55)), ur = E.io3(seg(t, r.row[0] + i * 0.02, r.row[1] + i * 0.02));
      const uf = E.io3(seg(t, r.fly[0] + i * 0.04, r.fly[1] - 0.1 + i * 0.03)), bob = Math.sin((t - r.row[1]) * 1.7 + i * 0.8) * 4 * ur * (1 - uf);
      const orb = (t - r.burst) * 0.55 * (1 - ur), ox = Math.cos(orb + i) * 26 * ub, oy = Math.sin(orb * 1.3 + i) * 18 * ub;          // the scattered ones keep moving
      let x = lerp(sc.x0, sc.x, ub) + ox * (1 - ur), y = lerp(sc.y0, sc.y, ub) + oy * (1 - ur), s = lerp(0.3, sc.s, ub), rr = lerp(0, sc.r, ub);
      x = lerp(x, row.x, ur); y = lerp(y, row.y, ur) + bob; s = lerp(s, 1, ur); rr = lerp(rr, 0, ur);
      x = lerp(x, dx, uf); y = lerp(y, dy, uf); s = lerp(s, dk.w * ps / G.tw, uf);
      const gone = i === 0 ? uo : seg(t, r.fly[1] - 0.32 + i * 0.03, r.fly[1] - 0.04 + i * 0.03);               // nine become one: the first stays, in its corner
      put(el, { x: x - G.tw / 2, y: y - G.th / 2, s, r: rr, o: Math.min(1, seg(t, r.burst, r.burst + 0.1)) * (1 - gone), b: i === 0 ? 10 * uo : 0 }); });
    MT.names.forEach((el, i) => { const ts = r.names + i * 0.12, u = E.out3(seg(t, ts, ts + 0.4)), ux = E.in2(seg(t, r.panel[0] + 0.05, r.panel[0] + 0.35)); put(el, { x: G.row[i].x - 100, y: G.row[i].y + G.th / 2 - 6 + 16 * (1 - u), o: u * (1 - ux) }); });
  }
  const DR = { el: $('s-col'), path: $('dr-path'), sw: $('dr-sw'), frame: $('dr-frame'), pn: $$('#dr-frame .lay'), wl: $('dr-wl'), wlg: $('dr-wlg'), cap: $$('#dr-frame .cap') };
  let pathLen = 0;
  function colour(t) {
    const r = T.col, G = F.GEO.col;
    typed(1, F.SENT.col, t, { t0: r.type0, key: r.key, clear: r.clear, move: [r.clear[0], r.line[0] + 0.1], to: { x: 960, y: 520, s: 1.7 }, out: r.wordOut, outTo: { s: 1.12, b: 10 } });
    if (t < r.line[0] || t >= r.out[1]) { put(DR.el, { hide: true }); return; } put(DR.el, {});
    if (!pathLen) { pathLen = DR.path.getTotalLength(); DR.swLen = DR.sw.getTotalLength(); }
    const L = r.line[1] - r.line[0], us = E.in2(seg(t, r.line[0], r.line[0] + L * 0.32)), uf = E.out3(seg(t, r.line[0] + L * 0.3, r.line[1])), ue = E.io2(seg(t, r.line[0] + L * 0.55, r.line[1] + 0.15));
    const sl = DR.swLen, vis = Math.max(0.001, sl * (us - ue));
    css(DR.sw, 'strokeDasharray', vis.toFixed(1) + ' ' + (sl * 2).toFixed(1)); css(DR.sw, 'strokeDashoffset', (-sl * ue).toFixed(1)); css(DR.sw, 'opacity', ue >= 0.999 ? '0' : '1');
    css(DR.path, 'strokeDasharray', pathLen.toFixed(1) + ' ' + pathLen.toFixed(1)); css(DR.path, 'strokeDashoffset', (pathLen * (1 - uf)).toFixed(1)); css(DR.path, 'opacity', (1 - seg(t, r.w1[0] + 0.5, r.w1[0] + 0.9)).toFixed(3));
    // one big frame (0.9 of the picture) holds the three states; at each hand-over a line of light sweeps across it and the next
    // colour is revealed behind the line. The frame drifts very gently.
    const win = [r.w1, r.w2, r.w3], uo = E.in3(seg(t, r.out[0], r.out[1])), ui0 = E.out3(seg(t, win[0][0] + 0.22, win[0][0] + 0.7));
    const fs = G.ps * lerp(0.975, 1, ui0) * (1 - 0.12 * uo), fdx = 6 * Math.sin(t * 0.31), fdy = 4 * Math.sin(t * 0.23 + 1);
    put(DR.frame, { x: fdx, y: fdy - 30 * uo, s: fs, o: ui0 * (1 - uo), b: 10 * uo });
    const WD = G.wipe, sk = 260;                                           // the wipe's edge leans: its top is sk px ahead of its foot
    let wipeX = null;
    DR.pn.forEach((el, i) => { const w = win[i];
      if (t < w[0] - 0.02 || t >= (i < 2 ? win[i + 1][0] + WD + 0.02 : w[1] + 0.02)) { put(el, { o: 0 }); return; }
      const push = lerp(1, 1.045, E.io2(seg(t, w[0], i < 2 ? win[i + 1][0] + WD : w[1])));
      put(el, { s: push, o: 1 });
      if (i > 0) { const u = E.io3(seg(t, w[0], w[0] + WD)), X = -sk + (1920 + 2 * sk) * u;            // panel-local px of the edge's foot
        css(el, 'clipPath', u >= 1 ? 'none' : 'polygon(0px 0px, ' + (X + sk).toFixed(1) + 'px 0px, ' + X.toFixed(1) + 'px 1080px, 0px 1080px)');
        if (u > 0 && u < 1) wipeX = X; }
    });
    if (wipeX != null) { css(DR.wl, 'opacity', '1'); DR.wl.setAttribute('x1', (wipeX + sk).toFixed(1)); DR.wl.setAttribute('x2', wipeX.toFixed(1)); DR.wlg.setAttribute('x1', (wipeX + sk).toFixed(1)); DR.wlg.setAttribute('x2', wipeX.toFixed(1)); css(DR.wlg, 'opacity', '0.55'); }
    else { css(DR.wl, 'opacity', '0'); css(DR.wlg, 'opacity', '0'); }
    // the colour's name and meaning, riding the frame's lower left corner
    DR.cap.forEach((el, i) => { const w = win[i], a = i === 0 ? w[0] + 0.5 : w[0] + WD * 0.55, b = i < 2 ? win[i + 1][0] + WD * 0.4 : w[1] - 0.2;
      const ui = E.out4(seg(t, a, a + 0.4)), uo2 = E.in3(seg(t, b - 0.25, b)); if (t < a || t > b) { put(el, { o: 0 }); return; }
      put(el, { x: -40 * (1 - ui), y: 0, o: ui * (1 - uo2), b: 6 * (1 - ui) + 6 * uo2 }); });
  }
  const ND = { el: $('s-need'), vx: $('nd-vx'), bub: $('nd-bub'), card: $('cs-card'), fill: $('cs-fill'), ring: $('cs-ring') };
  function need(t) {
    const r = T.need, G = F.GEO.need;
    typed(0, F.SENT.need, t, { t0: r.type0, key: r.key, clear: r.clear, move: r.move, to: { left: G.word.left, y: G.word.y, s: G.word.s }, out: r.out, outTo: { y: -40, b: 10 } });
    if (t < r.card - 0.01 || t >= r.out[1]) { put(ND.el, { hide: true }); return; } put(ND.el, {});
    const up = E.out4(seg(t, r.panel[0], r.panel[1])), uo = E.in3(seg(t, r.out[0], r.out[1]));
    put(ND.vx, { x: G.vx.x, y: G.vx.y + 380 * (1 - up) - 30 * uo, s: lerp(0.9, 1, up), o: Math.min(1, seg(t, r.panel[0], r.panel[0] + 0.2)) * (1 - uo), b: 10 * uo });
    const ub = seg(t, r.bub, r.bub + 0.5); put(ND.bub, { x: G.bub.x, y: G.bub.y - 30 * uo + Math.sin((t - r.bub) * 2.1) * 3, s: Math.max(0.001, E.back(ub, 1.5)), o: Math.min(1, ub * 3) * (1 - uo), b: 10 * uo });   // the bubble grows out of its tail
    const uc = E.back(seg(t, r.card, r.card + 0.5), 1.3); put(ND.card, { x: G.card.x, y: G.card.y + 30 * (1 - Math.min(1, uc)) - 40 * uo, s: Math.max(0.001, lerp(0.85, 1, uc)), o: Math.min(1, seg(t, r.card, r.card + 0.25)) * (1 - uo), b: 10 * uo });
    const uf = seg(t, r.bar[0], r.bar[1]); css(ND.fill, 'width', (uf * 100).toFixed(2) + '%');                  // the five minutes run out
    const ur = seg(t, r.bar[1], r.bar[1] + 0.45); put(ND.ring, { s: 1 + 0.12 * E.out3(ur), o: ur > 0 && ur < 1 ? (1 - ur) * 0.9 : 0 });      // and it asks again
  }
  const CK = { el: $('s-clk'), vx: $('ck-vx') };
  function click(t) {
    const r = T.clk, G = F.GEO.clk;
    typed(1, F.SENT.clk, t, { t0: r.type0, key: r.key, clear: r.clear, move: [r.clear[0], r.card[1]], to: { x: 960, y: G.head, s: 1 }, out: r.out, outTo: { y: 70, b: 10 } });
    if (t < r.card[0] || t >= r.out[1] + 0.05) { put(CK.el, { hide: true }); return; } put(CK.el, {});
    const uc = E.out4(seg(t, r.card[0], r.card[1])), uo = E.in3(seg(t, r.out[0], r.out[1])), d = t - r.press, sq = d >= 0 && d < 0.36 ? 1 - 0.05 * Math.sin(Math.PI * d / 0.36) : 1;
    put(CK.vx, { x: G.vx.x, y: G.vx.y + 90 * (1 - uc) + 40 * uo, s: lerp(0.9, 1, uc) * sq * (1 - 0.1 * uo), o: Math.min(1, uc * 2) * (1 - uo), b: 9 * uo });
  }
  // the ring: born where the pointer pressed, grows, and opens onto the desktop
  const WK = { el: $('s-back'), iris: $('wk-iris'), cam: $('wk-cam'), vx: $('bk-vx'), ring: $('ring'), rc: $('ring-c'), ln: [0, 1, 2, 3].map(i => $('bk-l' + i)), fill: $('bk-fill'), n: $('bk-n'), cap: [$('bk-c0'), $('bk-c1')] };
  function ringAndBack(t) {
    const s = T.clk, w = T.back, G = F.GEO;
    typed(0, F.SENT.back, t, { t0: w.type0, key: w.key, clear: w.clear, move: [w.clear[0], w.open[0]], to: { x: 960, y: 540, s: 1.15 }, out: [w.open[0] + 0.05, w.open[0] + 0.6], outTo: { s: 2.3, b: 14 } });
    if (t >= s.ring[0] && t < w.open[1]) { put(WK.ring, {});
      const ug = E.out4(seg(t, s.ring[0], s.ring[1])), uw = E.io3(seg(t, w.open[0], w.open[1]));
      const cx = lerp(G.clk.btn.x, 960, E.io3(seg(t, s.ring[0], s.ring[0] + 0.7))), cy = lerp(G.clk.btn.y, 540, E.io3(seg(t, s.ring[0], s.ring[0] + 0.7)));
      const R = lerp(18, G.ringR, ug) * (1 + 0.012 * Math.sin((t - s.ring[1]) * 2.2) * (1 - uw)) + (G.irisMax - G.ringR) * uw;
      WK.rc.setAttribute('cx', cx.toFixed(1)); WK.rc.setAttribute('cy', cy.toFixed(1)); WK.rc.setAttribute('r', R.toFixed(1));
      css(WK.rc, 'strokeWidth', (lerp(14, 9, ug) * (1 - 0.7 * uw)).toFixed(2)); css(WK.ring, 'opacity', (Math.min(1, seg(t, s.ring[0], s.ring[0] + 0.1)) * (1 - seg(t, w.open[0] + 0.5, w.open[1]))).toFixed(3));
    } else put(WK.ring, { hide: true });
    if (t < w.open[0] || t >= w.end + 0.6) { put(WK.el, { hide: true }); return 0; } put(WK.el, {});
    const uw = E.io3(seg(t, w.open[0], w.open[1])), R = lerp(G.ringR, G.irisMax, uw);
    css(WK.iris, 'clipPath', uw >= 1 ? 'none' : 'circle(' + R.toFixed(1) + 'px at 960px 540px)');
    const uf = E.in2(seg(t, w.field[0], w.field[1] + 0.2));                       // into the colour field
    put(WK.iris, { o: seg(t, w.open[0], w.open[0] + 0.25), s: lerp(1.08, 1, uw) * (1 + 0.1 * uf), b: 10 * uf });
    put(WK.cam, { s: 1 + 0.07 * E.io2(seg(t, w.open[1], w.field[0])) });          // a slow push toward Vertex
    put(WK.vx, { x: G.back.vx.x, y: G.back.vx.y });
    // the terminal: the answer went through, the tests run, they pass; the session is finished and Vertex says so
    const show = (el, a) => { const u = E.out3(seg(t, a, a + 0.3)); css(el, 'opacity', u.toFixed(3)); css(el, 'transform', 'translate(0px,' + (10 * (1 - u)).toFixed(2) + 'px)'); };
    show(WK.ln[0], w.open[1] + 0.1); show(WK.ln[1], w.run[0] - 0.1); show(WK.ln[2], w.passed); show(WK.ln[3], w.done);
    const ur = E.io2(seg(t, w.run[0], w.run[1])); css(WK.fill, 'width', (ur * 100).toFixed(2) + '%'); txt(WK.n, Math.round(42 * ur) + ' / 42');
    const ud = E.io2(seg(t, w.done, w.done + 0.4)), ci = E.out3(seg(t, w.open[1], w.open[1] + 0.4));
    put(WK.cap[0], { x: -40 * (1 - ci), o: ci * (1 - ud) }); put(WK.cap[1], { y: 14 * (1 - ud), o: ud });
    return uw;
  }
  const LS = { el: $('s-list'), field: $('fieldwipe'), fr: $('fring'), frl: $$('#fring line'), ph: $$('#ls-ph .ph'), pic: $$('#ls-pic .pic') };
  function list(t) {
    const w = T.back, L = T.list, its = L.items;
    if (t < w.field[0] || t >= T.end.white[1]) { put(LS.el, { hide: true }); put(LS.field, { hide: true }); put(LS.fr, { hide: true }); return 0; } put(LS.el, {}); put(LS.fr, {});
    const uf = E.io3(seg(t, w.field[0], w.field[1])), uw = E.io2(seg(t, T.end.white[0], T.end.white[1]));
    // the field wipes in from the left edge behind a leaning line of light (the colour's hand-over, once more)
    const SK = 320, X = -SK - 40 + (2080 + SK + 80) * uf;
    css(LS.field, 'clipPath', uf >= 1 ? 'none' : 'polygon(0px 0px, ' + (X + SK).toFixed(1) + 'px 0px, ' + X.toFixed(1) + 'px 1240px, 0px 1240px)');
    if (uf > 0 && uf < 1) { css(LS.fr, 'opacity', '1'); for (const l of LS.frl) { l.setAttribute('x1', (X + SK - 80).toFixed(1)); l.setAttribute('x2', (X - 80).toFixed(1)); } } else css(LS.fr, 'opacity', '0');
    const fb = E.io2(seg(t, w.field[1], w.field[1] + 1.5)); put(LS.field, { x: 30 * Math.sin(t * 0.5) * fb, y: 20 * Math.cos(t * 0.41) * fb, s: 1 + 0.02 * Math.sin(t * 0.33) * fb, o: 1 - uw });     // the field breathes
    its.forEach(([ts], i) => { const te = i + 1 < its.length ? its[i + 1][0] : L.end, ui = E.out4(seg(t, ts, ts + 0.16)), uo = E.in3(seg(t, te, te + 0.18));
      const on = t >= ts - 0.01 && t < te + 0.2; if (!on) { put(LS.ph[i], { hide: true }); put(LS.pic[i], { hide: true }); return; }
      put(LS.ph[i], { y: 70 * (1 - ui) - 70 * uo, o: ui * (1 - uo), b: 8 * (1 - ui) + 8 * uo });
      const pi = E.out4(seg(t, ts + 0.03, ts + 0.36)); put(LS.pic[i], { x: 160 * (1 - pi) - 160 * uo, y: 0, s: lerp(0.9, 1, pi), r: lerp(5, F.GEO.list.r[i], pi), o: pi * (1 - uo), b: 6 * (1 - pi) + 6 * uo }); });
    return Math.max(0, uf * (1 - uw));
  }
  const EN = { rule: $('en-rule'), el: $('s-end'), vx: $('en-vx'), dots: $$('#en-dots i'), mark: $('en-mark'), line: $('en-line'), small: $('en-small') };
  function end(t) {
    const e = T.end, G = F.GEO.end; if (t < e.gather[0]) { put(EN.el, { hide: true }); return; } put(EN.el, {});
    // Vertex pops in over the wordmark; its five colours fly in and settle in a row at its feet; each answers the rule with a small lift
    const uv = seg(t, e.gather[0] + 0.12, e.gather[1]); put(EN.vx, { x: G.vx.x, y: G.vx.y + 46 * (1 - E.out4(uv)), s: Math.max(0.001, E.back(uv, 1.5)), o: Math.min(1, uv * 3) });
    EN.dots.forEach((el, i) => { const st = G.from[i], to = G.to[i], u = E.io3(seg(t, e.gather[0] + i * 0.05, e.gather[1] + 0.1 + i * 0.05));
      const x = lerp(st.x, to.x, u), y = lerp(st.y, to.y, u), lt = e.rule[0] + (e.rule[1] - e.rule[0]) * (0.5 + (i - 2) / 6), lift = Math.sin(Math.PI * seg(t, lt, lt + 0.35)) * 12;
      put(el, { x: x - G.dot / 2, y: y - G.dot / 2 - lift, s: lerp(st.s, 1, u), o: Math.min(1, seg(t, e.gather[0], e.gather[0] + 0.12)) }); });
    const ur = E.io3(seg(t, e.rule[0], e.rule[1])); css(EN.rule, 'transform', 'scaleX(' + ur.toFixed(4) + ')'); css(EN.rule, 'opacity', ur > 0 ? '1' : '0');
    const um = E.out4(seg(t, e.mark[0] + 0.18, e.mark[1] + 0.55)); css(EN.mark, 'letterSpacing', lerp(-0.1, G.ls, um).toFixed(4) + 'em'); css(EN.mark, 'textIndent', lerp(-0.1, G.ls, um).toFixed(4) + 'em');
    put(EN.mark, { s: lerp(0.86, 1, um), o: E.out2(seg(t, e.mark[0] + 0.18, e.mark[0] + 0.45)), b: 10 * (1 - E.out3(seg(t, e.mark[0] + 0.18, e.mark[0] + 0.6))) });
    const ul = E.out3(seg(t, e.line, e.line + 0.5)); put(EN.line, { y: 18 * (1 - ul), o: ul, b: 6 * (1 - ul) });
    const us = E.out3(seg(t, e.small, e.small + 0.5)); put(EN.small, { y: 10 * (1 - us), o: us });
  }
  // ---------------------------------------------------------------- the frame
  const camEl = $('cam'), lab = $('label');
  let lastT = 0;
  function draw(t) {
    lastT = t;
    // the camera: drift (it settles for the end card), and the push onto the sessions card
    const d0 = drift(t), dk = 1 - E.io2(seg(t, T.end.line, T.end.line + 1.2)), d = { x: d0.x * dk, y: d0.y * dk, r: d0.r * dk, s: 1 + (d0.s - 1) * dk }, bp = T.ses, up = E.io3(seg(t, bp.push[0], bp.push[1])) * (1 - E.io3(seg(t, bp.out[0], bp.out[1] + 0.2)));
    const P = F.GEO.ses.pushTo, ps = 1 + 0.07 * up, tx = (960 - P.x) * up * 0.06, ty = (540 - P.y) * up * 0.04;
    put(camEl, { x: d.x + tx, y: d.y + ty, s: d.s * ps, r: d.r });
    SL.forEach(sl => { sl.used = false; });
    hook(t); one(t); chr(t); ses(t); meet(t); colour(t); need(t); click(t);
    ringAndBack(t); const fld = list(t); end(t);
    SL.forEach(sl => { if (!sl.used) put(sl.el, { hide: true }); });
    // the background: the hook a little stronger; rose while a session waits for you; the colour field for the list
    const rose = E.io2(seg(t, T.need.key, T.need.key + 0.5)) * (1 - E.io2(seg(t, T.clk.press, T.clk.press + 0.5)));
    glow(t, fld, t < T.hook.clear[1] ? 1.25 : 1, rose);
    const pt = pointerAt(t); if (pt) put(cur, { x: pt.x - F.CUR.tipX, y: pt.y - F.CUR.tipY, s: pt.s, r: pt.r }); else put(cur, { x: -400, y: -400 });
    ripples(t);
    lab.className = 'tag' + (fld > 0.5 ? ' fl' : '');                                // the label, on every frame; its look follows the ground
  }
  const drv = { _t: 0 }; Object.defineProperty(drv, 't', { get() { return this._t; }, set(v) { this._t = v; draw(v); } });
  window.__promoDriver = drv; window.__promoDraw = draw;
  window.addEventListener('hf-seek', e => { if (e && e.detail && typeof e.detail.time === 'number') draw(e.detail.time); });
  if (document.fonts && document.fonts.load && F.FONTS.length) Promise.all(F.FONTS.map(f => document.fonts.load(f))).then(() => { mc = {}; draw(lastT); }, () => draw(lastT));
  draw(0);
})();
