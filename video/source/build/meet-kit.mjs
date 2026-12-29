// "Meet Vertex" (2026-12-15): the words, times and colours of the film, shared by the builder (build/meet.mjs, both sizes) and,
// through storyboard/timeline-meet.json, the score (audio/score_meet.py).
// The motion grammar is studied from Google's "Introducing Google Vids" film (frames in docs/frames/references/; nothing of
// theirs is used): sentences type out large with a caret and a key word in a gradient, then shrink into a headline; the camera
// pushes into one small thing and the pointer taps it; colour bursts sweep across the cuts; calm holds, then bursts of fast swaps.
// Seconds of film time. The music is 120 BPM in bars of 2 s, so cuts and hits sit on whole and half seconds.
export const FPS = 30;
export const LABEL = 'An independent project. Not made by Anthropic.';
export const REPO = 'github.com/mahakrishan21/vertex-buddy';
export const TAG = 'Claude does the work. Vertex keeps you in the loop.';
export const HONEST = 'Vertex is recorded from the app. The windows are drawn.';
export const COL = { stage: '#FFFFFF', floor: '#EDEFF2', ink: '#111317', ink2: '#4A4F57', ink3: '#767C86', night: '#0D1020' };
// the app's status colours, a deeper tone for type on white, and a gradient for highlighted words
export const STATES = [
  { k: 'asleep', c: '#A9A4F0', d: '#8079E0', g: ['#8E86F0', '#B79CF5'], name: 'Asleep' },
  { k: 'idle', c: '#45D4E8', d: '#0A8DA5', g: ['#0A6FC0', '#0A8EAE'], name: 'Idle' },
  { k: 'working', c: '#48D97F', d: '#169C50', g: ['#139A55', '#2CC08A'], name: 'Working' },
  { k: 'done', c: '#FFC83D', d: '#C68500', g: ['#D27A00', '#E7A500'], name: 'Finished' },
  { k: 'needsYou', c: '#FF5F87', d: '#F23D72', g: ['#D3155A', '#E0414F'], name: 'Needs you' },
];
export const CAST = [['cloud', 'Cloud'], ['pixel', 'Pixel'], ['robo', 'Robo'], ['cozy', 'Cozy']];
export const BEHAVIOURS = ['idle', 'working', 'thinking', 'walking', 'following', 'watching', 'sleeping', 'happy', 'curious'];
export const FACES = ['neutral', 'happy', 'excited', 'curious', 'confused', 'focused', 'playful', 'pondering', 'sleepy', 'sneaky', 'surprised', 'worried'];
export const BEAT = { bpm: 120, t0: 0 };
export const SLOT = ['lookout', 'status light', 'desk buddy', 'Claude Code buddy'];
export const T = {
  END: 52,
  // "Meet your [Vertex] ___": the last word changes on the beat; then the pointer taps the chip and a colour burst opens the film
  hook: { slot: [0, 0.4, 0.8, 1.2], out: 3.4, cur: [2.7, 3.3], press: 3.5, zoom: [3.35, 3.8], burst: [3.6, 4.4], cut: 4.0 },
  // a sleeping Vertex; the pointer taps it; "Hello, Vertex." types out (take wake: the tap is at 1.6 s of the take)
  wake: { t0: 4.0, cur: [4.7, 5.35], tap: 5.6, type: 6.0, out: [7.8, 8.0] },
  // a sentence types out large, flies up to be the headline, the display rises under it; windows; one goes full screen
  desk: { t0: 8.0, type: 8.1, fly: [9.6, 10.25], dsp: [9.75, 10.55], drop: 10.55, wins: [10.25, 10.45, 10.65], line1Out: 11.9, line2: 12.1, web: 11.0, full: [12.6, 13.2], out: [13.75, 14.0] },
  // one Vertex, four states; each colour floods out from it; then all five
  col: { t0: 14.0, states: [14.0, 15.5, 17.0, 18.5], line: 20.0, lineIn: [20.0, 20.7], out: [23.7, 24.0] },
  // the music stops; the bubble; the camera moves in on the session that needs you; the pointer clicks it
  need: { t0: 24.0, bub: 24.25, type: 24.4, zoom: [25.7, 26.6], cur: [26.4, 27.15], press: 27.5, cut: 28.0 },
  // the session's window tilts up to you; the tests run and pass
  jump: { t0: 28.0, run: [28.9, 30.2], out: [31.7, 32.0] },
  // a sweep of colour; the four characters arrive one a beat
  cast: { t0: 32.0, sweep: [31.6, 32.4], in: [32.0, 32.25, 32.5, 32.75], hop: 35.6, out: [37.7, 38.0] },
  // fast: twelve faces, nine behaviours; then two plain facts on a dark ground
  facts: { t0: 38.0, faces: [38.0, 40.0], nine: [40.0, 42.0], hooks: [42.0, 43.5], sent: [43.5, 45.0] },
  // the pointer pats it; the name types out
  end: { t0: 45.0, cur: [45.15, 45.7], pat: 45.8, mark: 46.5, line: 47.15, small: 47.6 },
};
// typed lines: [id, text, chars a second, start]. A word in [brackets] is highlighted.
export const TYPED = [
  ['hello', 'Hello, [Vertex].', 22, T.wake.type],
  ['desk1', 'It lives on your [desktop].', 20, T.desk.type],
  ['need', 'It [won’t] let you miss it.', 26, T.need.type],
  ['mark', 'Vertex Buddy', 20, T.end.mark],
];
// headlines that rise in whole: [id, words, words after them (grey), from, to, highlighted words]
export const HEADS = [
  ['desk2', 'Always on top.', '', T.desk.line2, T.desk.out[0], 'on top'],
  ['col', 'Five colours.', 'Each one means something.', 20.6, 23.7, 'means something'],
  ['jump', 'One click.', 'You’re there.', 28.4, 31.7, 'there'],
  ['cast', 'Four characters.', 'One buddy.', 33.4, 37.7, 'One buddy'],
  ['faces', 'Twelve faces.', '', 38.1, 39.8, ''],
  ['nine', 'Nine behaviours.', '', 40.1, 41.8, ''],
];
export const plain = s => s.replace(/[[\]]/g, '');
export const typedDone = id => { const [, s, cps, t0] = TYPED.find(x => x[0] === id); return t0 + plain(s).length / cps; };
/** the reading rule: every sentence is complete on screen for at least 0.5 s + 0.3 s a word. [id, text, complete from, gone at] */
export function sentences() {
  const S = [['hook', 'Meet your ' + SLOT[SLOT.length - 1], T.hook.slot[SLOT.length - 1] + 0.2, T.hook.out]];
  S.push(['hello', 'Hello, Vertex.', typedDone('hello'), T.wake.out[0]], ['desk1', 'It lives on your desktop.', typedDone('desk1'), T.desk.line1Out], ['need', 'It won’t let you miss it.', typedDone('need'), 27.75]);
  for (const [id, a, b, from, to] of HEADS) S.push([id, (a + ' ' + b).trim(), from + 0.25, to]);
  T.col.states.forEach((t, i) => S.push(['state-' + STATES[i + 1].k, STATES[i + 1].name, t + 0.2, i < 3 ? T.col.states[i + 1] : T.col.line]));
  S.push(['hooks', 'No hooks.', T.facts.hooks[0] + 0.1, T.facts.hooks[1]], ['sent', 'Nothing sent anywhere.', T.facts.sent[0] + 0.1, T.facts.sent[1]]);
  S.push(['end', 'Vertex Buddy ' + TAG, T.end.line + 0.4, T.END]);
  return S;
}
/** the cue list the score follows */
export function cues() {
  const c = [], add = (type, id, t, extra) => c.push({ type, id, t: +t.toFixed(3), ...(extra || {}) });
  T.hook.slot.slice(1).forEach((t, i) => add('slot', 'slot-' + (i + 1), t));
  add('tap', 'chip-tap', T.hook.press); add('burst', 'burst-open', T.hook.burst[0]);
  add('tap', 'wake-tap', T.wake.tap);
  for (const [id, s, cps, t0] of TYPED) add('type', 'type-' + id, t0, { n: plain(s).length, cps });
  add('word', 'hello', T.wake.type);
  add('fly', 'desk-fly', T.desk.fly[0]); add('slide', 'display-in', T.desk.dsp[0]); add('drop', 'drop', T.desk.drop);
  T.desk.wins.forEach((t, i) => add('pop', 'win-' + i, t)); add('slide', 'window-over', T.desk.web); add('slide', 'full-screen', T.desk.full[0]);
  T.col.states.forEach((t, i) => add('state', 'state-' + STATES[i + 1].k, t)); add('line', 'five', T.col.line);
  add('pop', 'bubble', T.need.bub); add('push', 'need-zoom', T.need.zoom[0]); add('tap', 'click', T.need.press); add('jump', 'window', T.jump.t0);
  add('burst', 'cast-sweep', T.cast.sweep[0]);
  T.cast.in.forEach((t, i) => add('slide', 'cast-' + CAST[i][0], t)); add('hop', 'cast-hop', T.cast.hop);
  add('cut', 'faces', T.facts.faces[0]); add('cut', 'nine', T.facts.nine[0]); add('card', 'hooks', T.facts.hooks[0]); add('card', 'sent', T.facts.sent[0]);
  add('tap', 'pat', T.end.pat); add('resolve', 'name', T.end.mark); add('end', 'end', T.END);
  return c.sort((a, b) => a.t - b.t);
}
