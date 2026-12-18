# Signal Isles · curriculum map v1

Rows describe equivalent exercises. References identify slide ranges or activity sections in privately supplied materials. An ID is a campaign mission, not an assertion that every slide or notebook lab has been reproduced. All missions are open in practice. Campaign entry requires the preceding ID.

ID | Source | Mission / outcome | Notation | Mechanic | Oracle / assessment | Difficulty | Prerequisite | Hints / alternatives | Evidence / status
---|---|---|---|---|---|---|---|---|---
1 | Foundations 3–8 + Notes 1–14 | Learning routes · Route examples by feedback | labels / clusters / rewards | input sort | supervision | intro | none | H / A | Implemented · mission fixture + browser journey
2 | Foundations 9–15 + Notes 80 | Signal audit · Read mistakes at a threshold | TP / (TP + FP), TP / (TP + FN) | confusion table | ratios | intro | 1 | H / A | Implemented · mission fixture + browser journey
3 | Ch2 9–15 + L03 2–25 | Tensor ferry · Slice an image batch and identify axes | shape, stop − start | 3D slice stack | shape | intro | 2 | H / A | Implemented · mission fixture + browser journey
4 | Ch2 3–8 + Foundations 16–24 | Digit dock · Flatten and scale a digit, count batches | x / 255, ceil(N / B) | pixel sample | normalization | intro | 3 | H / A | Implemented · mission fixture + browser journey
5 | L03 26–37 + Neuron 1–13 | Weighted wires · Inspect a weighted sum with bias | z = Σ xᵢwᵢ + b | weighted edges | dot product | intro | 4 | H / A | Implemented · mission fixture + browser journey
6 | Neuron 14–17 | Logic lights · Build an AND or OR perceptron | step(z ≥ 0) | truth table | all four rows | intro | 5 | H / A | Implemented · mission fixture + browser journey
7 | Neuron 18–25 | Hidden bridge · Follow a two-layer network | ReLU(XW + b) | network inspection | hidden and output | core | 6 | H / A | Implemented · mission fixture + browser journey
8 | Activations 3–23 | Activation lab · Compare response and local slope | σ, tanh, ReLU, Leaky ReLU | function plot | value and slope | core | 7 | H / A | Implemented · mission fixture + browser journey
9 | Activations 20–22, 35–38 | Class compass · Normalize scores and price a misclassification | softmax, −ln(pᵧ) | class bars | probability and loss | core | 8 | H / A | Implemented · mission fixture + browser journey
10 | Activations 24–34, 38 + L05 55–58 | Loss gauge · Choose the right reduction | MAE / MSE / Huber / BCE | error bars | aggregate loss | core | 9 | H / A | Implemented · mission fixture + browser journey
11 | L04 5–13 | Downhill · Take a real descent step | w − η∇L | parabola | next parameter | core | 10 | H / A | Implemented · mission fixture + browser journey
12 | L04 14–20 + Neuron 25 | Reverse current · Backpropagate through a scalar graph | 2(z−y)x | reverse edges | both gradients and updates | core | 11 | H / A | Implemented · mission fixture + browser journey
13 | L05 1–17 | Fading signal · Trace sigmoid derivatives over depth | h(1−h) | reverse ladder | first gradient | core | 12 | H / A | Implemented · mission fixture + browser journey
14 | L05 18–32, 47–53 + IMDB B split | Split cargo · Keep the test set unseen | N − nᵥ − nₜ | allocation | partition sizes | core | 13 | H / A | Implemented · mission fixture + browser journey
15 | L05 33–44, 79–83, 92 + IMDB B params | Dense workshop · Count weights and biases | (in + 1) out | layer assembly | per layer and total | core | 14 | H / A | Implemented · mission fixture + browser journey
16 | L05 65–78 + IMDB A,B,C | Review loom · Encode token presence | X[i,j] = 1 | toggle word positions | multi-hot vector | core | 15 | H / A | Implemented · mission fixture + browser journey
17 | L05 54, 91 + IMDB B predictions | Decision buoy · Apply decision threshold and uncertainty | p ≥ τ | probability strip | labels and closest | core | 16 | H / A | Implemented · mission fixture + browser journey
18 | Regularization 2–7, 10, 12–13 | Weight anchors · Compare penalties and shrinkage | λΣ abs(w), λΣw² | weight bars | penalty and total | core | 17 | H / A | Implemented · mission fixture + browser journey
19 | Regularization 8–9, 11 + L05 45–52, 84–90 | Early stopping · Stop and restore weights | argmin validation loss | epoch chart | patience and checkpoint | core | 18 | H / A | Implemented · mission fixture + browser journey
20 | CNN 2–21 | Edge finder · Scan for edges | Σ patch ⊙ K | sliding stencil | feature map | advanced | 19 | H / A | Implemented · mission fixture + browser journey
21 | CNN 22–33 | Stride crossing · Combine padding, stride and channels | floor((n+2p−k)/s)+1 | padded scan | shape and weights | advanced | 20 | H / A | Implemented · mission fixture + browser journey
22 | CNN 34–39 | Pooling tide · Shrink a map | maximum / mean | window reducer | pooled map | advanced | 21 | H / A | Implemented · mission fixture + browser journey
23 | CNN 40–44 | Vision tower · Compose convolution, activation, pooling and dense prediction | H × W × C | network pipeline | flatten and class | advanced | 22 | H / A | Implemented · mission fixture + browser journey
24 | RNN 3–29, 53–68 | Word trails · Tokenize and look up vectors | T − n + 1 | token strip | n-grams and embeddings | advanced | 23 | H / A | Implemented · mission fixture + browser journey
25 | RNN 30–41 | Echo loop · Carry state through ordered inputs | tanh(Wx + Uh + b) | unrolled path | hidden and probability | advanced | 24 | H / A | Implemented · mission fixture + browser journey
26 | RNN 42–56, 66 + LSTM 29–32 | Memory budget · Separate trainable and frozen parameters | gH(D + H + 1) | memory bank | model counts | advanced | 25 | H / A | Implemented · mission fixture + browser journey
27 | LSTM 1–21, 33–37 + Worksheet 1–3 | Gate station · Compute four gate paths on two slots | σ / tanh(W[h,x]+b) | gate selector | row scores and activations | advanced | 26 | H / A | Implemented · mission fixture + browser journey
28 | LSTM 22–28 + Worksheet 4–6 | Memory beacon · Combine kept and written content | c = f⊙c₀ + i⊙g, h = o⊙tanh(c) | parallel memory lanes | two cell and hidden states | advanced | 27 | H / A | Implemented · mission fixture + browser journey
29 | Maintenance notebook steps 3–5 | Engine watch · Form windows without unit leakage, estimate remaining life | T − W + 1, capped RUL, RMSE | cycle timeline | window count, RUL and error | advanced | 28 | H / A | Implemented · mission fixture + browser journey
30 | L05 33–64, 92 + Regularization | Final transmission · Train and select a distress classifier | mini-batch SGD, BCE | training and held-out run | chosen checkpoint and test metrics | advanced | 29 | H / A | Implemented · mission fixture + browser journey

