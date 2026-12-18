# Engineering record

## Why this design

Small deterministic numerical models fit inside a static client. Plain ECMAScript modules avoid a build-time transpiler, a remote Python execution service and a per-frame 3D rendering loop. The tradeoff is that runtime guards and fixtures carry most of the type-safety burden. Strict TypeScript checking remains open. The server copies an explicit runtime file set. Vercel builds from the repository root with npm run build and serves dist. No runtime credentials, analytics or remote fonts are required.

- src/lessons.js holds chapter boundaries and guide metadata. Its zero-based positions correspond to the one-based curriculum map.
- src/problems.js constructs the exercise from ID, case and bounded options. Each output includes labels, full precision answers, hints, evidence steps and short Python-style teaching snippets. The browser runs the JavaScript equivalents.
- src/math.js and src/stop.js perform the calculations and numeric checks. src/early.js defines the illustrative patience traces. src/chart.js and src/visual.js render the derived values. CSS and the DOM handle focus, charts and cells without WebGL.
- src/app.js coordinates the title, map, play, feedback, trace playback and accessible dialogs. Input changes invalidate the preceding prediction. A completed second case lights one beacon. Assisted status is separate from independent completion. Trace timers stop on navigation.
- src/save.js validates local schema 1, keeps the campaign checkpoint during practice and derives access from contiguous completion. Unsupported saves recover to defaults. Reload after a competing tab updates a newer revision. Browser storage can be cleared and is not a secure assessment record.

## Numerical contract

- Zero-based indexing for tensors and review bits. Epochs, missions and memory slots are one-based. The crop stops before its end index. A Dense offset is one bias per output unit. The hidden bridge uses weight rows, one per output.
- Single-image convolution uses unflipped cross-correlation. The filter bank shape exercise counts input channels and a scalar bias per filter. The numerical scanner uses square single-channel arrays and symmetric integer padding. Pooling uses non-overlapping windows. Output order is row-major.
- Training uses a deterministic Park–Miller sequence, a 24/8/8 split, fixed-order mini-batch SGD, sigmoid output, mean binary cross-entropy and optional L2 excluding bias. History reports data loss without the penalty. The selected checkpoint minimizes validation loss. The test split is used only for scoring, not by the optimizer. Repeatedly tuning the demonstration after seeing test scores invalidates a holdout interpretation.
- Early stopping uses strict loss improvement. A tie increments wait. The epoch reaching patience is included. Restore the best seen epoch. A supplied curve may show hypothetical results beyond stopping.
- The LSTM slot exercise rounds every product in the cell update, gate output, cell state, tanh and output to two decimals. It uses direct sigmoid and tanh evaluated on the displayed scores. The cell parameter budget assumes one bias per gate. Matrix operations use JavaScript numbers. Other missions normally round only for display.
- The answer checker accepts signed decimals and scientific notation. Default absolute error limit is 0.00501 for noninteger answers. Integers are exact. Fading signal uses 0.0000051. The rounded LSTM slot check uses 0.00001. Construction checks additionally require valid routing, bit positions, threshold behavior or model selections.

## Tests and measurements

The 38 Node tests cover default-case regression fixtures for all 30 IDs, option sweeps over six cases, input guards, gradient finite differences, checkpoint patience, stable large-logit softmax, padding, numerical tolerances, variability and stale save recovery. The browser test uses the problem generator for its numeric submissions and independent construction choices. It exercises the interface, not an independent proof of the answers. Separate hand calculations and gradient checks cover representative operations.

[CI baseline](https://github.com/kamran-nizamani/deep-learning-game/actions/runs/50316654720) completed both rounds of each mission on Chromium 145, Firefox 146 and WebKit 26 on Ubuntu 24.04. The initial 13 runtime assets were 82,418 bytes uncompressed and 36,032 bytes gzip estimated per file. At the opening heading on loopback the CI readings were 102 ms, 303 ms and 103 ms respectively. The development host ran Chrome 159 on Windows. Viewport coverage includes 360 × 780, 844 × 390, 768 × 1024, 1366 × 768 and 1920 × 1080. The browser workflow checks for document overflow and console exceptions and follows pause, retry, hints, reload, settings, review and reset. These are synthetic checks. Physical phone performance, formal accessibility, screen readers, classroom usability, constrained network performance and sustained frame-time profiles are open.

| Issue | Reproduction and cause | Fix and check |
|---|---|---|
| UI-01 major | At desktop width a shared class put the body and mission into grids, halving the space | Scope layout to main. Reinspect the chart and responsive checks |
| QA-02 medium | An IMDB test asserted successful construction before setting the token bits | Supply the matching fixture and exercise individual toggles |
| CI-03 major | The default Ubuntu runner moved ahead of the pinned browser support | Pin Ubuntu 24.04 and rerun all three engines |
| QA-04 medium | A standalone chart without optional picker state failed to render | Read optional picker state defensively and render every option in the mission sweep |

## Art, attribution and privacy

All game artwork is generated by src/world.js and src/visual.js using seeded projected polygons and SVG. The title uses an orthographic low-poly illustration. Charts, grids and DOM controls carry the learning interactions. No separate asset export is needed. src/audio.js synthesizes notes and ambient tones after opt-in. The system supplies Georgia, Segoe UI, Consolas and fallbacks. No font files or music recordings are distributed. Screenshots come from the automated browser journey.

[Sculta](https://github.com/Doppler999/sculta--3d-blender-small-for-ai/tree/1b28ee53291deb2b0aa285cbb37bf9c79d17bdf3) was a reference only. Its README reports about 1.7 MB for its native Rust modeling engine and describes WASM, GLB, mesh operations and GPL-3.0-or-later. No binary was executed, weighed or bundled. The browser redraws teaching geometry from values directly. There are no third-party game assets. Playwright is a test-only dependency. Deployment hosts can record normal request metadata. Owner review of terms and a project license remain open.

## Release checklist and recovery

Verify the Kamran project and expected head before deployment. Run npm ci, lint, test, build, and the browser suite. Inspect the Vercel preview logs for the Git SHA and build bytes. Open the title, practice link 19, filter and gate labs, use a phone-size viewport, and verify reload and reset. Production should only receive an approved version. Check the public domain, default branch, logs and exact SHA after release. If a regression occurs, choose the last verified production deployment in the project dashboard and use rollback, then revert the faulty change on a review branch. Never force push shared history.

The campaign is a teaching adaptation. The 30 rows are outcomes rather than an exact problem count. Full data downloads, training complete Keras or PyTorch notebooks, historical lecture result reproduction, formal course sign-off and line-by-line confirmation of image-only source derivations remain outside this beta.