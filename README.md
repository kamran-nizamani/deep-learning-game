# Tidewright · The Last Watch

**[Play Tidewright](https://deep-learning-game.vercel.app/)**

Two clean beats. A slip. Bring a lighthouse back into time, follow the answering signal and guide the fleet home through five coastal districts. The lighthouse and the 33 two-part repairs share one journey and one local save.

## Take the watch

Climb with W or tap the stairs. Use WASD to walk, drag or use arrows to look, and use E or tap a part. Trade the chipped wheel on the left rack. Use Space or wind the red handle, then Q or tap the arch. R returns from the balcony. C centers the view. Follow the pulsing cable when the harbor answers.

At the instruments, tap parts or move between them with left and right. Turn with up and down. You can also tap patches on the scanner, cargo frames, sorting chutes and window positions. Mark the brass forecast scale with P or a tap. Pull with Space, then use Space to hold or resume, comma and period to step, R to replay, or End for the final reading. The forecast records your prediction. The simulation judges the apparatus.

The star or H opens the journal. Escape pauses. Saved parts survive a reload. An interrupted calculation restarts at its input. Chapter Select revisits discovered repairs without replacing the main voyage. The same browser profile and site hold your progress. Clearing site data removes that history.

## Build and verification

Node 24 and npm are required. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Serve with `node scripts/serve.js dist`. Only dist is public. WebGL 2 renders the full 3D world. Without it a painted Canvas renderer projects the same camera, machine and voyage.

For the separate browser harness install Playwright as described in [CI](.github/workflows/game.yml). With the server running, use `node tests/coast-routes.cjs`, `node tests/tide-touch.cjs` and `npm run browser`. CAPTURE chooses a screenshot directory. VIDEO records a continuous desktop run with Playwright’s video runtime. [Design, test scope and limitations](docs/tidewright.md).

The exercises use small original examples. Coverage follows the supplied 33 topics. No external course provider has certified the game.

## Credits

[Kamran Khan](https://kamrandev.me) · [GitHub](https://github.com/kamran-nizamani) · primary developer

[Amar Jaleel](https://amarjaleel.me) · [GitHub](https://github.com/amarjaleelbanbhan) · co-creator, project brief and curriculum collaboration

No university endorsement is implied. No open-source license has been selected by the owners. See the asset record in the engineering notes.
