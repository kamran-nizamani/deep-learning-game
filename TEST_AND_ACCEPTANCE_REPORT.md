# Beacon Forge • playtest report

18 December 2026. Build [65cb072](https://github.com/kamran-nizamani/deep-learning-game/commit/65cb072d4a5424c6d909837ba622fd842605f02a). [Play the Vercel preview](https://deep-learning-game-ibq5s1c1o-kamrans-projects-4c60ae36.vercel.app/forge.html). Status **technical preview, educational acceptance pending**. Production remains unchanged. The new route does not mark the old missions complete.

## How to play

1. Take the small A plug to one of the rings left of Σ. Connect B to the other. Drag or tap each pair. A connected plug releases on tap.
2. Inspect the pairs of readings above the lantern. Each goal is the brightness required on that tide. Turn the A, B and bias wheels by vertical drag, the plus and minus controls, or keyboard arrows with a wheel focused. The live preview always uses the chosen tide.
3. Tap Σ for a magnified numerical explanation or use Step and Back to follow each contribution. Send pulse runs the entire schedule with those same settings. A mismatch stops at the failing tide and keeps the hardware in place.
4. Storm run changes the input distribution and goals. A successful second build opens replay with the roles reversed. P pauses, H hints, M mutes, U undoes and R sends. Tab and Enter operate buttons. The pause panel controls ambience, effects, motion, vibration when supported, fresh practice and links to the other scenes on the hosted version.

## Acceptance evidence

| Requirement | Evidence | Result |
|---|---|---|
| Physical construction | Two needed links, occupied socket rejection, release and undo, opposite orders tested, no form/input/select on the route | Pass |
| Mechanics reflect math | The same dot and ReLU functions supply the trace and lamp. All seven gain values cubed, both port orders, two missions and mirrored versions produce 2,744 configurations. Each opening admits three weight triples per orientation, each storm one. No opening solution is a storm solution. | Pass |
| Failure and recovery | Empty board cannot send. A closed zero-gain circuit fails. Alternate wiring passes. Pause freezes a route, reload restores tuned parameters and completed progress. | Pass |
| Visual inspection | Magnified Σ, manual forward and backward trace, two tide sequences, hint panel, mute, new run. Full offline pass in Chrome 159 with keyboard and mouse, then touch emulation at 390×844 with reduced motion. Additional resize checks at 360×640, 844×390, 768×1024, 1366×768. | Pass on tested configurations |
| Accessible control | DOM buttons with names, live status, no-drag taps, visible focus, digits and signs plus colour. Tested programmatic keyboard activation and taps. No assistive technology lab, physical phone or conformance audit. | Partial |
| Skill transfer | A changed circuit is necessary to pass the second pattern. The browser used known solutions. Whether people understand the distinction between bias and gain remains untested. | Human review open |
| Persistence | Separate signal-forge-1 key. Restore validates ranges, duplicates and successful results. An interrupted pulse starts again at the edit point, preserving wiring. | Pass within local storage |
| Delivery | Static build reports 26 files, 175,714 raw bytes, 76,124 gzip aggregate. The preview returned HTTP 200 for the page and every imported module. Page matched after removing Vercel instrumentation. | Preview only |

## Measurement protocol

Run `npm run lint`, `npm test`, `npm run build` and `node scripts/serve.js dist`. With Playwright and Chromium available use `node tests/forge.cjs` for deterministic checks and `node tests/forge-performance.cjs` for the live clock. Set CHROME_PATH to an installed Chrome binary if needed. Run `python tests/reference.py` with NumPy for the independent oracle. The test dependency stays outside the shipped game.

- The 45 Node tests include boundary and independent derivative checks. NumPy 2.3.5 independently matched 4,802 scalar outcomes over both sets of readings and mirrors, four activation functions, loss, finite differences, two updates after the first seeded SGD epoch, the nine CNN outputs and a scaled dot-product attention example. The latter composes existing primitives in a test. There is no production transformer implementation.
- The first scripted slow-frame run found discarded residual time at operation boundaries. Carrying that time forward fixed the error. The first offline export missed named colour constants. Each now has an explicit export and the standalone build was replayed.
- Chrome 159 headless on the Windows host, local static build. Ready measures navigation start to observing a source control. Response is the wall-clock observation after the send click through the next automation check, including harness overhead. Frame samples count browser animation callbacks from pulse start to completion, not hardware-presented frames. Background rendering adapts to slow frames. No claim about a physical phone.

| Pass | Viewport | Ready ms | Response ms | Mean callbacks/s | p95 interval ms |
|---|---:|---:|---:|---:|---:|
| Initial |1280×720|930|57.5|48.7|33.4|
| Initial |390×844|929|55.8|48.4|34.5|
| Cached instruments |1280×720|1343|67.3|26.2|16.8|
| Cached instruments |390×844|771|77.6|59.8|17.1|
| Repeat |1280×720|794|54.0|60.0|16.8|
| Repeat |390×844|570|37.4|60.0|16.8|

The outlier desktop run took 14.3 seconds instead of about 6.5. A long stall affected the mean even with a normal 95th percentile. Cause unresolved. Repeat on representative machines under controlled load before setting a performance guarantee.

## Evidence supplied separately

The review archive has 74 PNGs, including opening, victory and all 30 original missions per viewport, two contact sheets, Reef and forge checks. The 49-second MP4 contains 1,176 frames at 1280×720 and 24 fps. A Playwright mouse drove both puzzles using a controlled frame clock. The pointer highlight is a recording aid. The game's own synthesis code rendered the captured actions and ambient score offline. Decoded stereo duration matches the image track to within one frame. This demonstration is independent of the live-clock benchmark.

## Open work and release decision

- Keep the draft on a preview. Review port legibility, low-height landscape, screen reader use, finger targeting, browser audio and the observed stall on physical hardware. No audio permission or vibration required to succeed.
- The slice provides guided repair, practice, checkpoint, replay and manual inspection. It has a fixed working plane. The separate flight scene has camera controls. No shared achievement system, sandbox world, final course review or replacement of the 30-field campaign is claimed.
- With consenting learners, first have each predict a weighted sum and a negative ReLU result without hints. Observe time to first correct connection, socket conflicts, signed-weight and repeated-bias errors, hints reached and ability to reverse changes. Then ask for an explanation and a fresh circuit with new inputs without showing the solution. Repeat with a different input set after one week. Compare within-person outcomes and collect optional frustration feedback. Preserve aggregate counts only with consent. No participant data has been collected.
- Require evidence that learners can explain and independently rebuild a fresh case plus owner review before scaling the mechanics. Keep both earlier routes and saves until that gate passes. No live telemetry, automatic promotion or dependency install in production.