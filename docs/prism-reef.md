# Prism Reef

One playable reinterpretation of Mission 20 in Signal Isles. Start `npm run dev` and open [the lock](http://127.0.0.1:4173/reef.html) in a WebGL browser. The main campaign remains at `/`.

## Pilot the survey drone

The lock is missing its two navigation beacons. Your scanner starts above the central patch of a 5×5 grayscale image. The orange side of the frame subtracts brightness. The turquoise side adds it.

1. Move the scanner to a window and pulse. Watch the lit row sweep the image. Each tile displays a signed product and the running sum appears at left. The last sum flies into the corresponding position in the feature map.
2. Explore any order. Chart each of the nine possible windows once. Revisit a scanned window before the final scan to inspect its three rows and total at your pace.
3. When the deck rises, pilot the drone onto the strongest rising edge and anchor it. Then anchor the strongest falling edge. Either tied location works. A wrong anchor leaves the map intact.
4. The two chosen columns determine the lanes of the rings. Steer through turquoise first, then orange. The white marker at the bottom shows where you are relative to the active gate. Release thrust to slow down and line up. A miss returns you to the approach.
5. Replay this image or start a new reef. There are six image variants.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move the scanner | WASD, arrows, click or drag on deck | D-pad or drag on deck |
| Pulse, inspect or anchor | Space or Enter | Round action button |
| Inspect rows | I, then left or right. Escape closes | Inspect, then Back or Next |
| Orbit and zoom | Drag outside deck, right-drag, Q/E, wheel | Drag water to orbit |
| Overhead and return | F | Camera button |
| Fly | W for thrust, A/D to steer, S to reverse | Hold Thrust and steer with D-pad |
| Manual, pause, audio | H, Escape, M | Top right icons |

## How the image drives the route

The existing `scan(image, edge, 1, 0)` computes the feature map using the course convention for CNN cross-correlation. The kernel is unflipped, with stride one and zero padding cells. Each of the three rows uses weights `[−1, 0, +1]`. On the first image the centre window contributes `(4 − 1) + (5 − 2) + (3 − 1) = 8`. The two extremes are +22 and −21. They place the gates in different lanes. The signs follow brightness from left to right.

The WebGL world, meshes, shader effects and Web Audio score are generated locally. There are no asset downloads or account requirements in the game. The isolated checkpoint `prism-reef-1` records visited positions, anchors, gate progress and mute preference when local storage is available. Reloading recomputes values from the image. Campaign progress and course files are untouched.

## Verification

Use Node 22 or later. Run `npm run lint`, `npm test` and `npm run build`. Start `node scripts/serve.js dist`. With Playwright and Chromium installed, `node tests/reef.cjs` plays the built level using keyboard and touch input. Set `CHROME_PATH` to use an installed Chrome binary. The tests control the frame clock and read public canvas status without changing simulation state.

The unit checks independently recompute all six maps, exercise tied extrema, reject repeated scans, check perspective picking and test missed gates. The browser run tests pause, inspection, reload, movement, incorrect placement, flight recovery, completion, replay and phone controls.
