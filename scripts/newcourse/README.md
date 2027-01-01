# Adding a real course

One real 18-hole course, built only from public data, in about an hour. `specs/kestrelledge.json` is a finished example: copy its shape.

1. **Set up** (fresh computer): `bash scripts/newcourse/setup.sh`
2. **Pick.** First entry of `queue.json` whose `real` is not already a `like:` in `src/away.ts`. Queue empty: choose a well-known or well-liked real 18-hole course not in `src/away.ts`, New England first, then anywhere in the United States (the lidar and photo are US only), and add it to the queue file.
3. **Look.** `python3 scripts/newcourse/find.py LAT LON` lists what OpenStreetMap has. Needed: 18 hole lines, at least 17 greens, tees and fairways. Otherwise skip to the next one and say why. Where numbers repeat (two courses, old lines), pick by position and par.
4. **Card.** Find the real scorecard (club site first): par, men's handicap and yards per hole for three tees. Blue, White, Gold are the back, middle and forward sets, longest first; around 6,000 to 7,000, 5,500 to 6,400 and 4,700 to 5,700. Never make a number up. Totals must equal the published totals, or differ by a correction you can explain.
5. **Spec.** Write `specs/<id>.json`. `id` is lower-case letters only. `outline` is the property's OpenStreetMap way or relation. `meta.evergreen` is the share of the woods that is pine, spruce or hemlock (.45 in New Hampshire and Vermont hills, .3 in southern New England, .1 in the Midwest); the South uses `"talls": 16` and `"con": 0` instead. `cf.wet: 1` when reeds or bog are carries on the real course.
6. **Download and build.** `python3 scripts/newcourse/get.py <id>`, `pack.py <id>`, `ground.py <id>`, `view.py <id>`, and look at `/tmp/v.jpg`: trees on woods and not on fairways, the red line around the whole course, water outlined in blue. A `CHECK hole` line means the hole order or the card is wrong: sort it out before going on.
7. **Brand it.** In the spec: a made-up `name` that is not the club's or close to it, `real`, `place` ("Town, State"), `state`, `line` (under 75 letters), `about` (three or four sentences, true of the real holes, no claim you have not checked), `c1` dark, `c2`, `ink`, `hi`, `font` (a stack different from its neighbours), `bite` (greens' speed and break, .2 to .6), `ground` ("coast" or "desert" only if it is one), and `emblem`, a simple original 48 by 48 mark in `src/Emblems.tsx` style. Then a card picture: one `add('<id>', 'Name|Line two', font, ink, dark, () => ...)` line in `scripts/coursecards/scenes.mjs`, just above `add('newport'`, with scenery that belongs to that place. Everything original: no club logo, no signature mark, no lookalike of another brand.
   Run `node scripts/newcourse/add.mjs <id>` and `node scripts/newcourse/card.mjs <id>`, and look at `/tmp/card-<id>.png`.
8. **Number.** Raise `const UP` in `src/App.tsx` by one. That is the update number.
9. **Check.** `bash scripts/newcourse/check.sh <id>` must end with `ALL GOOD`. Look at `/tmp/shots-<id>.jpg`, all 18 holes: tee and green in the right place, nothing cut off, no tee shot aimed into water when there is dry ground. Average scores in the test should sit between 8 and 2 under par from Blue; raise `bite` if it is far easier. Open or links courses with few mapped trees need a line in `OPEN` in `test/away.mjs`.
10. **Ship** with `bash scripts/newcourse/ship.sh`.

New courses always go at the end of the list in `src/away.ts` (`add.mjs` does this). `ROTATION` stays as it is.

Never: change Newport or any other course, change Firestore rules, use data that is not public, drop the OpenStreetMap, USGS or USDA credit, or ship with a failing check. No course that night is fine.
