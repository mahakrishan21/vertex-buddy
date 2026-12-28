// Directed narration: each line is performed as a few phrases, each with its own pace, loudness and the pause before it,
// then joined into one file per line. This is how pauses and emphasis are set with the local voice.
// usage: node audio/direct.mjs launch4     (reads video/scripts/narration-<film>.json, writes assets/audio/voice/<film>/)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const VIDEO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), film = process.argv[2] || 'launch4';
const spec = JSON.parse(fs.readFileSync(path.join(VIDEO, 'scripts', `narration-${film}.json`), 'utf8')), out = path.join(VIDEO, 'assets/audio/voice', film), tmp = path.join(out, '.parts');
fs.mkdirSync(tmp, { recursive: true });
const hf = path.join(VIDEO, 'source/bin/hf'), FF = path.join(VIDEO, 'source/node_modules/ffmpeg-static/ffmpeg'), FP = path.join(VIDEO, 'source/node_modules/ffprobe-static/bin/darwin/arm64/ffprobe');
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8' }); if (r.status !== 0) throw new Error(cmd + ' ' + args.join(' ') + '\n' + r.stderr); return r.stdout; };
const manifest = { film, voice: spec.voice, engine: 'Kokoro-82M (local, via hyperframes tts), performed phrase by phrase', lines: [] };
for (const l of spec.lines) { const ins = [], fl = []; let n = 0;
  l.parts.forEach((p, i) => { const f = path.join(tmp, `${l.id}-${i}.wav`);
    const j = JSON.parse(run(hf, ['tts', p.text, '-o', f, '-v', spec.voice, '-s', String(p.speed ?? spec.speed ?? 1), '--json']).trim().split('\n').pop()); if (!j.ok) throw new Error(l.id + ' part ' + i);
    if (p.gap) { ins.push('-f', 'lavfi', '-t', String(p.gap), '-i', 'anullsrc=r=24000:cl=mono'); fl.push(`[${n}:a]aformat=sample_rates=24000:channel_layouts=mono[s${n}]`); n++; }
    ins.push('-i', f); fl.push(`[${n}:a]aformat=sample_rates=24000:channel_layouts=mono,volume=${p.gain ?? 1}[s${n}]`); n++; });
  const file = path.join(out, l.id + '.wav');
  run(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...ins, '-filter_complex', fl.join(';') + ';' + Array.from({ length: n }, (_, i) => `[s${i}]`).join('') + `concat=n=${n}:v=0:a=1[o]`, '-map', '[o]', '-ar', '24000', file]);
  const d = +(+run(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])).toFixed(3);
  manifest.lines.push({ id: l.id, text: l.parts.map(p => p.text).join(' '), file: path.relative(VIDEO, file), duration: d }); console.log(l.id, d.toFixed(2) + ' s', l.parts.map(p => p.text).join(' | ')); }
fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
