// "Hello, Vertex" (2026-12-15): the film's words, times and colours.
// A product film on a white stage: Vertex is the product, and the pointer plays with it the way hands do in a product film
// (it wakes it, picks it up, puts it on a desktop, clicks it, pats it). Very few words. The grammar is borrowed from Apple's and
// Google's product films (video/docs/frames/references/vertex-reference-board-apple-google.jpg); nothing of theirs is used.
// Shared by the builder (build/hello.mjs) and, through storyboard/timeline-hello.json, the score (audio/score_hello.py).
// Seconds of film time. The music is 120 BPM in bars of 2 s from 4.0, so cuts and hits sit on whole and half seconds.
export const W = 1920, H = 1080, FPS = 30;
export const LABEL = 'An independent project. Not made by Anthropic.';   // on every frame
export const REPO = 'github.com/mahakrishan21/vertex-buddy';
export const TAG = 'Claude does the work. Vertex keeps you in the loop.';
export const HONEST = 'Vertex is recorded from the app. The windows are drawn.';
export const COL = { stage: '#FFFFFF', floor: '#EDEFF2', ink: '#111317', ink2: '#4A4F57', ink3: '#8A9099' };
// the app's own status colours (Frame.swift, Mood) and a deeper tone of each for type on white (each at least 3:1 against the stage)
export const STATES = [
  { k: 'asleep', c: '#A9A4F0', d: '#8079E0', name: 'Asleep' },
  { k: 'idle', c: '#45D4E8', d: '#0E9DB6', name: 'Idle' },
  { k: 'working', c: '#48D97F', d: '#169C50', name: 'Working' },
  { k: 'done', c: '#FFC83D', d: '#C68500', name: 'Finished' },
  { k: 'needsYou', c: '#FF5F87', d: '#F23D72', name: 'Needs you' },
];
export const CAST = [['cloud', 'Cloud'], ['pixel', 'Pixel'], ['robo', 'Robo'], ['cozy', 'Cozy']];                                   // the four characters (README)
export const BEHAVIOURS = ['idle', 'working', 'thinking', 'walking', 'following', 'watching', 'sleeping', 'happy', 'curious'];       // the nine behaviours (README)
export const FACES = ['neutral', 'happy', 'excited', 'curious', 'confused', 'focused', 'playful', 'pondering', 'sleepy', 'sneaky', 'surprised', 'worried'];
export const BEAT = { bpm: 120, t0: 0 };
export const T = {
  END: 52,
  // the pointer taps a sleeping Vertex; it wakes; "Hello, Vertex."
  wake: { t0: 0, cur: [0.5, 1.35], tap: 1.6, word: 2.3, out: [3.9, 4.0] },
  // the pointer picks it up, a display slides in, the pointer puts it in the corner of the desktop; then the camera moves closer and
  // windows come and go over it: one continuous shot (the take: held 0.45 to 2.3 s, then idle, then watching)
  desk: { t0: 4.0, cur: [4.0, 4.4], grab: 4.45, lift: [4.45, 4.95], dsp: [4.9, 5.75], move: [5.0, 6.2], drop: 6.3, push: [7.9, 8.8], win2: [9.6, 10.2], full: [11.4, 12.0], out: [13.7, 14.0] },
  // the colours: one Vertex, four states, a giant word behind it; then all five in a row
  col: { t0: 14.0, states: [14.0, 15.5, 17.0, 18.5], line: 20.0, lineIn: [20.0, 20.7], out: [23.7, 24.0] },
  // one needs you: the app's bubble over its head; the pointer clicks it
  need: { t0: 24.0, bub: 24.25, cur: [26.4, 27.15], press: 27.5, cut: 28.0 },
  // the session's window comes to you
  jump: { t0: 28.0, run: [28.5, 30.0], out: [31.7, 32.0] },
  // the four characters slide in like products on a table
  cast: { t0: 32.0, in: [32.0, 32.25, 32.5, 32.75], hop: 35.6, out: [37.7, 38.0] },
  // quick facts
  facts: { t0: 38.0, faces: [38.0, 40.0], nine: [40.0, 42.0], hooks: [42.0, 43.5], sent: [43.5, 45.0] },
  // the end: the pointer pats it; the name
  end: { t0: 45.0, cur: [45.15, 45.7], pat: 45.8, mark: 46.5, line: 47.1, small: 47.5 },
};
// captions: the few words on screen. [id, words (ink), words after them (grey), from, to]. Each fades over 0.2 s after `to`,
// so `to` is at least 0.2 s before the next cut.
export const CAPS = [
  ['desk1', 'Lives on your desktop.', '', 6.5, 8.6],
  ['desk2', 'Above every app.', 'Even full screen.', 9.2, 13.6],
  ['col', 'Five colours.', 'Each one means something.', 20.6, 23.7],
  ['need', 'It won’t let you miss it.', '', 25.0, 27.75],
  ['jump', 'One click.', 'You’re there.', 28.4, 31.7],
  ['cast', 'Four characters.', 'One buddy.', 33.4, 37.7],
  ['faces', 'Twelve faces.', '', 38.1, 39.8],
  ['nine', 'Nine behaviours.', '', 40.1, 41.8],
];
/** the reading rule: every sentence is complete on screen for at least 0.5 s + 0.3 s a word. [id, text, complete from, gone at] */
export function sentences() {
  const S = [['hello', 'Hello, Vertex.', T.wake.word + 0.35, T.wake.out[0]]];
  for (const [id, a, b, from, to] of CAPS) S.push([id, (a + ' ' + b).trim(), from + 0.35, to]);
  T.col.states.forEach((t, i) => S.push(['state-' + STATES[i + 1].k, STATES[i + 1].name, t + 0.2, i < 3 ? T.col.states[i + 1] : T.col.line]));
  S.push(['hooks', 'No hooks.', T.facts.hooks[0] + 0.1, T.facts.hooks[1]], ['sent', 'Nothing sent anywhere.', T.facts.sent[0] + 0.1, T.facts.sent[1]]);   // these two cut in, whole, on a hit
  S.push(['end', 'Vertex Buddy ' + TAG, T.end.line + 0.4, T.END]);
  return S;
}
/** the cue list the score follows (storyboard/timeline-hello.json) */
export function cues() {
  const c = [], add = (type, id, t, extra) => c.push({ type, id, t: +t.toFixed(3), ...(extra || {}) });
  add('tap', 'wake-tap', T.wake.tap); add('word', 'hello', T.wake.word);
  add('grab', 'grab', T.desk.grab); add('slide', 'display-in', T.desk.dsp[0]); add('drop', 'drop', T.desk.drop); add('push', 'closer', T.desk.push[0]);
  add('slide', 'window-over', T.desk.win2[0]); add('slide', 'full-screen', T.desk.full[0]);
  T.col.states.forEach((t, i) => add('state', 'state-' + STATES[i + 1].k, t)); add('line', 'five', T.col.line);
  add('pop', 'bubble', T.need.bub); add('tap', 'click', T.need.press); add('jump', 'window', T.jump.t0);
  T.cast.in.forEach((t, i) => add('slide', 'cast-' + CAST[i][0], t)); add('hop', 'cast-hop', T.cast.hop);
  add('cut', 'faces', T.facts.faces[0]); add('cut', 'nine', T.facts.nine[0]); add('card', 'hooks', T.facts.hooks[0]); add('card', 'sent', T.facts.sent[0]);
  add('tap', 'pat', T.end.pat); add('resolve', 'name', T.end.mark); add('end', 'end', T.END);
  return c.sort((a, b) => a.t - b.t);
}
