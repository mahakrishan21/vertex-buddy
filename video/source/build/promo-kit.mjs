// Vertex Buddy promo (2026-12-15): the film's words, times, colours and cue list.
// Made the way the FORMA launch film was made (FORMA/video/source/build/launch-kit.mjs): every word becomes the thing it
// names. The times are that film's own grid, so the same score engine (audio/score_promo.py) follows this cue list.
// Shared by the builder (build/promo.mjs) and, through storyboard/timeline-promo.json, the score. Seconds of film time.
export const W = 1920, H = 1080, FPS = 30;
export const LABEL = 'An independent project. Not made by Anthropic.';   // on every frame
export const REPO = 'github.com/mahakrishan21/vertex-buddy';
export const TAG = ['Claude does the work.', 'Vertex keeps you in the loop.'];
export const COL = { base: '#F6F7F2', paper: '#FFFFFF', ink: '#15181C', ink2: '#454A50', ink3: '#5F656C' };
// the key word's colour: Vertex green running to blue (the film's one gradient); the waiting word is pink to violet
export const GRAD = ['#0FAF62', '#0A8BE0'], PINK = ['#FF4F7E', '#A35CFF'];
export const HONEST = 'Vertex is recorded from the app. The windows are drawn. The voice is synthetic.';
export const NAMES = ['Idle', 'Working', 'Thinking', 'Walking', 'Following', 'Watching', 'Sleeping', 'Happy', 'Curious'];   // the nine behaviours (README)
export const CAST = [['cloud', 'Cloud'], ['pixel', 'Pixel'], ['robo', 'Robo'], ['cozy', 'Cozy']];                        // the four characters (README)
// the app's own status colours (Frame.swift, Mood) and their labels (Behavior.swift)
export const STATES = [['asleep', '#A9A4F0', 'Asleep'], ['idle', '#45D4E8', 'Idle'], ['working', '#48D97F', 'Working'], ['done', '#FFC83D', 'Finished'], ['needsYou', '#FF5F87', 'Needs you']];
// ---- the hook: the places you keep checking while Claude works
export const HOOK = [
  { id: 'terminal', art: 'the', word: 'terminal', g: ['#2457F5', '#7B4DFF'] },
  { id: 'editor', art: 'the', word: 'editor', g: ['#FF8A3D', '#F0476E'] },
  { id: 'build', art: 'the', word: 'build', g: ['#A855F7', '#EC4899'] },
  { id: 'tests', art: 'the', word: 'tests', g: ['#10B981', '#0EA5E9'] },
  { id: 'tab', art: 'the', word: 'other tab', g: ['#F59E0B', '#F2643A'] },
  { id: 'logs', art: 'the', word: 'logs', g: ['#0EA5E9', '#2457F5'] },
  { id: 'again', art: 'the', word: 'terminal again', g: ['#F43F5E', '#8B5CF6'] },
];
// ---- times: the FORMA launch film's grid. 120 BPM from the press (7.30), 120 BPM from the burst (24.75), 100 BPM for the list.
export const BEAT = [{ t0: 7.30, bpm: 120, until: 22.0 }, { t0: 24.75, bpm: 120, until: 51.45 }, { t0: 66.95, bpm: 100, until: 73.25 }];
export const T = {
  END: 80.3,   // the launch film's 78.3 s, with the end card held two seconds longer
  hook: { type0: 0.22, cps: 24, line1: 'You keep checking', swaps: [0.95, 1.50, 2.00, 2.45, 2.85, 3.20, 3.50, 3.76, 3.98, 4.18, 4.36, 4.52, 4.66, 4.78], stop: 4.90, clear: [4.98, 5.20] },
  one: { in: 5.40, btn: [6.0, 6.45], cur: [6.30, 6.95], hover: 6.85, press: 7.30, up: 7.40, out: [7.40, 7.82] },
  chr: { type0: 7.85, key: 9.65, clear: [9.80, 10.10], move: [9.95, 10.55], cards: [10.30, 11.10], cur: [11.15, 11.85], hover: 11.75, press: 12.30, up: 12.40, pick: [12.50, 13.25], out: [13.8, 14.25] },
  ses: { type0: 14.30, key: 16.90, clear: [17.05, 17.35], move: [17.10, 17.70], card: [17.20, 17.95], rows: [17.80, 18.30, 18.80, 19.30, 19.80], chip: 18.0, push: [20.35, 21.05], out: [21.45, 22.05] },
  meet: { type0: 22.05, key: 24.0, clear: [24.15, 24.45], grow: [24.2, 24.65], burst: 24.75, row: [25.4, 26.05], names: 25.9, panel: [28.75, 29.55], fly: [29.25, 30.1], out: [31.4, 31.95] },
  col: { type0: 32.05, key: 33.6, clear: [33.75, 34.0], line: [34.25, 35.05], wordOut: [34.65, 35.05], w1: [34.75, 38.45], w2: [38.25, 41.95], w3: [41.75, 44.85], out: [44.35, 44.8] },
  need: { type0: 44.85, key: 47.30, clear: [47.45, 47.75], move: [47.5, 48.1], panel: [48.25, 49.0], bub: 48.45, card: 48.2, bar: [49.25, 50.40], out: [50.72, 51.08] },
  clk: { type0: 51.10, key: 52.70, clear: [52.85, 53.10], card: [52.95, 53.55], cur: [53.30, 53.95], hover: 53.85, press: 54.30, up: 54.40, ring: [54.32, 55.15], out: [54.50, 55.0] },
  back: { type0: 55.15, key: 57.30, clear: [57.45, 57.70], open: [58.0, 59.05], run: [59.5, 62.9], passed: 63.0, done: 63.3, end: 66.85, field: [66.45, 66.95] },
  list: { items: [[66.95, 'four characters', 'cast'], [68.15, 'nine behaviours', 'nine'], [69.35, 'twelve faces', 'faces'], [70.55, 'no hooks', 'hooks'], [71.75, 'nothing sent anywhere', 'sent']], end: 73.25 },
  end: { white: [73.25, 73.75], gather: [73.40, 74.25], mark: [74.10, 74.55], rule: [74.55, 75.25], line: 74.90, small: 74.60 },
};
// voice: line id -> start (the six lines of scripts/voiceover-promo.json)
export const VOICE = { 'v1-check': 5.62, 'v2-reads': 17.30, 'v3-buddy': 25.60, 'v4-miss': 47.45, 'v5-back': 59.30, 'v6-name': 74.35 };
// the typed sentences: text, the key word (character range), its size
export const SENT = {
  chr: { text: 'Which character?', k: [6, 15], size: 104 },
  ses: { text: 'It reads your sessions', k: [14, 22], size: 104 },
  meet: { text: 'Meet Vertex', k: [5, 11], size: 104 },
  col: { text: 'Its colour', k: [4, 10], size: 104 },
  need: { text: 'When one needs you', k: [9, 18], size: 104, g: PINK },
  clk: { text: 'One click', k: [4, 9], size: 104 },
  back: { text: 'You’re back in', k: [7, 14], size: 104 },
};
/** the reading rule: every on-screen sentence is complete and in frame for at least 0.5 s + 0.3 s a word. [id, text, complete from, gone at] */
export function sentences() {
  const S = [];
  S.push(['hook', T.hook.line1 + ' ' + HOOK[0].art + ' ' + HOOK[0].word, T.hook.swaps[0] + 0.12, T.hook.stop]);
  S.push(['one', 'One buddy.', T.one.in + 0.3, T.one.out[0] + 0.15]);
  for (const k of Object.keys(SENT)) S.push([k, SENT[k].text, T[k].type0 + SENT[k].text.length / 24, T[k].clear[0]]);
  T.list.items.forEach(([t, w], i) => S.push(['list-' + (i + 1), w, t + 0.12, i < T.list.items.length - 1 ? T.list.items[i + 1][0] + 0.06 : T.list.end + 0.06]));
  S.push(['need-card', 'Reminds you every 5 minutes', T.need.card + 0.5, T.need.out[0]]); S.push(['ses-chip', 'checked once a second', T.ses.chip + 0.45, T.ses.out[0]]);
  [['Working', T.col.w1], ['Finished', T.col.w2], ['Needs you', T.col.w3]].forEach(([w, x]) => S.push(['world-' + w, w, x[0] + 0.6, x[1]]));
  S.push(['end-tag', TAG.join(' '), T.end.line + 0.5, T.END]);
  return S;
}
/** the cue list the score follows (storyboard/timeline-promo.json). The ids the score looks up keep the launch film's names. */
export function cues(voice) {
  const c = [], add = (type, id, t, extra) => c.push({ type, id, t: +t.toFixed(3), ...(extra || {}) });
  const ty = (k, id) => add('type', id, T[k].type0, { dur: +(SENT[k].text.length / 24).toFixed(3) });
  T.hook.swaps.forEach((t, i) => add('tick', 'swap' + (i + 1), t, { word: HOOK[i % HOOK.length].id }));
  add('stop', 'dead-stop', T.hook.stop); add('hit', 'press-brief', T.one.press);
  ty('chr', 'type-res'); add('key', 'key-res', T.chr.key); add('whoosh', 'cards', T.chr.cards[0]); add('click', 'pick-cozy', T.chr.press);
  ty('ses', 'type-brief'); add('key', 'key-brief', T.ses.key); T.ses.rows.forEach((t, i) => add('land', 'row' + (i + 1), t + 0.42));
  ty('meet', 'type-team'); add('key', 'key-team', T.meet.key); add('burst', 'team-burst', T.meet.burst);
  add('beat', 'team-beat', T.meet.burst, { dur: +(T.col.out[1] - T.meet.burst).toFixed(3) });
  STATES.forEach((s, i) => add('land', 'name' + (i + 1), T.meet.names + i * 0.12)); add('whoosh', 'board-up', T.meet.panel[0]);
  ty('col', 'type-draw'); add('key', 'key-draw', T.col.key); add('pen', 'pen-line', T.col.line[0], { dur: +(T.col.line[1] - T.col.line[0]).toFixed(3) }); add('swish', 'to-working', T.col.w1[0]); add('swish', 'to-finished', T.col.w2[0]); add('swish', 'to-needs', T.col.w3[0]);
  ty('need', 'type-cost'); add('key', 'key-cost', T.need.key); add('rise', 'bubble-up', T.need.panel[0]); add('fill', 'remind', T.need.bar[0], { dur: +(T.need.bar[1] - T.need.bar[0]).toFixed(3) });
  ty('clk', 'type-sign'); add('key', 'key-sign', T.clk.key); add('hold', 'held-note', T.clk.key, { dur: +(T.clk.press - T.clk.key).toFixed(3) }); add('press', 'press-approve', T.clk.press); add('ring', 'ring', T.clk.ring[0]);
  ty('back', 'type-walk'); add('key', 'key-walk', T.back.key); add('open', 'walk-open', T.back.open[0]); add('field', 'colour-field', T.back.field[0]);
  T.list.items.forEach(([t, w], i) => add('swap', 'list' + (i + 1), t, { text: w }));
  add('resolve', 'resolve', T.end.mark[0]); add('end', 'end', T.END);
  if (voice) for (const l of voice.lines) add('voice', l.id, VOICE[l.id], { dur: l.duration, text: l.text });
  return c.sort((a, b) => a.t - b.t);
}
