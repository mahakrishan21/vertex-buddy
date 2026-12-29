# Version 4 narration: how to read it

For recording a real voice. The film is cut to this performance, so keep close to the pauses.

**How to read the marks:** `/` is a short pause (a breath, about a quarter of a second). `//` is a longer pause (about half a second). **Bold** is the word or phrase to lean on: slow down a little and give it weight, do not shout it. Everything else is light and conversational.

**Tone:** a friend telling you about something they like. Warm, a little amused, never salesy. Lines 1 to 4 are calm and a touch wry. From "Meet Vertex Buddy" the energy lifts. The three promises (line 15) are steady and plain. The last line lands slowly.

| # | When | Read it like this | Note |
|---|---|---|---|
| 1 | 0:00 | Claude Code can run a whole task. // **On its own.** | Second part slower, as the point. |
| 2 | 0:05 | So you hand it one... / and get on with your day. | Trail off slightly on "one". Relaxed. |
| 3 | 0:08 | Soon, you have three. / Four. / **Five** sessions running. | Count it out, rising. |
| 4 | 0:12 | And somewhere in there... // **one of them is waiting.** // **For you.** | The turn of the film. Slow down. "For you" quiet and direct. |
| 5 | 0:18 | **Meet Vertex Buddy.** | Bright. A reveal. |
| 6 | 0:21 | It floats above every app on your Mac. // And it watches **all** of them. | |
| 7 | 0:25 | Who's working. / Who's finished. // And who **needs you.** | Three beats, the last one heaviest. |
| 8 | 0:29 | No sessions? / It **sleeps.** | Lines 8 to 12 are a question and a quick answer each. Playful. |
| 9 | 0:32 | Sessions open? / It looks around. | |
| 10 | 0:35 | Claude's working? / It types along. | |
| 11 | 0:38 | One finishes? / It **smiles**, and waves. | |
| 12 | 0:41 | One **needs you**? / It hops. It **chimes.** | A little urgent. |
| 13 | 0:44 | Hover, to see every session. // **Click...** / to jump straight in. | "Click" on its own, then quick. |
| 14 | 0:48 | Four characters. / Nine behaviours. // **Twelve** faces. | |
| 15 | 0:52 | No hooks. // No settings to change. // **Nothing leaves your Mac.** | Even and sure. No rush. |
| 16 | 0:59 | Claude does the work. // **Vertex...** / **keeps you in the loop.** | Slowest line in the film. Smile on the last four words. |

## Getting a recording into the film

Record each line as its own file, named `v1.wav` to `v7.wav`, `x1.wav` to `x5.wav` (lines 8 to 12), then `v8.wav` to `v11.wav` (lines 13 to 16), and put them in `assets/audio/voice/launch4/`, replacing the placeholder files. Then run `source/bin/make build launch4` and `source/bin/make render launch4`. If a line runs longer than its slot the build stops and names it.

The placeholder voice in the current render follows this same sheet: each line is spoken in the phrases marked above, with the pauses between them and the bold phrases slower and slightly louder (`scripts/narration-launch4.json`). It is still a synthetic voice.
