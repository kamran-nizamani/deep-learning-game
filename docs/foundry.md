# Foundry field manual and implementation notes

[Entry and controls](../README.md) · [Preimplementation audit and sources](foundry-decisions.md) · [Original course references](curriculum.md)

## Operating the first lab

Drag the cyan block onto A, or lift it with F, walk to the matching mount and use E. Repeat for B. Carry coils into the two weight rings. Either coil fits either connection. Install the offset and the activation prism. The core sends two products, an accumulating sum, the offset and the activation. Pause a pulse to inspect it, step backwards or replay the last send. Pick a module back up, rotate it and reinstall it to change the computation. An adjacent installed part also accepts R.

One repair starts at 2×1 + 3×(−1) + 1 = 0. ReLU returns 0. Turning the first weight to 2 yields 4 − 3 + 1 = 2. The output check accepts any configuration that produces the target. An unconnected weight is a missing component, even if its intended value is zero.

## Deck atlas

Numbers on the left are play order. Source numbers refer to the original 30 topics, which remain available in the practice archive. The last three decks extend the syllabus.

| Deck | Source | Physical operation and release condition |
|---|---|---|
| 01 First light | 5 | Carry six parts, wire the neuron and achieve two units after activation. |
| 02 Signal exchange | 1 | Route labels, points and rewards to a fit, centroid and terminal value update. |
| 03 Rescue radar | 2 | Sweep scores at a movable threshold. Isolate live signals with full precision and recall. |
| 04 Slice crane | 3 | Attach clamps to a continuous span and lift a tensor slice with the specified shape and mass. |
| 05 Pixel loom | 4 | Weave a row-major image, normalize pixels and pack a partial final batch. |
| 06 Twin locks | 6 | Install a bias, excite switches and verify the AND truth table. |
| 07 Split beam | 7 | Connect complementary hidden units. Reconstruct XOR for all four inputs. |
| 08 Negative space | 8 | Probe four nonlinear chambers at −2. Retrieve the strongest negative signal. |
| 09 Class compass | 9 | Carry logit charge to a class. Inspect normalization and target cross entropy. |
| 10 Impact reactor | 10 | Measure outlier costs, inspect a binary probe and meet joint MSE and Huber limits. |
| 11 Twin basins | 11 | Explore the double well (x²−1)² + z². Probe the saddle, change initial side and compare three rates. |
| 12 Reverse current | 12 | Trace the adjoint back through ReLU and update both scalar weights using the chain rule. |
| 13 Fading echo | 13 | Probe a deep sigmoid path. Install the identity path to restore the input gradient. |
| 14 Quarantine | 14 | Partition samples by engine, keeping correlated records together. |
| 15 Synapse press | 15 | Join dense banks under a parameter budget including bias. |
| 16 Word loom | 16 | Visit tokens in sentence order and build a binary presence vector. |
| 17 Fog line | 17 | Route probability carriers through a rejection band around the decision threshold. |
| 18 Weight anchors | 18 | Compare the L2 gradient step to L1 soft thresholding. Lock the sparse result. |
| 19 Time vault | 19 | Advance recorded scalar weights, watch computed validation loss, brake after two rises and restore the minimum. |
| 20 Edge walker | 20 | Move a 3 × 3 cross-correlation head between four stride-two windows. Read row products and carry a peak feature. |
| 21 Border forge | 21 | Install a border and adjust the step and channel count to produce the required feature volume. |
| 22 Heat press | 22 | Move a two-pixel-wide reducer over thermal data. Preserve local maxima. |
| 23 Vision tower | 23 | Assemble convolution, rectification and pooling before the dense readout. |
| 24 Phrase rail | 24 | Cut overlapping bigrams and inspect embedding lookup and mean pooling. |
| 25 Echo courier | 25 | Carry the last hidden state through ordered recurrent inputs. |
| 26 Memory forge | 26 | Allocate gate banks and freeze embeddings within a trainable parameter budget. |
| 27 Four currents | 27 | Energize forget, input, candidate and output paths on a two-slot LSTM. |
| 28 Cell splicer | 28 | Route retention and writing separately. Verify each tap and combine the memory paths. |
| 29 Engine watch | 29 | Slide clamps over one engine. Evaluate fixed predictions against capped remaining life using RMSE. |
| 30 Distress signal | 30 | Train a seeded binary classifier with mini-batches. Select on validation and inspect held-out results. |
| 31 Context skyline | extension | Build Q, K and V projections. Reweight three tokens with single-head scaled dot-product attention. |
| 32 The learning engine | extension | Install data and a 2–2–1 network. Train all nine parameters until BCE and prediction constraints agree. |
| 33 Dawn transmitter | extension | Decode a seeded autoregressive bigram stream by controlling sampling temperature. |

