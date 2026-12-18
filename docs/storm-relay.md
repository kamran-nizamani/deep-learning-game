# Storm Relay • Playtest notes

The [preimplementation decision](storm-relay-stack.md) covers the stack. This build adds one optional route at `/relay.html`. The campaign, Forge and Reef retain their URLs and progress. WebGL 2 is required for this route. Beacon Forge remains available on the fallback screen.

## The rescue

The sea gate needs two forecasts from the same two-input neuron. Approach A, take its lead to either port, then connect B to the remaining port. Tap a visible marker or use the lower helm to approach equipment off screen. Steering with the keyboard cancels that approach. A connected sensor can be tuned at either end. A second hook action at the source returns a loose lead. Hooking a connected sensor removes its cable from the circuit. Occupied ports refuse a second cable.

The panel shows the two readings, current ReLU output and required light. Tune a gain at the equipment and see which rows change. Adjust the offset at Σ. Send from Σ, follow both products through addition, bias and ReLU and compare the light. The signal can be held and stepped in either direction within the active run. A mismatch stops the transmission and keeps the wiring. Both forecasts must pass with fixed settings within each transmission. After the second forecast, fly through the gate.

## Implementation

- `relay.js` directs the fixed 60 Hz clock, state transitions, input, graphics recovery and independent local save. `relay-model.js` owns the craft, cable state, reach tests and transmission progression. `forge-core.js` supplies sensor cases, routing, checkpoint validation and traces. `math.js` still supplies the dot product and activation.
- `relay-kit.js` owns reusable geometry and materials, instancing, the sky and water shaders. `relay-bay.js` constructs the original scene, articulated machines, cables, spray and storm effects. `relay-camera.js` provides follow, orbit, survey and transmission views.
- `relay-hud.js` draws touch targets and signals on a transparent instrument canvas. `relay-sound.js` synthesizes music, engine thrust and feedback after a gesture. Pause stops sound and simulation. Music and effects have separate switches.
- The build checks SHA-256 for both distributed Three.js modules and the MIT license against release r180. The compiler and production server need no CDN. Geometry, shader work and synthesized sound for this scene are original.

## Verification and limits

Run `npm ci --ignore-scripts`, `npm run lint`, `npm test` and `npm run build`. Serve `dist` as in the README and run `node tests/relay.cjs` with the existing Playwright setup. Browser tests advance the presentation clock and drive public inputs. They cover manual steering, docking, wiring, pause, transmission, checkpoint reload, both forecasts, exit, replay and a WebGL-disabled fallback. Unit tests cover crossed leads, alternative weights, early exit rejection, bad contacts and corrupt saves.

An additional real-time local Chrome check measured 5.5 seconds of steering toward A, starting after the first interactive HUD frame. Windows reported Intel HD Graphics 520 via ANGLE. These are short samples of animation callbacks with the game rendering, not hardware-wide guarantees.

| Viewport | Graphics buffer | Navigation to ready | Mean callbacks/s |
|---|---|---|---|
| 1280 × 720 | 1280 × 720 | 1.79 s | 60.0 |
| 390 × 844 touch emulation | 624 × 1350 | 1.05 s | 59.3 |

Phone tests used the same desktop GPU. Physical iOS and Android, extended thermal load, assistive technology and human learning outcomes remain unverified. The new 3D automation targets Chromium. Other browser tests on the campaign do not establish support for this 3D scene. This is a review build for one level.
