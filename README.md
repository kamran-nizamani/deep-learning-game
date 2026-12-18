# Signal Isles

[Play the game](https://deep-learning-game.vercel.app) · [Early stopping](https://deep-learning-game.vercel.app/#practice/19) · [CNN filter](https://deep-learning-game.vercel.app/#practice/20) · [LSTM memory](https://deep-learning-game.vercel.app/#practice/28)

![The Signal Isles opening scene](docs/opening.webp)

A browser game about repairing beacons with neural network calculations. Follow 30 missions across five islands or jump into a practice problem. Every mission has an English explanation, an optional Roman Urdu tip, adjustable inputs, a staged hint sequence and an operation trace. The final mission fits a small sigmoid classifier on seeded synthetic data.

## Storm Relay · 3D playtest

On the playtest branch, open [Storm Relay](http://127.0.0.1:4173/relay.html) after starting the local server, or append `/relay.html` to the preview URL. [Engine comparison and architecture decision](docs/storm-relay-stack.md) · [mission and test notes](docs/storm-relay.md).

Pilot a skimmer with WASD or the arrow keys. Tap a marker or press 1–5 to approach a station. Space hooks, attaches and sends. Q and E tune a nearby weight or bias. Hold a transmission with Space and use Q and E to inspect each operation. F shows the map. Drag the water to orbit, scroll or pinch to zoom. Escape opens the instructions and sound controls. H offers a hint.

## Try a short demonstration

Open [Early stopping](https://deep-learning-game.vercel.app/#practice/19). Look for the lowest validation loss so far. Mark **Stop** after two consecutive misses and **Restore** at the best checkpoint. Check the prediction, then inspect each epoch and change the patience. Use **Change case** to try a curve where a later recovery might happen after the training run has stopped.

![Training and validation with the early stopping exercise](docs/mission19.webp)

In [Edge finder](https://deep-learning-game.vercel.app/#practice/20), choose a landing, multiply the aligned entries and fill the map. Inspect the signed product grid. The [two-slot memory exercise](https://deep-learning-game.vercel.app/#practice/28) asks you to combine retained and written content separately for each slot.

![CNN kernel and feature map](docs/mission20.webp)

## Controls

- Set sail to try the tutorial. Continue restores the last campaign checkpoint. Finish two cases to light a beacon. The second case determines guided or solo status.
- Use Tab, Enter, touch or a mouse. Escape pauses a mission or closes a dialog. Use Inspect for a step-by-step solution, Back or Step for manual playback and Replay to run it automatically.
- Search the Field guide to practice individual concepts. A practice link has the form `/#practice/19` with a one-based mission number.
- Settings controls sound, motion, graphics, text size, Roman Urdu tips and reset. Saves stay in this browser. Use one active tab.
- [Mobile LSTM walkthrough screenshot](docs/phone27.webp)

## Run locally

Use Node.js 24 and npm. Storm Relay uses the pinned Three.js renderer. No environment secrets or database are needed. Serve it over HTTP for module loading.

```sh
npm ci
npm run lint
npm test
npm run build
npm run dev
```

Open http://127.0.0.1:4173. For the built version run `node scripts/serve.js dist` instead of the development server.

Run browser tests with the built server already listening. Use a separate shell.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium firefox webkit
npm run browser
node tests/relay.cjs
```

Set `ENGINE` to chromium, firefox or webkit. Optional `CHROME_PATH` selects a locally installed Chromium executable. Set `CAPTURE` to an existing screenshot directory. Use `GAME_URL` to test a specific deployment without changing the default local URL. The journey runs in a fresh Playwright context and clears only its own test progress.

## Project notes

- [Mission and source mapping](docs/curriculum.md)
- [Architecture, numerical conventions, QA and deployment](docs/engineering.md)
- [Contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md)

This beta uses original exercises based on provided topics. It does not distribute course decks, worksheets, answer keys, datasets or student records. Full-scale MNIST, IMDB and NASA notebook training and instructor acceptance are outside the verified browser exercises.

## Credits

[Kamran Khan](https://kamrandev.me) · [GitHub](https://github.com/kamran-nizamani) · primary developer

[Amar Jaleel](https://amarjaleel.me) · [GitHub](https://github.com/amarjaleelbanbhan) · co-creator, project brief and curriculum collaboration

No university endorsement is implied. No open-source license has been selected by the owners. See the asset record in the engineering notes.
