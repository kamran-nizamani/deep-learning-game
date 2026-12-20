# Neural Foundry • Signal Isles

**[Play Tidewright — Live](https://deep-learning-game.vercel.app/tidewright.html)**

Climb the lighthouse stairs, follow the uneven clack and replace the damaged gear. Wind the counterweight, then step onto the balcony to watch for a reply from the harbor.

Click or tap the parts directly. On desktop, use WASD to move, Space to wind and H to hide hints. Press C to center the view. On mobile, tap to walk and interact. The pause menu also links to Neural Foundry.

## Neural Foundry campaign

[Enter the station](https://deep-learning-game.vercel.app/index.html) · [Engineering and curriculum](docs/foundry.md) · [Design research](docs/foundry-decisions.md)

Restore a silent computational station. Move an engineer across 33 connected decks. Carry two inputs to a broken neuron, install signed weights, add bias and connect the output chamber. Ignite it, inspect each signal and correct the machine. A working output opens transit to the next deck.

### Controls

| Action | Desktop | Touch |
|---|---|---|
| Move | WASD, arrows, click ground | Tap the floor or drag at the lower left |
| Aim | Drag empty floor, wheel to zoom | Drag the scene, pinch to zoom |
| Approach and use | Click a marker or a component | Tap a marker or a component |
| Carry | F to lift or release, drag part to mount | F or tap part then socket |
| Turn or tune | R near a part or while holding it | Turn button |
| Activate, inspect | E to use, right click to inspect | Use or open Kit to locate equipment |
| Jump | Space | Up arrow |
| View | M for overhead, G for close views | Map and Lens |
| Trace | Space to hold, arrows to step, P to replay | Hold, chevrons, Replay |
| Mission, hints and settings | Tab, H, Escape | Kit, ?, pause |

Visit the transit map from pause to revisit unlocked decks. New Game asks before replacing progress. Restart Deck resets only the current machine. The settings menu includes rebinding, low graphics, reduced motion, larger prompts, sound switches and playback speed. Browser storage is local to the origin and browser profile.

### Run

Use Node 24 and npm. The runtime uses Three.js. TypeScript is a development dependency. The build emits local JavaScript modules, shaders and the Three license. No API key or account is required.

```sh
npm ci --ignore-scripts
npm run typecheck
npm run lint
npm test
npm run build
node scripts/serve.js dist
```

Open http://127.0.0.1:4173/. Run `npm run build` again after editing. In a second terminal with the server running, install the pinned browser driver and play the game.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium firefox webkit
node tests/tide.cjs
node tests/world.cjs
```

`CAPTURE` may point to an existing directory for screenshots and an input log. `CHROME_PATH` selects a local Chromium executable. The new world requires WebGL 2. See the [CI workflow](.github/workflows/game.yml) for older game regression tests.

### Preserved editions

- [Original practice campaign](https://deep-learning-game.vercel.app/practice.html) · [course topic map](docs/curriculum.md)
- [Prism Reef](https://deep-learning-game.vercel.app/reef.html) · [Beacon Forge](https://deep-learning-game.vercel.app/forge.html) · [Storm Relay](https://deep-learning-game.vercel.app/relay.html)

The other root design and audit files describe earlier iterations. This release uses original small datasets and fixtures. It does not redistribute lectures, quizzes or notebooks. No external course provider has certified this game.

## Credits

[Kamran Khan](https://kamrandev.me) · [GitHub](https://github.com/kamran-nizamani) · primary developer

[Amar Jaleel](https://amarjaleel.me) · [GitHub](https://github.com/amarjaleelbanbhan) · co-creator, project brief and curriculum collaboration

No university endorsement is implied. No open-source license has been selected by the owners. See the asset record in the engineering notes.
