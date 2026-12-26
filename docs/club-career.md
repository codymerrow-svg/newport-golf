# Club Career preview

Open Career on the normal Newport home screen, then choose Club Career. This requires the 18-hole course. The button stays hidden on alternate courses. No new services, migrations or dependencies. Do not deploy until the release checks below pass.

## Local development

Use npm ci, supply Newport's course.json under public as usual, then run npm run dev -- --host 127.0.0.1. Use an isolated browser origin. Each origin has a separate guest slot and one slot per signed-in ID. This is local storage only, outside the regular backup, profile sync and competitive results. Losing site data loses progress. The ordinary guest bag, player XP and checkpoint do not seed this mode.

## Rules

Play six events (3, 3, 3, 6, 9 and 18 holes) with fixed pin index 0, calm 70 F weather, Pro rules and no gimmes. Earn three points once per event, improve best cards on replay and choose up to six ranks per skill. Power scales non-putter carry by 0.78 + 0.043 per rank. Accuracy affects non-wedge full shots. Short game applies to wedges. Putting adjusts random pace and direction errors. Spread starts at 2.08 times baseline and falls by 0.19 per rank. Equipment percentages multiply that factor. One fitting per slot. No upgrades while playing.

## Verification

- npm run build and npm test. The existing test command regenerates test/fake_course.json with a timestamp.
- sh test/club.sh checks all six stages and runs 144 seeded three-hole cards. The two developed builds include different fittings. These are not independent estimates of each skill's effect.
- With the local Vite server running, CHROME=/path/to/chromium node test/clubMobile.cjs. Optional CAPTURE points to an existing screenshot directory. The harness disallows external requests.
- Browser test reached Exit on Chromium. The initial raw comparison failed on savedAt and JSON property order. The revised comparison omits only savedAt and compares parsed values. Rerun it before release. Verify the 320px assertion, physical iOS and Android devices, guest/profile switching, duplicate tabs, quota errors and reload after the final putt.
- Check that original scores and public results are unchanged. The local career is not cheat-resistant. Optimistic read-before-write does not guarantee mutual exclusion between two tabs.
- Keep this feature on its branch until reviewed. To disable entry remove the Club Career button and leave versioned storage intact.

Current limitations include one-tap swings only, permanent training, no cloud backup, plain best-score records and no second season. Sponsor contracts in the presentation are future work.
