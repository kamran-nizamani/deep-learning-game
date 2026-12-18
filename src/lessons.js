export const lessons=[
  {
    "title": "Learning routes",
    "action": "Route examples by feedback",
    "formula": "labels / clusters / rewards"
  },
  {
    "title": "Signal audit",
    "action": "Read mistakes at a threshold",
    "formula": "TP / (TP + FP), TP / (TP + FN)"
  },
  {
    "title": "Tensor ferry",
    "action": "Slice an image batch and identify axes",
    "formula": "shape, stop − start"
  },
  {
    "title": "Digit dock",
    "action": "Flatten and scale a digit, count batches",
    "formula": "x / 255, ceil(N / B)"
  },
  {
    "title": "Weighted wires",
    "action": "Inspect a weighted sum with bias",
    "formula": "z = Σ xᵢwᵢ + b"
  },
  {
    "title": "Logic lights",
    "action": "Build an AND or OR perceptron",
    "formula": "step(z ≥ 0)"
  },
  {
    "title": "Hidden bridge",
    "action": "Follow a two-layer network",
    "formula": "ReLU(XW + b)"
  },
  {
    "title": "Activation lab",
    "action": "Compare response and local slope",
    "formula": "σ, tanh, ReLU, Leaky ReLU"
  },
  {
    "title": "Class compass",
    "action": "Normalize scores and price a misclassification",
    "formula": "softmax, −ln(pᵧ)"
  },
  {
    "title": "Loss gauge",
    "action": "Choose the right reduction",
    "formula": "MAE / MSE / Huber / BCE"
  },
  {
    "title": "Downhill",
    "action": "Take a real descent step",
    "formula": "w − η∇L"
  },
  {
    "title": "Reverse current",
    "action": "Backpropagate through a scalar graph",
    "formula": "2(z−y)x"
  },
  {
    "title": "Fading signal",
    "action": "Trace sigmoid derivatives over depth",
    "formula": "h(1−h)"
  },
  {
    "title": "Split cargo",
    "action": "Keep the test set unseen",
    "formula": "N − nᵥ − nₜ"
  },
  {
    "title": "Dense workshop",
    "action": "Count weights and biases",
    "formula": "(in + 1) out"
  },
  {
    "title": "Review loom",
    "action": "Encode token presence",
    "formula": "X[i,j] = 1"
  },
  {
    "title": "Decision buoy",
    "action": "Apply decision threshold and uncertainty",
    "formula": "p ≥ τ"
  },
  {
    "title": "Weight anchors",
    "action": "Compare penalties and shrinkage",
    "formula": "λΣ abs(w), λΣw²"
  },
  {
    "title": "Early stopping",
    "action": "Stop and restore weights",
    "formula": "argmin validation loss"
  },
  {
    "title": "Edge finder",
    "action": "Scan for edges",
    "formula": "Σ patch ⊙ K"
  },
  {
    "title": "Stride crossing",
    "action": "Combine padding, stride and channels",
    "formula": "floor((n+2p−k)/s)+1"
  },
  {
    "title": "Pooling tide",
    "action": "Shrink a map",
    "formula": "maximum / mean"
  },
  {
    "title": "Vision tower",
    "action": "Compose convolution, activation, pooling and dense prediction",
    "formula": "H × W × C"
  },
  {
    "title": "Word trails",
    "action": "Tokenize and look up vectors",
    "formula": "T − n + 1"
  },
  {
    "title": "Echo loop",
    "action": "Carry state through ordered inputs",
    "formula": "tanh(Wx + Uh + b)"
  },
  {
    "title": "Memory budget",
    "action": "Separate trainable and frozen parameters",
    "formula": "gH(D + H + 1)"
  },
  {
    "title": "Gate station",
    "action": "Compute four gate paths on two slots",
    "formula": "σ / tanh(W[h,x]+b)"
  },
  {
    "title": "Memory beacon",
    "action": "Combine kept and written content",
    "formula": "c = f⊙c₀ + i⊙g, h = o⊙tanh(c)"
  },
  {
    "title": "Engine watch",
    "action": "Form windows without unit leakage, estimate remaining life",
    "formula": "T − W + 1, capped RUL, RMSE"
  },
  {
    "title": "Final transmission",
    "action": "Train and select a distress classifier",
    "formula": "mini-batch SGD, BCE"
  }
]
export const regions=['First light','Current ridge','Training bay','Prism reef','Memory peak']
export const region=i=>[4,13,19,23,30].findIndex(x=>i<x)