## Runtime boundaries

- `foundry/main.ts` owns the rendering surface, input dispatch, profile, menu and transition lifecycle. `foundry/engine.ts` owns fixed 60 Hz simulation, reach, gravity, acceleration, carrying, mounting, collision and trace playback. A click requests a physical approach. Manual motion cancels it. Automated travel can hop over short obstacles. The simulation uses bounded kinematic contacts, without a rigid-body dynamics library.
- `foundry/stage.ts` owns the procedural industrial docks, planet shader, district scenery, projected shadows, character, machine articulation, pulses, camera and disposal. `src/relay-kit.js` provides geometry instancing. `foundry/overlay.ts` projects machine labels and touch regions. The sky and dust are atmospheric. Data impulses follow the current operation from one station to another. Zero, positive and negative values have independent color and text cues.
- `foundry/world.ts` specifies the transition order. The mission modules build rooms from a common vocabulary of cargo, sockets, rotors, floor plates, cores, links, logs and gates. They include calculations, hint text and conditions. They import no browser or graphics API. Inputs produce ordered numerical events. Replaying a training event does not train a second time. Field Kit exposes the latest computation and training logs.
- `src/math.js` and `src/stop.js` are unchanged. LSTM exercises retain the worksheet's two-decimal intermediate rounding. Formatting rounds displayed values in other exercises. The XOR trainer uses full-batch BCE gradients through two tanh units and a sigmoid head. Its nine gradients are tested individually by central differences. The distress classifier is a separate mini-batch exercise with validation and test splits.
- Sound uses the original Web Audio score, effect and motor voices plus stereo cues based on projected equipment position. It starts after a gesture. Settings persist locally alongside deck progress. The profile uses `neural-foundry-1` and retains separate saves per room. A trace interrupted by page unload resumes from the preceding stable checkpoint. Clearing site data deletes the profile. There is no cloud synchronization.
- The old frontend is at `practice.html`. The default URL serves the new world. Old hash practice links redirect to the archive. The independent Forge, Reef and Relay editions remain available.

## QA and limits

Run `npm test` for numerical, state, navigation, corruption and checkpoint cases. `tests/routes.json` is read only by tests. It is excluded from the browser build. `tests/world.cjs` drives the real renderer through mouse, keyboard and touchscreen input. It observes canvas hit rectangles and advances animation callbacks on a test clock. This checks interaction and progression, not human comprehension or real-time speed. `tests/reference.py` checks existing math with NumPy. `tests/oracles.test.ts` adds finite difference, kernel, attention, pooling and recurrent fixtures.

This is a stylized browser game. It uses a shared modular station with gated room transitions, a common set of controls and distinct computation rules. Some rooms are short apparatus exercises. Its small deterministic examples do not implement full dataset or foundation-model training. The attention deck is a single-head calculation, and the sampler is a separate bigram model. The new 3D browser tests run in Chromium. Phone emulation uses the computer's GPU. Physical devices, extended thermal performance, complete screen-reader navigation and measured classroom learning outcomes need separate validation.
