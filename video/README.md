# Vertex Buddy launch films

| Film | File | Size | Length | Status |
|---|---|---|---|---|
| **Meet Vertex (both sizes)** | `renders/vertex-buddy-meet-1920x1080.mp4`, `renders/vertex-buddy-meet-reel-1080x1920.mp4` | 1920 × 1080 and 1080 × 1920, 30 fps | 52.0 s | Newest. Made 2026-12-15 after the user asked for more creative, softer motion like Google's "Introducing Google Vids" film (studied at three frames a second; nothing of it is used). The same product story as Hello, Vertex, in that grammar: sentences type out large with a caret and a key word in a gradient, then fly up to become the headline; headlines rise word by word with a marker sweeping behind the key words; the opening word changes on the beat; the camera pushes into one chip and into the session that needs you, and the pointer taps them with rings; colour bursts sweep across two cuts; each status colour floods out from Vertex; the terminal tilts up from 3D; a dark ground for the two plain facts. Behind every scene a moving ground (added the same day after the user said the white background was too plain): one canvas with drifting colour light in each scene's colours, two silk ribbons flowing across the lower frame and a fine dot grid that drifts while a shimmer passes through it, following the camera at a third of its zoom; the colour floods are a little see-through so it shows there too, and the two facts get a dark version. Slow where a sentence is read, fast where things swap. Words, times, colours: `source/build/meet-kit.mjs`; one builder for both sizes `source/build/meet.mjs` (`bin/make build meet` / `meet-reel`); runtime `source/build/meet-runtime.js`; score `source/audio/score_meet.py` (v2 the same day, after the user asked for music that is "energetic and modern": electro-pop on the same 120 BPM grid, a punchy four-on-the-floor kick, snare and clap, sixteenth hats, an off-beat bass, wide detuned chords that pump against the kick, filter sweeps, snare rolls into the drops and an impact on each; the quiet "needs you" breakdown kept; a key for every typed letter and air for bursts and camera moves as before); one mix for both sizes. Footage: hello's takes. Checked: the checker passes with no errors for both; the Reel passes Instagram's safe-area test at 130 moments; about 110 frames looked at during the build and 22 from each finished file (`docs/frames/meet/`, `docs/frames/meet-reel/`); −15.0 LUFS, peak −2.6 dBFS. Not watched in motion or listened to. |
| **Hello, Vertex, for Instagram Reels** | `renders/vertex-buddy-hello-reel-1080x1920.mp4` | 1080 × 1920, 30 fps | 52.0 s | Newest. Made 2026-12-15 from "Hello, Vertex": the same cut, times, footage and sound, composed again for a phone held upright (it is not a crop of the landscape film). Every word sits inside Instagram's clear area (269 to 1248 px from the top, 65 px from each side) and inside the 4:5 crop the feed shows; a Vertex may stand a little lower, and the floor under that is empty on purpose, because the app draws its caption and buttons there. The headline of each shot is at the top with the product under it; rows became grids (3 + 2, 2 × 2, 3 × 3); type is about 1.3 times larger. One line is new, on screen from the first frame: "A desktop buddy for Claude Code." Builder `source/build/hello-reel.mjs`; it shares `hello-kit.mjs`, `hello-runtime.js`, the takes of `footage-hello.json` and the mix `vertex-mix-hello.wav` with the landscape film. Build order, once hello's footage and music exist: `bin/make build hello-reel`, `check`, `render`. Checked: the HyperFrames checker passes with no errors; its Instagram Reels safe-area test (`bin/hf check hello-reel --safe-zone=reels --samples=130`) finds no word outside the area at 130 moments across the film; about 80 frames were looked at during the build and 24 taken from the finished file (`docs/frames/hello-reel/final-24-frames.jpg`); level −15.0 LUFS, peak −2.7 dBFS; the landscape film is unchanged by the shared runtime's edit (22 of its frames compared before and after). TikTok and YouTube Shorts put their buttons elsewhere, so a few lines would sit under them there. It was not watched in motion or listened to. |
| **Hello, Vertex** | `renders/vertex-buddy-hello-1920x1080.mp4` | 1920 × 1080, 30 fps | 52.0 s | Newest. Made 2026-12-15 after the promo, as its own idea: a product film on a white stage, in the manner of Apple's and Google's product films (the references are on `docs/frames/references/vertex-reference-board-apple-google.jpg`; nothing of theirs is used). Vertex is the product and the pointer plays with it the way hands do: it wakes it, picks it up, sets it on a desktop, clicks it, pats it. Eleven shots, hard cuts on the beat, very few words, no voice. Words, times and colours: `source/build/hello-kit.mjs`; builder `source/build/hello.mjs`; in-page runtime `source/build/hello-runtime.js`; music and sounds `source/audio/score_hello.py` (new music on the shared sound tools, following the builder's cue list); footage list `source/footage-hello.json`. Build order: `bin/make footage hello`, `build`, `music`, `build`, `check`, `render`. Every Vertex and the bubble are recorded from the app; the display, its windows and the terminal window are drawn. Checked: the HyperFrames checker passes with no errors; about 60 frames around every move and cut were looked at during the build, and 24 frames taken from the finished file (`docs/frames/hello/final-24-frames.jpg`); level −15.0 LUFS, peak −2.7 dBFS; every sentence meets the reading rule (the builder stops if one does not). It was not watched in motion or listened to. |
| **Promo: every word becomes the thing it names** | `renders/vertex-buddy-promo-1920x1080.mp4` | 1920 × 1080, 30 fps | 80.3 s | Newest. Made 2026-12-15 the way the FORMA launch film was made, and on that film's time grid: one typed sentence a scene, its key word turns to a gradient and becomes the picture; a light ground with pastel glows in Vertex's status colours, Switzer type, floating cards, a large black pointer, one colour field for a fast list, an end lockup. Six short voice lines; music, sounds and voice are one mix written by a cue-driven score. Script and what is real or drawn: `scripts/promo-film-script.md`. Words, times and colours: `source/build/promo-kit.mjs`; builder `source/build/promo.mjs`; in-page runtime `source/build/promo-runtime.js`; score `source/audio/score_promo.py`; footage list `source/footage-promo.json`. Build order: `bin/make footage promo`, `voice`, `build`, `music`, `build`, `check`, `render`. The voice is synthetic. Checked: the HyperFrames checker passes with no errors (its two notes are the hook's fast swapping words, which are meant to blur); 24 frames taken from the finished file were looked at (`docs/frames/promo/final-24-frames.jpg`); level −15.0 LUFS, peak −2.7 dBFS; every voice line stands at least 9 dB clear of the score in the speech band; the dead stop at 4.9 s is silent. It was not watched in motion or listened to. |
| **Four looks, one film** | `renders/vertex-buddy-look-a-1920x1080.mp4` (Desktop story), `look-b` (Toy studio), `look-c` (Pixel arcade), `look-d` (One light) | 1920 × 1080, 30 fps | 53.5 s each | Newest, full length (sixteen shots; the first 32 s versions are kept as `vertex-buddy-look-<letter>-32s.mp4`). Made 2026-11-22 from the options board (`docs/options/vertex-film-options.png`): the same eleven shots, narration and sound in four visual worlds, to choose a direction. One builder, `source/build/looks.mjs`; build with `bin/make all look-a` (or b, c, d). Voice and music are placeholders. Frames were looked at; they were not watched or listened to. |
| Launch film, version 5: "In the loop" | `renders/vertex-buddy-launch-v5-1920x1080.mp4` | 1920 × 1080, 30 fps | 55.0 s | Newest. Made 2026-11-22 with free creative direction, on top of version 4. The loop in the tagline is the design: a neon ring that closes round real work, multiplies into five orbiting sessions, breaks when one turns pink (the camera dives into it), and closes again round Vertex. Five state close-ups inside gradient rings, a carousel of the four characters, typed text, stock footage, gradients throughout. Builder `source/build/launch5.mjs`, narration `scripts/voiceover-launch5.json`. Voice and music are placeholders. Frames were looked at; it was not watched or listened to. |
| Launch film, version 4 | `renders/vertex-buddy-launch-v4-1920x1080.mp4` | 1920 × 1080, 30 fps | 68.0 s | **The chosen film.** Third cut, 2026-11-22: the narration is rewritten and performed phrase by phrase with set pauses and emphasis (`scripts/narration-launch4.json`, built by `source/audio/direct.mjs`; the sheet for a human read is `NARRATION.md`), and the music has a beat from the start, an eighth-note bass, sixteenth hats and an arpeggio. The second cut is kept as `renders/vertex-buddy-launch-v4-second-cut.mp4`. (Second cut, 2026-11-22: five close-up shots of how Vertex acts for each session state, gradients in place of flat colour, a bigger and more dramatic sound, a longer end card; the first cut is kept as `renders/vertex-buddy-launch-v4-first-cut.mp4`). A different film: black, white and neon green, typed text, real stock footage of people at their computers (`assets/stock/README.md` has the source and licence), pictures set inside a sentence, drifting cards, three labelled panels, rows of cards, a mark that builds from dots. After a second reference (`docs/reference-skuve.md`). Builder `source/build/launch4.mjs`, narration `scripts/voiceover-launch4.json`. Voice and music are placeholders. Frames were looked at; it was not watched or listened to. |
| Launch film, version 3 | `renders/vertex-buddy-launch-v3-1920x1080.mp4` | 1920 × 1080, 30 fps | 51.0 s | Newest. Made 2026-11-21 from version 2 for more energy and detail: cut faster (17 shots), every cut punches in, flashes and shakes on the big moments, bursts and rings, a drag-and-drop shot, a counting numeral, small detail labels, 40 sound cues and a beat in the placeholder music. Builder `source/build/launch3.mjs` (its additions are in the `FX` block), narration `scripts/voiceover-launch3.json`. Voice and music are placeholders. Frames were looked at; it was not watched or listened to. |
| Launch film, version 2 | `renders/vertex-buddy-launch-v2-1920x1080.mp4` | 1920 × 1080, 30 fps | 56.0 s | Newest. Made 2026-11-21 after studying a reference film (`docs/reference-lovio.md`): a flowing narration, type that picks out key words, sixteen shots each with its own look, 36 sound cues. Builder `source/build/launch2.mjs`, narration `scripts/voiceover-launch2.json`, timeline `storyboard/timeline-launch2.json`. Voice and music are placeholders. Frames were looked at; it was not watched or listened to. |
| Launch film, 55 s | `renders/vertex-buddy-launch-55s-1920x1080.mp4` | 1920 × 1080, 30 fps | 55.0 s | Kept. Made 2026-11-21 from the creative brief of that day: problem first, voiceover, music, six scenes. The voice and the music are placeholders. |
| First cut, 45 s | `renders/vertex-buddy-launch-1920x1080.mp4` | 1920 × 1080, 30 fps | 45.6 s | Kept. README lines only, no voice, no music. Its script is `SCRIPT.md`. |

## The 55-second film

| Time | Scene | Words on screen (also spoken) | What happens |
|---|---|---|---|
| 0:00 | The problem | CLAUDE IS WORKING. / YOU'RE DOING SOMETHING ELSE. / AND THEN... / IT NEEDS YOU. | Dark desktop, three sessions typing. Another app slides over them. One session stops and turns pink behind it; the frame freezes and pushes in on it. |
| 0:09 | Meet Vertex | MEET VERTEX BUDDY. / YOUR LITTLE COMPANION FOR CLAUDE CODE. | Cozy Vertex drops in, lands, looks around and waves. Windows arrive behind it. |
| 0:17 | The colours | EVERY APP. EVERY SPACE. EVEN FULL-SCREEN. / GREEN. WORKING. / YELLOW. FINISHED. YOUR TURN. / PINK. NEEDS YOUR ANSWER. | The window behind changes app, then goes full screen. Vertex works, celebrates, asks. The real speech bubble pops for yellow and pink. A row of five lights shows all five colours. |
| 0:29 | The product | SEE EVERY LIVE SESSION. / KNOW WHICH ONE NEEDS YOU. / CLICK. JUMP TO THE SESSION. | The cursor rests on Vertex and the bubble opens. A ring marks the outlined session. A click on Vertex brings that session's window forward. |
| 0:39 | The cast | FOUR CHARACTERS. / NINE BEHAVIOURS. / TWELVE FACES. | The four characters; nine behaviour clips cut on the beat with their names; twelve face close-ups. |
| 0:47 | The close | NO HOOKS. / NO CLAUDE SETTINGS CHANGES. / NOTHING SENT ANYWHERE. / CLAUDE DOES THE WORK. VERTEX KEEPS YOU IN THE LOOP. / VERTEX BUDDY | Vertex moves left; the line, the name, the address and "An independent project. Not made by Anthropic." land beside it. |

### Where it departs from the brief
- **No screen recordings.** The brief asks for recordings of the app over real windows. Claude Code cannot record this Mac's screen, so Vertex and its speech bubble are exported from the app itself, and the windows around them are plain drawings. To use real recordings, record them and they can be cut in.
- **The brief arrived cut off** in scene 6 ("Place Cozy Vertex beside"). The end card puts Vertex beside the name, the tagline and the address.
- **The voice is a local synthetic voice** (Kokoro, "Heart") and **the music is written in code**. Both are placeholders so the timing can be judged.
- **Scene 5 starts on time but ends at 0:47, not 0:48,** to give the last scene room for its narration.
- **"Rotating character stage"** is a row, not a turntable: the characters are flat footage. Rotating and splitting type were not used; text arrives by masks, cascades and cuts with blur.
- **One line was added:** "An independent project. Not made by Anthropic." on the end card.
- "Nothing sent anywhere" was checked against the app's code: it has no network code.

### Replace the placeholders
- **Voice:** record the 17 lines in `scripts/voiceover-launch.json` and save them over the files in `assets/audio/voice/launch/` with the same names. If a recording is longer than its slot the build stops and says which one.
- **Music:** put the track at `assets/audio/music/launch.mp3`. The film is cut at 120 BPM.
- Then: `video/source/bin/make build` and `video/source/bin/make render`.

## The first cut (45 s)


| Time | Scene | What happens | Words on screen |
|---|---|---|---|
| 0:00 | The day | One continuous shot. Cozy Vertex sleeps, wakes when a session opens, works, celebrates a finished session, asks for an answer, and is clicked. The light behind it follows the five status colours. | The README's first sentence, the four status meanings, "every Space, full-screen apps too", "Click the buddy: jumps to the waiting session" |
| 0:26 | The cast | All four characters side by side, changing behaviour together. | "Vertex comes as four characters." and "They all do every behaviour and pull every face; only the body differs." |
| 0:35 | The close | What Vertex touches, why it exists, then the name and the repository address. | "It needs no hooks…", "telling you is the whole point.", "Vertex Buddy" |

## What is real and what is drawn

- **Vertex is the app.** Every frame of the character was drawn by the app's own model and behaviour engine, exported with `ClaudeBuddy --film`. Nothing was redrawn or generated.
- **The speech bubble is the app's.** It is the real bubble view with three made-up sessions named `website`, `api` and `docs`.
- **The words are the README's.** The builder stops if a sentence on screen is not in the repository `README.md` word for word. The only text not from the README is the repository address.
- **The windows behind Vertex are drawings.** They are plain shapes standing in for "an app", not any real product's interface.
- **The z's are redrawn.** The app draws its floating extras in a separate layer that the export does not include. Only the sleeping z's were redrawn for the film; the working dots and thought bubbles are left out.

## Run it again

Every step takes an optional film name: `launch5` (version 5, the default), `launch4` (version 4), `launch3` (version 3), `launch2` (version 2), `launch` (the 55 s film) or `film` (the first cut).

```bash
video/source/bin/make footage   # record Vertex from the app and encode it (about 1 minute)
video/source/bin/make voice     # generate the placeholder narration (launch film)
video/source/bin/make build     # write the HyperFrames project
video/source/bin/make music     # write the placeholder music bed (launch film; run build first, then build again)
video/source/bin/make check     # run the checker
video/source/bin/make render    # render and master (about 1 minute)
video/source/bin/make frames 7.4,36.3   # single frames to look at, into docs/frames/
```

`footage` needs the app built first: `swift build -c release` in the repository root.

For the first cut: **to add music** put the track at `assets/audio/music/vertex.mp3` (or `.wav`), then build and render. The film is timed in beats at 100 BPM (`BPM` at the top of `source/build/film.mjs`); change that number to the track's tempo and every cut moves with it. With a track present the film is mastered to −15 LUFS; without one the sound effects are kept soft (about −23 LUFS).

**To change what Vertex does:** edit `source/footage-launch.json` (or `source/footage.json` for the first cut) (which behaviour starts when, which character, how large), then run `footage`, `build`, `render`.

**To change the words or layout:** edit `source/build/launch.mjs` (or `film.mjs`). What the two share is in `kit.mjs`. Files under `source/launch/` and `source/film/` are generated; do not edit them.

## What is where

| Folder | Holds |
|---|---|
| `assets/footage/` | The recorded takes: PNG frames, the transparent `.webm` made from them, each take's `take.json`, and the two bubble images |
| `assets/audio/sfx/` | Sound effects from the bundle that ships with HyperFrames, with their credits file |
| `assets/fonts/` | JetBrains Mono (SIL Open Font License, `OFL.txt` beside it). Inter comes bundled with HyperFrames. Switzer, for the promo, is not in git: see `assets/fonts/README.md`. |
| `source/` | `footage.json`, the builder, the generated project `film/`, the tool scripts in `bin/`, the pinned tools |
| `storyboard/timeline-film.json` | Scene times, sound cues and every README line used, written by the builder |
| `renders/` | The finished film and its measured specification |
| `docs/frames/` | Frames looked at during review |
| `.home/` | The tools' private home folder (browser, caches). Rebuildable, ignored by git |

## What was checked

| Check | 55 s film | First cut |
|---|---|---|
| HyperFrames checker | Passes, no errors. Nine notes about clip timing inside the cast scene, which is intended. | Passes, no errors. |
| Frames of the finished file | Twelve frames taken from the rendered MP4 and looked at, one or more per scene. 44 layout frames were looked at during the build. | Twelve frames, plus 30 during the build. |
| Sound | Level −15.1 LUFS, peak −1.5 dBFS. Stretches with voice measure 3 to 6 dB above the music-only stretches beside them, and the bed drops further under each line. | Ten effects, each within 0.1 s of its picture. −23.3 LUFS. |
| Not checked | Neither film was watched or listened to: only still frames and measurements. Judge the cuts, the voice and the music by eye and ear before publishing. The motion skill's seam verifier was not run. | |

## Tools

HyperFrames 0.9.59, ffmpeg and the headless browser are the same pinned versions used for the FORMA films, kept inside this folder. Reporting and update checks are off, and nothing is signed in (`source/bin/env.sh`). The HyperFrames skills are not in this repository; install them into a project with `~/ClaudeAI/video-skills-kit/install.sh`.
