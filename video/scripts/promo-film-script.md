# Vertex Buddy promo: script

2026-12-15. 1920 x 1080, 30 fps, 80.3 s. File: `video/renders/vertex-buddy-promo-1920x1080.mp4`.
Made the way the FORMA launch film (2026-12-14) was made. It keeps that film's time grid, so the same score engine plays it.

## The idea

**Every word becomes the thing it names.** Each scene is one short sentence, typed. Its key word turns from ink to colour, the
rest clears, and the word moves and turns into the picture: "character" becomes the heading over four cards, "sessions" becomes
the title of a card of sessions, "Vertex" bursts into nine Vertexes, "colour" draws the frame the colours appear in.

The story in one line: you keep checking on Claude; one buddy checks for you and tells you when it is your turn.

## The look

- Near-white ground (`#F6F7F2`) with slow pastel glows in Vertex's own status colours. The glows turn rose while a session waits.
- Type: Switzer, bold, tight. Key words in a green-to-blue gradient; "needs you" in pink-to-violet.
- White cards that float and tilt a little. A large black pointer whose clicks cause each beat.
- One full-colour field (green to blue) for the fast list.
- Top right, on every frame: "An independent project. Not made by Anthropic."

## The script

| Time | On screen | Picture | Voice | Sound |
|---|---|---|---|---|
| 0.0 | You keep checking **the terminal / the editor / the build / the tests / the other tab / the logs / the terminal again** | The second line swaps faster and faster; an icon tile flies out for each | | Pulse and a tick on every swap, rising; dead stop at 4.9 |
| 5.4 | One **buddy.** | The app icon pops in under the words; the pointer presses it at 7.3 and it bounces | What if you never had to check? | Near silence, then one hit on the press; the groove starts |
| 7.9 | Which **character?** | The word becomes a heading; four cards open (Cloud, Pixel, Robo, Cozy); the pointer picks Cozy | | Typing, chime on the key word, whoosh, click |
| 14.3 | It reads your **sessions** | The word becomes a card's title; five session rows land one by one, each ticked; a chip: "checked once a second" | It reads every session, once a second. | A pluck for every row |
| 22.1 | Meet **Vertex** | The word grows and bursts into nine Vertexes, one for each behaviour; they line up with their names; a desktop rises and the nine become one in its corner | A little buddy that floats above every app. | Riser, burst, the beat starts |
| 32.1 | Its **colour** | A line draws a frame; inside it three states, each wiped in behind a line of light: Working (green), Finished (yellow), Needs you (pink) | | Pen line, a swish on every wipe |
| 44.9 | When one **needs you** | The word goes to the corner; Vertex hops up in pink with the app's bubble over its head; a bar fills: "Reminds you every 5 minutes" | It hops, it chimes, and it won't let you miss it. | Rise, a filling tone |
| 51.1 | One **click** | The pointer presses Vertex at 54.3; a ring is born under the pointer and grows | | One held note, the press, a shimmering ring |
| 55.2 | You're **back in** | Typed inside the ring; the ring opens onto the desktop: the answer went through, 42 tests run and pass, Vertex goes from green to yellow | One click, and you're back in. | The music opens out |
| 67.0 | four characters / nine behaviours / twelve faces / no hooks / nothing sent anywhere | The colour field; one phrase and one picture every 1.2 s | | Tight stabs at 100 BPM |
| 73.3 | VERTEX BUDDY. Claude does the work. **Vertex keeps you in the loop.** | Vertex over the wordmark, its five status colours in a row, a rule, the line; held to 80.3 | Vertex Buddy. | The resolve, a long tail |

Six voice lines, 12 s of speech in 80 s. The picture carries the story; the voice only names what it shows.

## What keeps it honest

- **Recorded from the app:** every Vertex in the film (`bin/make footage promo`, the app's `--film` exporter), the session rows on the
  "sessions" card and the bubble over Vertex's head (the app's real bubble, exported as an image and cut into rows).
- **Drawn for the film:** the app-icon tile, the character cards, the card the rows land on, the desktop with its editor and
  terminal and everything typed in them, the reminder bar, the ring, the list's two icons.
- **Session names** are neutral (website, api, mobile, scripts, docs). No client names.
- **Every claim is in the README:** four characters, nine behaviours, twelve faces, reads the session files once a second, no hooks,
  hops and chimes, reminds every 5 minutes (the default), one click jumps to the waiting session. "Nothing sent anywhere" was
  checked in the code: the app has no network calls.
- **The voice is synthetic** (Kokoro `af_heart`, generated on this Mac). The music and sounds are synthesised by `audio/score_promo.py`.
- The end card says so: "Vertex is recorded from the app. The windows are drawn. The voice is synthetic."

## Reading time

Every sentence stays complete on screen for at least 0.5 s plus 0.3 s a word; the builder stops if one does not. Two things are
deliberately faster: the hook's swapping words (they are meant to blur) and the names under the four cards and the nine Vertexes
(labels, not sentences).

## Rebuild

```sh
cd video/source
bin/make footage promo   # record Vertex from the app (needs: swift build -c release)
bin/make voice promo     # the six lines
bin/make build promo     # the project and the cue list
bin/make music promo     # the score follows the cue list; writes one mix
bin/make build promo     # links the mix
bin/make check promo
bin/make render promo
```

Words, times and colours are all in `source/build/promo-kit.mjs`. Change a time there and the picture and the sound both follow.
