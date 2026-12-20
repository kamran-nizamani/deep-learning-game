export type Style = "coil" | "plug" | "gate" | "rail" | "lever" | "drum" | "lens" | "clamp" | "switch";
export type Piece = { name: string; labels: string[]; style: Style };
export type Reading = {
  value: number;
  pass: boolean;
  trace: string[];
  why: string;
  plot: number[];
  map?: number[];
};
export type Lesson = {
  title: string;
  job: string;
  term: string;
  kind: string;
  tools: Piece[];
  solution: number[];
  test: (p: number[]) => Reading;
  hint: string;
};
const part = (name: string, style: Style, ...labels: (number | string)[]): Piece => ({
  name,
  style,
  labels: labels.map(String),
});
const dial = (name: string, ...v: (number | string)[]) => part(name, "coil", ...v);
const plug = (name: string) => part(name, "plug", "open", "linked");
const gate = (name: string) => part(name, "gate", "shut", "open");
const fmt = (n: number) => String(+n.toFixed(3));
const list = (a: number[]) => a.map(fmt).join("  ");
const sum = (a: number[]) => a.reduce((v, n) => v + n, 0);
export const softmax = (a: number[]) => {
  const m = Math.max(...a),
    e = a.map((n) => Math.exp(n - m));
  return e.map((n) => n / sum(e));
};
const sig = (v: number) => 1 / (1 + Math.exp(-v));
const out = (value: number, pass: boolean, trace: string[], why: string, plot: number[] = []): Reading => ({
  value,
  pass,
  trace,
  why,
  plot,
});
function job(
  title: string,
  kind: string,
  problem: string,
  term: string,
  hint: string,
  tools: Piece[],
  solution: number[],
  test: Lesson["test"],
): Lesson {
  return { title, kind, job: problem, term, hint, tools, solution, test };
}
export function buildLesson(id: number, round: number, seed: number): Lesson {
  const v = round === 1,
    k = seed % 2;
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const rail = (label: string, n: number) => part(label, "rail", ...range(n));
  const lens = (label: string, ...v: (string | number)[]) => part(label, "lens", ...v);
  const drum = (label: string, ...v: (string | number)[]) => part(label, "drum", ...v);
  const same = (a: number[], b: number[]) =>
    a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
  const truth = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];
  switch (id) {
    case 1: {
      const r = 3 + round;
      return job(
        "Ghost light",
        "circuit",
        "Lamp 2 and reflection " + r + " overlap. Connect both wires and the cell. Send exactly 2.",
        "An artificial neuron multiplies each input by a weight. Bias shifts the sum. ReLU blocks negative totals. Tuning by hand is inference, not training.",
        "A negative coil subtracts the reflection. Watch the raw sum before the gate.",
        [
          plug("Lamp 2"),
          plug("Echo " + r),
          dial("Lamp ×", 0, 1, 2, 3),
          dial("Echo ×", -1, 0, 1),
          part("Bias cell", "lever", "out", "+1", "+2", "0"),
        ],
        [1, 1, 2, 0, r - 2],
        ([a, b, w, e, h]) => {
          const l = 2 * w * a,
            m = r * (e - 1) * b,
            bias = h % 3,
            z = l + m + bias,
            y = Math.max(z, 0),
            wire = !!(a && b && h);
          return out(
            y,
            wire && y === 2,
            [
              "Lamp   " + (a ? "2 × " + w + " = +" + l : "wire detached"),
              "Echo   " + (b ? r + " × " + (e - 1) + " = " + m : "wire detached"),
              "Coils   " + l + " + (" + m + ") = " + (l + m),
              "Bias   " + (l + m) + " + " + bias + " = " + z,
              "ReLU   max(0, " + z + ") = " + y,
            ],
            !wire
              ? "Seat both wires and the bias cell."
              : z < 0
                ? "Raw sum " + z + " falls below zero. The gate blocks it."
                : y > 2
                  ? "Too bright. Reduce a contribution."
                  : "The harbor needs " + (2 - y) + " more.",
            [l, m, bias, z, y],
          );
        },
      );
    }
    case 2: {
      const types = ["tag", "shoal", "bell"],
        a = v ? [1, 2, 0] : [0, 1, 2];
      return job(
        "Three moorings",
        "route",
        "Tow each feed to its engine. Tags teach a target, shoals form groups, bells reward a route.",
        "Supervised learning fits known labels. Clustering finds patterns without labels. Reinforcement uses feedback from actions.",
        "Follow the stamp on each drifting feed to its matching mooring.",
        a.map((n) => part(types[n] + " line", "plug", "loose", "fit", "group", "reward")),
        a.map((x) => x + 1),
        (p) => {
          const fit = v ? 6 : 4,
            points = v ? [2, 4, 9, 11] : [1, 3, 6, 8],
            q = v ? -0.5 : 1;
          const right = a.map((n, i) => +(p[i] === n + 1));
          const lines = [
            "Labeled fit   2 × " + fit + " → " + 2 * fit,
            "Two shoals   " +
              list(points) +
              " → " +
              list([(points[0] + points[1]) / 2, (points[2] + points[3]) / 2]),
            "Bell   Q = 0 + ½ × " + q * 2 + " = " + q,
          ];
          return out(
            sum(right),
            sum(right) === 3,
            a.map((n, i) => (right[i] ? lines[n] : types[n] + " cannot drive this engine.")),
            "Check the loose or mismatched line.",
            right,
          );
        },
      );
    }
    case 3: {
      const scores = v ? [0.19, 0.51, 0.69, 0.92] : [0.22, 0.44, 0.65, 0.9],
        real = v ? [0, 1, 0, 1] : [0, 0, 1, 1];
      return job(
        "Shoal watch",
        "radar",
        v
          ? "A faint rescue flare! Catch both real lamps. Allow just one false alarm."
          : "Keep both boats visible without waking the gulls. Reject both false echoes.",
        "Precision counts real calls among alarms. Recall counts found boats among all boats.",
        "A lower cutoff catches weaker lights but can admit more echoes.",
        [dial("Cutoff", 0.1, 0.4, 0.6, 0.8)],
        [v ? 1 : 2],
        ([i]) => {
          const t = [0.1, 0.4, 0.6, 0.8][i],
            lit = scores.map((x) => +(x >= t)),
            tp = sum(lit.map((x, j) => x * real[j])),
            fp = sum(lit) - tp,
            miss = 2 - tp;
          return out(
            tp,
            !miss && fp <= round,
            [
              "Real lamps   " + list(real),
              "At ≥ " + t + "   " + list(lit),
              "Missed " + miss + "   ·   false alarms " + fp,
              "Precision " + fmt(tp / sum(lit)) + "   ·   recall " + tp / 2,
            ],
            miss ? "Missed " + miss + ". Lower the cutoff." : fp + " false alarms. Raise the cutoff.",
            scores.map((x, j) => (real[j] ? x : -x)),
          );
        },
      );
    }
    case 4: {
      const pick = v ? 13 + k : 5 + k,
        target = v ? [k, 1, 1] : [1 + k, 1, 0];
      return job(
        "Cargo in time",
        "crane",
        "Lift crate " +
          pick +
          " from two decks of 3 × 3. " +
          (v ? "The crane faces south. Both axes are reversed." : "Look above and below."),
        "A tensor has axes. Fix time to slice a frame, then index its row and column.",
        "Move the hook over the crate. Coordinates start at zero.",
        [rail("Column", 3), rail("Row", 3), rail("Time", 2)],
        target,
        ([x, y, t]) => {
          const slice = range(9).map((i) => 9 * t + i + 1),
            r = y * 3 + x;
          return out(
            slice[r],
            slice[r] === pick,
            [
              "Shape  [2, 3, 3]",
              "Frame " + t + "   →   [3, 3]",
              "Row " + y + "   →   " + list(slice.slice(3 * y, 3 * y + 3)),
              "Column " + x + "   →   " + slice[r],
            ],
            "Hook at " + slice[r] + ". Look for " + pick + ".",
            v ? slice.reverse() : slice,
          );
        },
      );
    }
    case 5: {
      const image = [0, 1, 0, 0, 1, 1, 0, 0, 1],
        scale = v ? 15 : 255;
      return job(
        "Glass negative",
        "image",
        "Rebuild the flag 010 / 011 / 001 from the scan. White reads " +
          scale +
          ". " +
          (v ? "Scanner travels down first." : "Scanner travels right first."),
        "Flattening records pixels in order. Normalizing divides by the sensor maximum.",
        "Read rows or columns in the same order as the scanner.",
        [drum("Feed", "rows", "cols"), lens("Divide", 1, 255, 15)],
        v ? [1, 2] : [0, 1],
        ([axis, s]) => {
          const transpose = (a: number[]) => range(9).map((i) => a[(i % 3) * 3 + Math.floor(i / 3)]);
          const raw = (v ? transpose(image) : image).map((x) => x * scale),
            d = [1, 255, 15][s],
            a = (axis ? transpose(raw) : raw).map((x) => x / d);
          return out(
            Math.max(...a),
            same(a, image),
            [
              "Film   " + list(raw),
              "White   " + scale + " ÷ " + d + " = " + fmt(scale / d),
              "Rebuilt   " + a.map(fmt).join(" "),
            ],
            scale !== d ? "White must map to 1." : "The bright corner moved. Reverse the read order.",
            a.map((n) => +fmt(n)),
          );
        },
      );
    }
    case 6: {
      const gain = 1 + round;
      return job(
        "Twin lock",
        "network",
        "Only two raised flags may open the dock. Each live wire sends " +
          gain +
          ". Open at or above the notch.",
        "A perceptron adds weighted inputs and thresholds the sum. Both active is AND.",
        "Set the notch above one wire but within reach of two.",
        [plug("East"), plug("West"), dial("Notch", 1, 2, 3, 4)],
        [1, 1, 1 + round],
        ([a, b, t]) => {
          const z = truth.map(([x, y]) => gain * (a * x + b * y)),
            y = z.map((x) => +(x > t));
          return out(
            sum(y),
            same(y, [0, 0, 0, 1]),
            truth.map((p, i) => p.join("") + "   →   " + z[i] + " ≥ " + (t + 1) + "   →   " + y[i]),
            "Only 11 should open. Watch the first pair that fails.",
            y,
          );
        },
      );
    }
    case 7: {
      const load = v ? 2 : 1;
      return job(
        "Cross current",
        "network",
        "Light only 01 and 10. The first relay sends " +
          load +
          " per hit. Keep the combined signal above zero only for single boats.",
        "XOR needs two boundaries. Hidden detectors find any and both. Subtraction removes the double hit.",
        "A single threshold cannot switch off again at 11. Subtract a second detector there.",
        [gate("Any relay"), gate("Both relay"), dial("Brake", 0, 1, 2)],
        [1, 1, load],
        ([a, b, d]) => {
          const z = truth.map(([x, y]) => a * load * +(x + y > 0) - b * d * x * y),
            y = z.map((x) => +(x > 0));
          return out(
            sum(y),
            same(y, [0, 1, 1, 0]),
            truth.map(
              ([x, q], i) =>
                x +
                "" +
                q +
                "   →   " +
                a * load * +(x + q > 0) +
                " − " +
                b * d * x * q +
                " = " +
                z[i] +
                "   →   " +
                y[i],
            ),
            "Any catches 11 too. Brake that pair by at least " + load + ".",
            z,
          );
        },
      );
    }
    case 8: {
      const xs = v ? [-3, -0.5, 1.5] : [-2, 0, 2],
        f = [(x: number) => Math.max(0, x), sig, Math.tanh, (x: number) => Math.max(x, x * 0.1)];
      const target = v ? 3 : k + 1;
      return job(
        "Prism room",
        "curve",
        "Match the prism to " +
          list(xs) +
          " → " +
          list(xs.map(f[target])) +
          ". Each lens bends a pulse differently.",
        "Activation functions change the response. ReLU cuts negatives, leaky ReLU keeps a tenth, sigmoid and tanh saturate.",
        "Check zero and the negative tail. Try turning the lens while watching the curve.",
        [lens("Prism", "ReLU", "sigmoid", "tanh", "leaky")],
        [target],
        ([i]) => {
          const a = xs.map(f[i]);
          return out(
            a[2],
            same(a, xs.map(f[target])),
            xs.map((x, j) => x + "   →   " + fmt(a[j]) + "   ·   wanted " + fmt(f[target](x))),
            "Compare the negative end of the curve.",
            range(11).map((j) => f[i]((j - 5) * 0.6)),
          );
        },
      );
    }
    case 9: {
      const goal = v ? 2 : 1;
      return job(
        "Three pilots",
        "bank",
        "Share the light. Give " +
          (v ? "east" : "center") +
          " about 79% and each neighbor about 11%. Test the high tide offset too.",
        "Softmax divides each exponential by their sum. Subtracting the maximum preserves probabilities and avoids overflow.",
        "Start equal. Raising one signal changes every share.",
        [dial("West", 0, 1, 2), dial("Center", 0, 1, 2), dial("East", 0, 1, 2)],
        v ? [0, 0, 2] : [0, 2, 0],
        (p) => {
          const y = softmax(p),
            offset = p.map((n) => n + 1000);
          return out(
            y[goal],
            y[goal] > 0.78 && y[goal] < 0.8,
            [
              "Equal   " + list(softmax([0, 0, 0])),
              "Strength   " + list(p),
              "exp ÷ total   " + list(y),
              list(offset) + "   →   " + list(softmax(offset)),
            ],
            "Check which pilot receives the largest share.",
            y,
          );
        },
      );
    }
    case 10: {
      const t = v ? 5 : 3;
      return job(
        "The rangefinder",
        "loss",
        "The skiff is " +
          t +
          " miles out. Zero the distance error, then make the alarm confident the skiff is " +
          (v ? "away" : "near") +
          ".",
        "Squared error measures distance. Cross-entropy penalizes low probability on the true class.",
        "Match the range and raise the true class above 90%.",
        [dial("Miles", 1, 3, 5), dial("P near", 0.5, 0.95, 0.05)],
        v ? [2, 2] : [1, 1],
        ([i, a]) => {
          const x = 1 + 2 * i,
            d = (x - t) ** 2,
            p = [0.5, 0.95, 0.05][a],
            ce = -Math.log(v ? 1 - p : p);
          return out(
            d + ce,
            d === 0 && ce < 0.1,
            [
              "Range   (" + x + " − " + t + ")² = " + d,
              "Class   −ln(" + fmt(v ? 1 - p : p) + ") = " + fmt(ce),
              "Opposite bet   " + fmt(-Math.log(v ? p : 1 - p)),
            ],
            d ? "The distance is off by " + Math.abs(t - x) + "." : "Lower the surprise of the true class.",
            [d, ce, -Math.log(v ? p : 1 - p)],
          );
        },
      );
    }
    case 11: {
      const slope = v ? 3 : 1,
        rates = [0.05, 1, 1 / 3, 0.6, 2.2];
      return job(
        "Incline railway",
        "slope",
        "Bring the carriage from 4 to within 0.1 of zero in four strokes. Gradient = " + slope + " × position.",
        "Gradient descent steps opposite the slope. Small steps crawl. Large steps can cross the valley or diverge.",
        "For a quadratic bowl, multiply the slope factor by the rate. Near one makes a strong brake.",
        [dial("Step size", ...rates.map(fmt))],
        [v ? 2 : 1],
        ([i]) => {
          const path = [4],
            lines = [];
          for (let j = 0; j < 4; j++) {
            const x = path[j],
              g = slope * x,
              next = x - rates[i] * g;
            path.push(next);
            lines.push(fmt(x) + " − " + fmt(rates[i]) + " × " + fmt(g) + " = " + fmt(next));
          }
          return out(
            Math.abs(path[4]),
            Math.abs(path[4]) < 0.1,
            lines,
            slope * rates[i] > 1
              ? "The carriage overshot. Shorten the stroke."
              : "Not far enough. Try a longer stroke.",
            path,
          );
        },
      );
    }
    case 12: {
      const x = 2 + round,
        target = 1;
      return job(
        "Return current",
        "network",
        "Return the error to the first winch. Route each derivative, then match the first weight’s pull. Input " +
          x +
          ", gains 1 and 2, target 1.",
        "Backpropagation multiplies local derivatives along a path. The gradient predicts a small change in loss.",
        "Start from the output error. Multiply by the second gain, then by the input.",
        [plug("Loss"), plug("Winch ×2"), plug("Input"), dial("Pull", 0, 6, 12, 30)],
        [1, 1, 1, v ? 3 : 2],
        ([a, b, c, d]) => {
          const pull = [0, 6, 12, 30][d],
            y = 2 * x,
            e = y - target,
            g = e * a * 2 * b * x * c,
            L = (w: number) => (2 * w * x - target) ** 2 / 2;
          return out(
            g,
            g === pull && g !== 0,
            [
              "Forward   " + x + " × 1 × 2 = " + y,
              "½(error)²   →   dL/dy = " + e,
              "Back   " + e * a + " × " + 2 * b + " × " + x * c + " = " + g,
              "Decrease w by .001   Δloss ≈ " + fmt(-0.001 * g),
              "Measured   " + fmt(L(0.999) - L(1)),
            ],
            "Trace the return line. The input also multiplies the pull.",
            [e * a, e * a * 2 * b, g, pull],
          );
        },
      );
    }
    case 13: {
      const depth = 3 + round;
      return job(
        "The fading line",
        "curve",
        "Deliver at least 1 unit backward across " +
          depth +
          " half-strength relays. Bridge to the last relay, starting at zero.",
        "Skip connections add a shorter derivative path. Here the identity path contributes one.",
        "If a layer is left outside the bridge, it still halves the return.",
        [plug("Bypass"), rail("Bridge span", 5)],
        [1, depth],
        ([a, n]) => {
          const base = 0.5 ** depth,
            extra = a && n && n <= depth ? 0.5 ** (depth - n) : 0;
          return out(
            base + extra,
            base + extra >= 1,
            ["Chain   ½ ^ " + depth + " = " + base, "Shortcut   +" + extra, "Total   " + fmt(base + extra)],
            n > depth ? "No relay at that post." : "Reach every layer with the shortcut.",
            [...range(depth + 1).map((i) => 0.5 ** i), extra + base],
          );
        },
      );
    }
    case 14: {
      const ids = v ? ["B", "C", "A", "A"] : ["A", "A", "B", "C"];
      return job(
        "Sealed records",
        "bins",
        "Tow twin A logs together for training. Tune on B. Seal C for one final test.",
        "Split by source. Near-duplicates leak answers into validation and exaggerate performance. Test only after tuning.",
        "Route by source marks, not arrival time.",
        ids.map((id, i) => drum(id + " · " + (i + 1), "train", "tune", "seal")),
        ids.map((id) => "ABC".indexOf(id)),
        (p) => {
          const leak = p[ids.indexOf("A")] !== p[ids.lastIndexOf("A")],
            right = ids.map((x, i) => +("ABC"[p[i]] === x)),
            ok = sum(right) === 4;
          return out(
            sum(right),
            ok,
            [
              "Train   " + ids.filter((_, i) => !p[i]).join(" "),
              "Validation   " + ids.filter((_, i) => p[i] === 1).join(" "),
              leak ? "Twin leakage! A memorizer can copy its answer." : "A twins share one partition.",
              ok ? "Tuning closed. Unseal C for evaluation." : "Keep C sealed.",
            ],
            leak ? "Both A records describe the same storm." : "Check validation source B and sealed source C.",
            p,
          );
        },
      );
    }
    case 15: {
      const inputs = v ? 5 : 3,
        budget = 12;
      return job(
        "Relay loft",
        "bank",
        "Use all " + budget + " connections. Each output takes " + inputs + " input wires and its own bias.",
        "A dense layer with d inputs and n units has d × n weights plus n biases.",
        "Count one extra socket for every relay.",
        [dial("Relays", 1, 2, 3, 4), gate("Bias bus")],
        [v ? 1 : 2, 1],
        ([i, b]) => {
          const n = i + 1,
            w = n * inputs,
            c = b * n;
          return out(
            w + c,
            !!b && w + c === budget,
            [
              "Weights   " + n + " × " + inputs + " = " + w,
              "Biases   " + c,
              "Used   " + (w + c) + " / " + budget,
            ],
            !b
              ? "Each output needs a bias."
              : w + c > budget
                ? "Too many wires."
                : "Fill the spare connections.",
            range(n).map(() => inputs + b),
          );
        },
      );
    }
    case 16: {
      const words = v ? ["fog", "bell", "bell", "bell"] : ["fog", "bell", "fog", "fog"];
      return job(
        "Echo drum",
        "words",
        "Stamp the drum for “" + words.join(" ") + "”. Keep every repeat for the rescue tally.",
        "Binary presence flags a word once. Counts keep repeats. Neither representation stores word order.",
        "Tap the word spindles once for each sound. Compare the presence and count modes.",
        [rail("fog", 5), rail("bell", 5), drum("Record", "once", "count")],
        [v ? 1 : 3, v ? 3 : 1, 1],
        ([a, b, c]) => {
          const tally = (seq: string[]) => ["fog", "bell"].map((s) => seq.filter((w) => w === s).length),
            r = tally(words);
          const y = c ? [a, b] : [+!!a, +!!b];
          return out(
            sum(y),
            same(y, r),
            [
              "Recorded   " + list(y),
              "Presence   " + list(r.map((n) => +!!n)),
              "Counts   " + list(r),
              "Reverse order   " + list(tally([...words].reverse())),
            ],
            "Check the repeat counts. Once cannot store three.",
            y,
          );
        },
      );
    }
    case 17: {
      const risk = v ? 6 : 2,
        cap = v ? 0 : 1,
        ps = [0.2, 0.55, 0.9];
      const costs = ps.map((p) => [4 * p, risk * (1 - p), 0.5]);
      const best = costs.map((a) => a.indexOf(Math.min(...a.slice(0, 2))));
      if (cap) best[1] = 2;
      return job(
        "Duty officer",
        "bins",
        "Route each call at lowest cost. Miss 4, false rescue " +
          risk +
          ", review ½. Only " +
          cap +
          " reviews.",
        "Expected cost weights each mistake by its probability. Scarce reviews belong where they save the most.",
        "Compare 4p with false cost × (1−p). Use review for the biggest saving.",
        ps.map((p) => drum("P " + p, "reject", "send", "review")),
        best,
        (p) => {
          const total = (r: number[]) => sum(costs.map((a, i) => a[r[i]])),
            used = p.filter((n) => n === 2).length;
          return out(
            total(p),
            used <= cap && total(p) <= total(best) + 0.0001,
            costs
              .map((a, i) => "P " + ps[i] + "   miss / send / review   " + list(a))
              .concat("Cost   " + fmt(total(p))),
            used > cap ? "No review slot left." : "Some route costs more than the alternative.",
            p,
          );
        },
      );
    }
    case 18: {
      const w = [0.25, 2],
        a = 0.5;
      return job(
        "Ballast",
        "bank",
        "Start at weights ¼ and 2. " +
          (v
            ? "Keep both loads moving but shrink both with quadratic drag."
            : "Release the small load completely. Keep the large one moving."),
        "L1 charges absolute size and can produce zeros. L2 charges squared size and shrinks smoothly. Neither guarantees better predictions.",
        "Compare the exact minimum of data loss + penalty for the same starting weights.",
        [lens("Spring", "off", "L1", "L2")],
        [1 + round],
        ([i]) => {
          const y = w.map((x) => (i === 1 ? Math.max(0, x - a) : i === 2 ? x / (1 + a) : x)),
            loss = sum(y.map((n, j) => (n - w[j]) ** 2)) / 2,
            fee = i === 1 ? a * sum(y) : i === 2 ? (a * sum(y.map((n) => n * n))) / 2 : 0;
          return out(
            loss + fee,
            y[1] < 2 && (v ? y[0] > 0 : y[0] === 0),
            [
              "Weights   " + list(y),
              "Data ½ΣΔ²   " + fmt(loss),
              "Penalty   " + fmt(fee),
              "Total   " + fmt(loss + fee),
            ],
            y[1] === 2 ? "Attach a spring." : "Inspect the smaller weight.",
            [...w, ...y],
          );
        },
      );
    }
    case 19: {
      const val = v ? [5, 4, 3, 2, 3] : [5, 3, 2, 3, 5];
      return job(
        "Last good tide",
        "epochs",
        "Wind through five training days. Set the rescue pin at the lowest unseen error and roll back there.",
        "Early stopping restores the best validation checkpoint even as training error keeps falling.",
        "Read the rising side too. The last training day may perform worse.",
        [rail("Day", 6), rail("Save pin", 6)],
        [5, v ? 4 : 3],
        ([day, pin]) => {
          const errors = val.slice(0, day);
          return out(
            val[pin - 1] ?? 0,
            day === 5 && val[pin - 1] === Math.min(...val),
            [
              ...errors.map((e, i) => "Day " + (i + 1) + "   train " + (5 - i) + "   ·   validation " + e),
              "Restored   " + (pin <= day && pin ? val[pin - 1] : "no pin"),
            ],
            day < 5 ? "Wind through the decline first." : "Roll back to the valley of the validation curve.",
            errors,
          );
        },
      );
    }
    case 20: {
      const pixels = range(25).map((i) => +(v ? Math.floor(i / 5) >= 3 : i % 5 >= 3));
      const x = v ? 0 : 1,
        y = v ? 1 : 0;
      return job(
        "Edge finder",
        "scan",
        "Slide the 3 × 3 glass to the " +
          (v ? "left" : "top") +
          " end of the bright edge. Find its first +3 response.",
        "A CNN filter multiplies paired values then sums them at each location. This is cross-correlation, often called convolution.",
        "Subtract the dark side from the bright side. Run along the edge from the marked end.",
        [rail("Across", 3), rail("Down", 3), lens("Difference", "flat", "→", "↓")],
        [x, y, 1 + round],
        ([a, b, d]) => {
          const kernel = range(9).map((i) => (d === 1 ? (i % 3) - 1 : d === 2 ? Math.floor(i / 3) - 1 : 0));
          const prod = (x: number, y: number) =>
            kernel.map((n, i) => n * pixels[(y + Math.floor(i / 3)) * 5 + x + (i % 3)]);
          const m = range(9).map((i) => sum(prod(i % 3, Math.floor(i / 3)))),
            r = prod(a, b),
            z = sum(r);
          return {
            ...out(
              z,
              z === 3 && m.indexOf(3) === b * 3 + a,
              [
                "Filter   " + list(kernel),
                "Products   " + list(r),
                "Map [" + b + ", " + a + "]   Σ = " + z,
                "All responses   " + list(m),
              ],
              z === 3 ? "Slide back to the first maximum." : "Move across the contrast. Turn the lens if flat.",
              pixels,
            ),
            map: m,
          };
        },
      );
    }
    case 21: {
      const target = v ? 3 : 5;
      return job(
        "Border rescue",
        "matrix",
        "Center a 3 × 3 scanner on all four corners. Combine heat and light. Deliver " +
          target +
          " samples per side.",
        "Output width = floor((input + twice padding − filter) / stride) + 1. Filters sum across channels.",
        "Padding adds a rim. Step by two to visit alternate centers.",
        [dial("Rim", 0, 1), dial("Stride", 1, 2), plug("Heat"), plug("Light")],
        [1, round, 1, 1],
        ([p, s, h, l]) => {
          const n = Math.floor((5 + 2 * p - 3) / (s + 1)) + 1,
            at = range(n).map((i) => 1 - p + i * (s + 1));
          return out(
            n,
            at.includes(0) && at.includes(4) && n === target && !!h && !!l,
            [
              "Centers   " + list(at),
              "Skipped   " +
                (range(5)
                  .filter((i) => !at.includes(i))
                  .join(", ") || "none"),
              "Width   floor((5 + " + 2 * p + " − 3) / " + (s + 1) + ") + 1 = " + n,
              "Corner channel sum   " + 2 * h + " + " + l + " = " + (2 * h + l),
            ],
            !h || !l ? "Connect both sensors." : "Check for missing borders and count the centers.",
            range(25).map((i) => (at.includes(i % 5) && at.includes(Math.floor(i / 5)) ? h * 2 + l : 0)),
          );
        },
      );
    }
    case 22: {
      const grid = [9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0, 0, 4, 4];
      return job(
        "Cold survivors",
        "pool",
        v
          ? "Ignore single sparks. Find the warmest sustained 2 × 2 area."
          : "Find the hottest single spark in a 2 × 2 patch. Preserve its full strength.",
        "Max pooling keeps the strongest reading. Average pooling measures broad warmth. Both discard positions within the patch.",
        "Compare a single nine surrounded by zeros with four warm readings.",
        [rail("Column", 3), rail("Row", 3), lens("Pool", "sum", "max", "mean")],
        v ? [2, 2, 2] : [0, 0, 1],
        ([x, y, a]) => {
          const i = x + y * 4,
            b = [0, 1, 4, 5].map((j) => grid[j + i]),
            hi = Math.max(...b),
            avg = sum(b) / 4,
            z = [sum(b), hi, avg][a];
          return out(
            z,
            a === 1 + round && z === (v ? 4 : 9),
            ["Patch   " + list(b), "Max   " + hi, "Mean   " + sum(b) + " / 4 = " + avg, "Stored   " + z],
            "Find the strongest reading using the right kind of pooling.",
            grid,
          );
        },
      );
    }
    case 23: {
      const signal = v ? [0, 0.1, 0, 2, 0] : [0, 2, 2, 0, 0];
      return job(
        "The silhouette",
        "bank",
        "Connect the lookout optics. A " +
          (v ? "shifted mast" : "broad sail") +
          " needs a peak above 1.5. Suppress weaker echoes.",
        "A CNN chains a local filter, activation, pooling and a classification rule. Shifts can move the peak.",
        "A wide sail survives smoothing. Use differences to isolate the rising edge of a thin mast.",
        [lens("Filter", "off", "mean", "rise"), plug("ReLU"), plug("Peak"), plug("Class")],
        [1 + round, 1, 1, 1],
        ([f, a, b, c]) => {
          const raw = signal
            .slice(1)
            .map((x, i) => (f === 1 ? (signal[i] + x) / 2 : f === 2 ? x - signal[i] : 0));
          const active = raw.map((x) => (a ? Math.max(0, x) : x)),
            peak = b * Math.max(...active),
            alarm = c * +(peak > 1.5);
          return out(
            peak,
            !!(a && alarm) && active.filter((x) => x > 1.5).length === 1 && (v || active[1] > 1.5),
            [
              "Image   " + list(signal),
              "Filter   " + list(raw),
              "Gate   " + list(active),
              "Peak   " + peak + "   →   " + (alarm ? "vessel" : "sea"),
            ],
            "Check the peak location. Wire every stage.",
            active,
          );
        },
      );
    }
    case 24: {
      const words = ["bring", "boats", "home"],
        target = v ? [1, 0, 2] : [0, 1, 2];
      const pairs = (p: number[]) => p.slice(1).map((n, i) => words[p[i]] + " " + words[n]);
      return job(
        "Torn orders",
        "words",
        "Rejoin the torn strips “" + pairs(target).join("” + “") + "”. Overlap the shared sound.",
        "Tokens are units such as words. Bigrams preserve neighboring pairs that a word tally misses.",
        "The last word of the left strip starts the right one.",
        range(3).map((i) => drum("Spool " + (i + 1), ...words)),
        target,
        (p) => {
          const two = pairs(p);
          return out(
            sum(two.map((x, i) => +(x === pairs(target)[i]))),
            same(target, p),
            [
              "Tokens   " + p.map((i) => words[i]).join(" / "),
              ...two,
              "Counts   " + list(range(3).map((i) => p.filter((x) => x === i).length)),
            ],
            "Check where your strips meet.",
            p,
          );
        },
      );
    }
    case 25: {
      const inputs = [v ? -1 : 1, 0, 1];
      return job(
        "Memory buoy",
        "memory",
        "Relay " +
          list(inputs) +
          ". " +
          (v ? "Forget the false start before the last pulse." : "Keep the earlier call alive.") +
          " Target " +
          (v ? "0.762" : "0.928") +
          ".",
        "An RNN reuses a state. Even the same final input can yield a different result when earlier pulses survive.",
        "Carry the last output forward, or cut the line before the last step.",
        [plug("Carry"), gate("Reset last")],
        [1, round],
        ([a, b]) => {
          const run = (cut: number) => {
            const r = [0];
            inputs.forEach((x, i) => r.push(Math.tanh(x + (cut && i === 2 ? 0 : a * r[i]))));
            return r;
          };
          const h = run(b);
          return out(
            h[3],
            !!a && Math.abs(h[3] - (v ? 0.762 : 0.928)) < 0.001,
            inputs
              .map((x, i) => "tanh(" + x + " + " + fmt(b && i === 2 ? 0 : a * h[i]) + ") = " + fmt(h[i + 1]))
              .concat("Other reset position   " + fmt(run(1 - b)[3])),
            "Check whether the early pulse survives until the end.",
            h,
          );
        },
      );
    }
    case 26: {
      const d = 2 + round,
        h = 2 + round,
        budget = 4 * h * (d + h + 1);
      return job(
        "Four locks",
        "bank",
        "Wire four gates for input " +
          d +
          " and hidden width " +
          h +
          ". Fit " +
          budget +
          " parameters using one bias vector per gate.",
        "Each LSTM gate uses h × d inputs, h × h feedback weights and h biases in this convention.",
        "Count the candidate gate too. Some libraries instead use two bias vectors.",
        [dial("Gates", 1, 2, 3, 4), dial("Width", 1, 2, 3, 4), plug("Bias")],
        [3, h - 1, 1],
        ([i, j, b]) => {
          const n = j + 1,
            g = i + 1,
            per = n * (d + n + b);
          return out(
            per * g,
            n === h && g === 4 && per * g === budget,
            [
              "Input   " + n * d,
              "Recurrent   " + n * n,
              "Bias   " + n * b,
              "Total   " + g + " × " + per + " = " + per * g,
            ],
            "Check the hidden width, gate count and bias bus.",
            range(g).map(() => per),
          );
        },
      );
    }
    case 27: {
      return job(
        "The tide vault",
        "memory",
        v
          ? "Flush the old 1, store −1 and let the signal through."
          : "Keep the old 1. Add +1 but hide the new memory from the harbor.",
        "LSTM gates scale retained memory, the candidate update and the visible output separately.",
        "Open means 1, shut means 0. A closed output does not erase the cell.",
        [gate("Retain"), gate("Write"), gate("Show"), dial("New", -1, 0, 1)],
        v ? [0, 1, 1, 0] : [1, 1, 0, 2],
        ([f, i, o, n]) => {
          const c = f + i * (n - 1),
            h = o * Math.tanh(c);
          return out(
            h,
            c === (v ? -1 : 2) && o === round,
            [
              "Retained   " + f + " × 1",
              "Write   " + i + " × " + (n - 1),
              "Cell   " + c,
              "Visible   " + o + " × tanh(" + c + ") = " + fmt(h),
            ],
            c !== (v ? -1 : 2)
              ? "Check the stored amount before opening the outlet."
              : "The output gate controls visibility.",
            [f, i * (n - 1), c, h],
          );
        },
      );
    }
    case 28: {
      const target = v ? 2 : 0.5;
      return job(
        "Two tides",
        "memory",
        "Start at 2. A wave brings +1, then another brings −½. Use one retention setting on both. Finish with " +
          target +
          " stored and half output.",
        "The cell update is c = f × old + i × candidate. Hidden output h = o × tanh(c).",
        "Try the first step alone. Reuse its result as the next old value.",
        [dial("Retain", 0, 0.5, 1), gate("Accept"), dial("Outlet", 0, 0.5, 1)],
        v ? [2, 0, 1] : [1, 1, 1],
        ([a, i, b]) => {
          const f = a * 0.5,
            c1 = 2 * f + i,
            c2 = f * c1 - i * 0.5,
            o = b * 0.5,
            h = o * Math.tanh(c2);
          return out(
            h,
            c2 === target && o === 0.5,
            [
              "First   " + f + " × 2 + " + i + " = " + c1,
              "Next   " + f + " × " + c1 + " − " + i * 0.5 + " = " + c2,
              "Visible   " + o + " × tanh(" + c2 + ") = " + fmt(h),
            ],
            "Follow each retained part into the next tide.",
            [2, c1, c2, h],
          );
        },
      );
    }
    case 29: {
      const a = v ? [4, 7, 10, 13, 16, 19] : [1, 3, 5, 7, 9, 11],
        t = v ? 5 : 4;
      return job(
        "Engine room",
        "window",
        "Forecast engine A at tick " +
          t +
          " from its previous three readings. Use ticks starting at zero. Keep B separate.",
        "A time window uses past samples from one source. Evaluate against a later value without feeding it back.",
        "Stop just before the target. Extend the most recent change.",
        [rail("Start", 4), drum("Source", "mixed", "A", "B")],
        [t - 3, 1],
        ([s, m]) => {
          const seq = a.map((x, i) => (m === 1 || (m === 0 && i % 2 === 0) ? x : 30 - i)),
            z = seq.slice(s, s + 3),
            guess = z[2] * 2 - z[1];
          return out(
            guess,
            m === 1 && s + 3 === t && guess === a[t],
            [
              "Window   " + list(z),
              "Linear forecast   " + z[2] + " + " + (z[2] - z[1]) + " = " + guess,
              "Held out   " + a[t] + "   ·   error " + Math.abs(guess - a[t]),
            ],
            s + 3 > t
              ? "Future reading leaked into the window."
              : "Check the engine and where the window ends.",
            seq,
          );
        },
      );
    }
    case 30: {
      const gain = v ? 3 : 2,
        size = v ? 2 : 4;
      return job(
        "Training mill",
        "training",
        "Feed four examples, y = " +
          gain +
          "x. Use batches of " +
          size +
          " for one full epoch. Move the weight from zero.",
        "An epoch visits all examples. Each batch averages x(ŷ−y), the gradient of mean half-squared error. Update w by −0.2g.",
        "Count the number of examples in each update. Compare equal passes with different batches.",
        [dial("Batch", 1, 2, 4), rail("Updates", 4)],
        v ? [1, 2] : [2, 1],
        ([b, n]) => {
          const batch = 2 ** b,
            { w, path, lines } = fit(batch, n, gain);
          return out(
            w,
            batch === size && n * batch === 4 && Math.abs(gain - w) < gain,
            lines.concat([
              "Epochs   " + (n * batch) / 4,
              "Same start, batches 1 / 2 / 4   →   " + list([1, 2, 4].map((x) => fit(x, 4 / x, gain).w)),
            ]),
            batch !== size ? "Check hopper capacity." : "Feed every example exactly once.",
            path,
          );
        },
      );
    }
    case 31: {
      const keys = v
          ? [
              [0, 2],
              [2, 0],
              [-1, -1],
            ]
          : [
              [2, 0],
              [0, 2],
              [-1, -1],
            ],
        values = [4, 1, 0];
      return job(
        "Listening array",
        "attention",
        "Aim the two aerials to favor the “home” message. Keys " +
          keys.map((a) => "(" + a.join(",") + ")").join(" ") +
          " carry 4, 1, 0. Blend above 3.",
        "Attention compares a query with keys. Divide dot products by √dimension, apply softmax, then mix the values.",
        "Aim along the strongest coordinate of the first key. Disconnect the competing direction.",
        [plug("East"), plug("North")],
        v ? [0, 1] : [1, 0],
        ([a, b]) => {
          const raw = keys.map(([x, y]) => x * a + y * b),
            s = raw.map((n) => n / Math.SQRT2),
            p = softmax(s),
            z = sum(p.map((n, i) => n * values[i]));
          return out(
            z,
            z > 3,
            [
              "Q·K   " + list(raw),
              "Divide by √2   " + list(s),
              "Shares   " + list(p),
              "Mix   " + fmt(p[0]) + " × 4 + " + fmt(p[1]) + " × 1 = " + fmt(z),
            ],
            "Which aerial gives home more weight?",
            p,
          );
        },
      );
    }
    case 32: {
      const scale = v ? 100 : 1;
      return job(
        "The night school",
        "training",
        "Train the four XOR calls 00, 01, 10, 11 → 0, 1, 1, 0. Error on each must be below .05. Gear multiplies rate by " +
          scale +
          ".",
        "Two tanh detectors learn nonlinear features. A linear classifier cannot separate XOR. Training minimizes binary cross-entropy.",
        "Try the hidden bank and compare starting from the same weights. Lower the rate if predictions saturate.",
        [plug("Hidden"), dial("Rate", 0, 0.01, 1, 50)],
        [1, v ? 1 : 2],
        ([a, i]) => {
          const rate = [0, 0.01, 1, 50][i] * scale,
            { trend, predictions: y } = trainXor(!!a, rate, 400);
          const errors = y.map((x, j) => Math.abs(x - [0, 1, 1, 0][j]));
          return out(
            Math.max(...errors),
            Math.max(...errors) < 0.05,
            [
              "Linear   " + list(trainXor(false, 1, 400).predictions),
              "Effective step   " + rate,
              "MSE every 100 epochs   " + list(trend),
              "Predictions   " + list(y),
            ],
            !a
              ? "A straight line misses at least one pair."
              : rate > 5
                ? "The gears amplify your step. Try much smaller."
                : "Watch the error. Try more movement.",
            y,
          );
        },
      );
    }
    case 33: {
      const s = seed + round * 777 + 1;
      return job(
        "The last crossing",
        "attention",
        "Toy bigram radio. After “safe”, set the bay probability " +
          (v
            ? "between .48 and .53. Recover the downward edge and clear the false start."
            : "above .8. Use the east edge and keep the first pulse."),
        "Temperature divides logits before softmax. The same draws can produce new words. Only the distribution and recovered signals steer the fleet.",
        "Cool for stronger peaks. Warm for variety. Use the edge direction and memory from the observatory and buoy.",
        [dial("Heat", 1, 0.5, 2), lens("Edge", "—", "→", "↓"), drum("Memory", "off", "keep", "clear")],
        v ? [2, 2, 2] : [1, 1, 1],
        ([t, e, m]) => {
          const heat = [1, 0.5, 2][t],
            { probs, draws, tokens } = decode(s, heat),
            p = probs[0];
          const ok = v ? p > 0.48 && p < 0.53 : p > 0.8;
          return out(
            p,
            ok && e === 1 + round && m === 1 + round,
            [
              "Bay / sea / fog   " + list(probs),
              "Draws   " + list(draws),
              "Heat 1   " + decode(s, 1).tokens.join(" "),
              "Heat " + heat + "   " + tokens.join(" "),
              "Compass   " + ["dark", "east", "down"][e] + "   ·   memory " + ["off", "carried", "reset"][m],
            ],
            !ok ? "Adjust the spread, not the sampled words." : "Check the compass and memory relay.",
            probs,
          );
        },
      );
    }
    default:
      throw Error("Unknown coastal repair " + id);
  }
}
export function trainXor(nonlinear: boolean, rate: number, epochs: number) {
  const rows = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    t = rows.map(([a, b]) => +(a !== b));
  // Symmetry breaking, followed by simultaneous full-batch gradient updates.
  const w = [0.9, 0.7, -0.2, -0.35, -1, 0.9, 0.4, 0.3, -0.3];
  const values = () =>
    rows.map(([x, y]) => {
      const a = nonlinear ? Math.tanh(x * w[0] + y * w[1] + w[2]) : x;
      const b = nonlinear ? Math.tanh(x * w[3] + y * w[4] + w[5]) : y;
      return [a, b, sig(a * w[6] + b * w[7] + w[8])];
    });
  const trend: number[] = [];
  for (let j = 0; j <= epochs; j++) {
    const result = values();
    if (j % 100 === 0) trend.push(sum(result.map(([, , p], i) => (p - t[i]) ** 2)) / 4);
    if (j === epochs) break;
    const g = w.map(() => 0);
    result.forEach(([a, b, p], i) => {
      const d = p - t[i],
        da = d * w[6] * (1 - a * a),
        db = d * w[7] * (1 - b * b);
      const [x, y] = rows[i];
      [x * da, y * da, da, x * db, y * db, db, d * a, d * b, d].forEach((v, k) => (g[k] += v));
    });
    w.forEach((v, i) => (w[i] = v - (g[i] * rate) / 4));
  }
  const predictions = values().map(([, , p]) => p);
  return { predictions, trend };
}
export function decode(seed: number, temperature: number) {
  const probs = softmax([2, 1, 0].map((n) => n / temperature));
  const draws = Array.from({ length: 5 }, () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  return {
    probs,
    draws,
    tokens: draws.map((n) => (n < probs[0] ? "bay" : n < probs[0] + probs[1] ? "sea" : "fog")),
  };
}
export function fit(batch: number, steps: number, gain: number) {
  const points = [1, 2, 1, 2],
    lines: string[] = [],
    path = [0];
  let w = 0;
  for (let i = 0; i < steps; i++) {
    const xs = points.slice((i * batch) % 4, ((i * batch) % 4) + batch);
    const e = xs.map((x) => w * x - gain * x),
      g = sum(e.map((r, k) => r * xs[k])) / batch;
    const loss = sum(e.map((x) => x * x)) / (2 * batch);
    const next = w - 0.2 * g;
    lines.push(
      "ŷ " + list(xs.map((x) => x * w)) + "   L " + fmt(loss) + "   g " + fmt(g) + "   w → " + fmt(next),
    );
    w = next;
    path.push(w);
  }
  return { path, lines, w };
}
