
# Neural Foundry • pre-build review, 19 December 2026

## Audit and release boundary

Main e050b3e still launches Signal Isles. Review head 50b45cd adds Storm Relay. Build on that tree, make the world the default and preserve old exercise links and stored progress. No classroom materials, keys or credentials enter the build.

| Area reviewed | Finding and decision |
|---|---|
| index, app, style, problems, lessons, visual, world, early, chart, audio, save, stop | All 30 cases eventually use DOM choices or fields, then an answer check. Navigation, trace and chart controls do not change that rule. Direct captures of Weighted wires, Edge finder and Final transmission exposed 4, 10 and 11 form controls. Archive as optional practice and preserve old hash links. Retain lesson scope and math, never use the answer fields as the new simulation. |
| Forge entry and five modules | Routing and two-case validation are useful, though limited to one graph. Preserve the independent 2D rescue as a fallback. |
| Reef entry and six modules | Genuine filtering already exists in a separate WebGL pipeline. Do not import a second renderer. Bring scanning into the shared world. |
| Relay entry and seven modules | Physical links and instrument readback work. There is no walkable assembly lab or cross-room state. Reuse the batch/resource factory and synthesizer. Replace the vessel, travel model, gain buttons and guided signal puzzle. |
| math, stop, reference, course mapping, root design notes | Keep the verified stable sigmoid, dot, softmax, scan, LSTM conventions and learning fixtures. The original scope is small browser examples. Training on full external corpora and institutional validation are separate. No TODO markers in source amount to a feature inventory. Missing features are the playable world, inventory, component placement, transfer and inspection. |
| Build, serve, lint, workflow, browser and unit tests | Keep same-origin modules and CSP, size check, isolated browser profiles and regression tests. Update the old test URL. Require a new test that drives simulation by actual input independently of the legacy answer fixtures. |

## Game design research translated into work

- [Valve on Portal](https://www.gamedeveloper.com/design/thinking-with-portals-creating-valve-s-new-ip) and [The Witness design discussion](https://www.gamedeveloper.com/business/bearing-i-witness-i-) motivate teaching one spatial rule, then combining it with a second. Place a loose signal next to a broken line. Reuse its footprint on the missing mount. A dark door at the end is a visible reason to finish. Use playthroughs to find confusing sightlines.
- [Minecraft controls](https://www.minecraft.net/en-us/article/minecraft-controls) and [Valve interview on physical interaction](https://www.engadget.com/2020-03-31-half-life-alyx-valve-interview-vr.html) inform consistent reach, a visible held part, rotate, place, and a forgiving assisted approach on a flat screen. Preserve direct movement. No copied art, names, levels or audio.
- [Human Resource Machine](https://tomorrowcorporation.com/humanresourcemachine) makes execution legible by moving the things being processed. [Factorio onboarding](https://www.factorio.com/blog/post/fff-284) suggests removing unrelated steps from the first production loop. Show operands and move a signal over the connection that produced the result. Preserve failed machines for local repair.
- [PhET implicit scaffolding](https://arxiv.org/abs/1306.6544) informs contextual prompts, constraints, reversible experiments and hints on demand. Limit competing demands to one current objective and one current computation. Progress unlocks travel, not a currency. Avoid mandatory time gates or penalties for trying a bad weight.
- [Game feel research](https://dl.digra.org/index.php/dl/article/view/936) and [level design principles](https://www.gamedeveloper.com/design/ten-principles-of-good-level-design-part-2-) motivate immediate pickup feedback, ease-out motion, a short impact chord, construction sparks, change of machine state and a visible path out. Pair color with names, shape and numeric readback. Effects can be reduced.
- [Three geometry batching](https://threejs.org/docs/pages/InstancedMesh.html), [point effects](https://threejs.org/docs/pages/Points.html), [custom shading](https://threejs.org/docs/pages/ShaderMaterial.html) and [Web Audio spatialization](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Web_audio_spatialization_basics) support procedural geometry, shared materials, a generated sky, mechanical animation and location cues. Reuse geometry per room, avoid a large asset download, and cap drawing resolution.

## Technology screen

The [earlier engine comparison](storm-relay-stack.md) covers Phaser, Pixi, Godot, PlayCanvas and Babylon. This iteration needs walkable 3D scenes plus independent math. Review used public project metadata, licenses, integration requirements and existing tests. It is not a head-to-head engine benchmark. Use pinned versions, upstream checksums for the shipped renderer and no online CDN.

| Candidates | Choice, cost and maintenance |
|---|---|
| [TypeScript](https://github.com/microsoft/TypeScript) (Apache 2), Node 24, [Vite](https://vite.dev/guide/features.html) (MIT) | Use erasable TS for the world and computational logic, CI type checking and [Node stripping](https://nodejs.org/api/typescript.html) for browser modules. Node stripping alone provides no type check. Keep the existing static build. Vite HMR is useful but adds a second build transform. No player account server. |
| React, [R3F](https://r3f.docs.pmnd.rs/advanced/pitfalls), [Drei](https://drei.docs.pmnd.rs/) (MIT) | Useful for a large stateful menu tree. Existing instancing and imperative render loop fit direct Three.js. Avoid a second lifecycle, reconciler and extra runtime requirements. The menus are small. |
| [Three](https://github.com/mrdoob/three.js) (MIT), GLSL, [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) | Keep tested r180 WebGL 2 and GLSL. Use projected contact shadows for moving objects and static emissive lighting. WebGPU would add a second backend and device coverage burden. Preserve a fallback link. |
| [Rapier](https://rapier.rs/docs/user_guides/javascript/character_controller/) (Apache 2) | Useful for rigid stacks and articulated machinery. Here the solids are simple and the puzzle needs exact snap positions. Use fixed steps, bounded planar collision, gravity, reach and constrained carrying. No WASM initialization. |
| [GSAP](https://gsap.com/community/standard-license/), [Howler](https://howlerjs.com/) (MIT) | GSAP has separate standard terms. Use the same simulation clock for interpolation, pulse and camera so replay and freezing agree. Existing Web Audio voices can pan and change pitch without loading sound files. |
| Zustand, [XState](https://stately.ai/docs/xstate) (MIT) | Both useful for shared UI state. A finite set of explicit scene modes, serializable room state and independent step records avoid duplicating authoritative values. |
| [TensorFlow.js](https://www.tensorflow.org/js/guide/train_models) (Apache 2) | Full tensor backends suit bigger models. Small matrices, explicit gradients and intermediate values make CPU calculations easier to inspect. Check against numerical differences and known values. [LSTM equations](https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html) and [attention](https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html) are references. |
| Blender (GPL application), [glTF/GLB](https://www.khronos.org/gltf/) | Suitable for bespoke rigged characters. Construct the first library with procedural meshes instead. No third-party asset pack, importer, textures or unrelated licenses. |
| [Vitest](https://vitest.dev/guide/) (MIT), [Playwright](https://playwright.dev/docs/trace-viewer) (Apache 2) | Keep Node test runner and Playwright automation. A second test runner is unnecessary. Separate simulated-clock acceptance from actual timing. Phone emulation is not physical device validation. |

## Sequence

Verify a neutral workshop and interaction primitives first. Then build and play the first two-channel neuron through failure, repair and unlock before creating further missions. Expand in coherent regions, gate production on local and CI checks, verify the deployed root and preserve a recovery route.