Each row is covered by name in tests/missions.test.js and two runs in tests/browser.cjs. These checks cover the illustrated outcome and are not independent instructor approval of the source exercises.

H = principle → intermediate → next action → optional worked trace. A = equivalent numeric forms within the displayed precision, or any valid construction meeting all checks. See test suite for automated coverage.

Source key (received December 18, 2026). Foundations covers the two matching introductory lecture text exports. Ch2 covers Chapter 2. Notes refers to sections in the lectures 1–5 revision PDF. L03, L04 and L05 are numbered lectures. Neuron, Activations, CNN, RNN, LSTM and Regularization are the six subject decks. IMDB, Worksheet and Maintenance are the quiz, two-slot activity and predictive maintenance notebook.

## Design and open review

The filter offset, gradient direction, two LSTM paths and distinction between best epoch and stop epoch all require keeping several intermediate quantities aligned. Start with the early stopping chart. Keep the same controls across scenes, use original procedural terrain, and compute small examples locally. Test wrong and alternate answers, replay, persistence, mobile layout and the full progression.

The quiz numbering and answer key diverge. Use the mathematical definitions. A vocabulary limit bounds an index but does not prove that the largest possible index occurs. L04 has graphics-dependent derivations, so each reconstruction names its loss convention. The worksheet uses intermediate rounding. Model training on full corpora, instructor review of every equivalent and final publication remain separate checks. No original course files or keys belong in this repository.
