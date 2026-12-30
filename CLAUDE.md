# Making a film with this kit

The puppets, places, weather, props, captions, day counter and thumbnail are already built and match the reference picture. **Don't rebuild or restyle them.** A normal film changes only `film/script.txt` and `film/thumbs.json`.

This repo is public. Never commit voice files, audio, the Drive rules, the ideas list or personal details. Don't commit or push during a film run.

## Steps

1. `npm ci`
2. Read `WOODCLAUDE.md` in Drive for the story, narrator and caption rules. It wins over this file on anything about the story or look. You don't need to open the reference picture: it's already built in.
3. Write `film/script.txt` (format below), replacing the example. Aim for about 1,120 words for 8 minutes.
4. `python3 scripts/build.py estimate` checks caption lengths and scene lengths, and writes `film/narration.txt`. Fix every ERROR. Fix WARNINGs unless there is a good reason.
5. `node scripts/sheet.mjs scenes` makes contact sheets in `out/`. Look at those, fix what's wrong, and re-check only the changed frames: `node scripts/sheet.mjs 1200,3400`.
6. Make the voice from `film/narration.txt` with the kit in Drive (`grandpa-narrator.zip`, follow its SKILL.md). Run it in the background. It takes roughly 1.5 to 2 times the length of the audio. Steps 5 and 6 can run at the same time.
7. `<voice venv>/bin/python scripts/build.py audio narration.mp3` replaces the estimated times with real ones from the audio. It should match over 95% of the words.
8. `node scripts/sheet.mjs days` checks the day counter. `node scripts/sheet.mjs scenes` once more, only if the timing moved a lot.
9. `npx remotion render Film out/film.mp4` in the background. Allow about 15 to 20 minutes for 8 minutes of film on 4 cores.
10. `npx remotion still Thumb1 out/thumb1.png --scale=0.6667` gives 1280x720.
11. `out/chapters.txt` has the real chapter times for the description. It says ESTIMATED until step 7 is done.

## Keeping the cost down

- Look at contact sheets, never at single frames one by one. Two to four sheets per film is normal.
- `build.py` already checks caption length, order and overlap, so don't render a still of every caption to check them. `node scripts/sheet.mjs captions` exists if the captions themselves look wrong.
- Don't read `src/` unless something is broken. Everything needed is in this file.
- Use `"same":true` in a scene to repeat the previous one and change only a few things.
- Send long command output to a log and read the last lines.

## film/script.txt

One line is one caption. This one file makes the narration, captions, day counter, chapters and pictures.

    # a comment
    @day 43
    @scene {"bg":"street","weather":["rain"],"puppets":[{"x":1000,"mood":"worried"}]}
    Day 43. || Day forty-three.
    Everything south of the bridge / is under 2 metres of water. || Everything south of the bridge is under two metres of water.

    @day 1 | Light Showers
    @scene {...}
    Day 1. || Day one.

- `shown on screen || said aloud`. The second part is needed only when they differ, which means numbers.
- ` / ` sets the line break. Without it, long lines are split evenly.
- A blank line starts a new stage and gives a longer pause.
- `@day N | Chapter Title` goes just before the caption that says the day. Leave the title out for the cold open, and for a day that passes inside a stage. Another counter: `@day Hour 6 | Title`.
- `@scene {json}` on one line. It cuts on the first word of the next caption. Calm scenes last 4 to 8 seconds, montage scenes about 1 second.

## Scenes

The space is 1920 x 1080. The ground is y 970. Captions fill the top down to y 250, and the counter fills the top left corner.

| Key | Values |
|---|---|
| `bg` | `street` `room` `hills` `coast` `city` `plain` |
| `time` | `day` `dusk` `night` `storm` `fog` `heat` |
| `weather` | list of `rain` `snow` `wind` `lightning` `hail` `fog` `dust` |
| `power` | weather strength, 0.3 to 2 |
| `flood` `floodTo` | water level 0 to 1, rising during the scene. In `room` it shows outside the window |
| `snow` `snowTo` | lying snow, 0 to 1 |
| `damage` | `true` for broken roofs and boarded windows |
| `zoom` `focus` | slow push-in, `[1,1.15]` towards `[x,y]` |
| `snap` | quick push-in at this fraction of the scene, for a shout or a reveal |
| `shake` | pixels of camera shake |
| `puppets` `props` | lists, below |
| `custom` | a component in `film/custom.tsx`, for a drawing the kit doesn't have |

**Puppets**: `who` (`A` curly hair and teal shirt, `B` bald and cream shirt), `x`, `to` (walks there), `y`, `s` (size, default 1.25; keep it at 1.3 or less for a full figure, so the head stays below the captions), `face` (-1 left, 1 right), `sweat`, and:
- `mood`: `happy` `calm` `worried` `scared` `shocked` `angry` `tired` `smug` `sad` `determined`. Add `mood2` to snap to a second mood halfway, or at `at2` (0 to 1).
- `pose`: `stand` `walk` `run` `wave` `point` `hold` `carry` `shrug` `cheer` `brace` `hug` `dig` `sit` `lie` `lookup`
- `wear`: list of `hat` `cap` `scarf` `coat` `backpack` `hood` `blanket` `goggles`
- `hold`: a prop name, best with the pose `hold` or `dig`

For a close-up of a face, use `s` 2.4 and `y` 1700. For a close-up of an object, use `bg` `plain` and a prop with `s` 2 to 3.

**Props**: `name`, `x`, `y`, `s`, `rot`, `level` and `levelTo` (how full, 0 to 1), `front`. Names: `jar` `gauge` `notebook` `candle` `lantern` `torch` `umbrella` `spade` `bucket` `mug` `bottle` `tin` `shelf` `radio` `calendar` `fire` `sandbags` `boat` `car` `duck` `table` `chair` `bed` `sign` `rock` `hailstone`. A thing on a table goes at `y` 840.

## film/thumbs.json

A list; each entry becomes `Thumb1`, `Thumb2` and so on. `text` is 1 to 3 words, `yellow` is the one yellow word, `side` is the corner opposite the character, and `scene` is a normal scene. The example's puppet (`s` 2.7, `y` 1640) is a good size. Keep the bottom right corner clear for YouTube's time stamp.
