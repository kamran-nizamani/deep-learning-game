import { buildLesson, type Lesson, type Reading } from "./tide-lessons.ts";
import { type Journal, once } from "./tide-watch.ts";
import { clamp, tau } from "./tide-clock.ts";
type Spot = { x: number; y: number; r: number; id: string };
const gold = "#ffda91",
  paper = "#fff1ce",
  aqua = "#87f9df",
  red = "#ff946d";
export class Bench {
  keyed = "";
  cache!: Reading;
  recipe!: Lesson;
  j!: Journal;
  ctx: CanvasRenderingContext2D;
  spots: Spot[] = [];
  chosen = 0;
  elapsed = 0;
  frame = -1;
  frozen = false;
  ended = false;
  pred: number | null = null;
  trace: Reading | null = null;
  message = "";
  hintLevel = 0;
  big = false;
  pace = 1;
  motion = true;
  changed = -1;
  last = -1;
  clock = 0;
  save = () => {};
  next = () => {};
  cue = (s: string) => {
    void s;
  };
  canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
  }
  open(j: Journal) {
    this.j = j;
    this.recipe = buildLesson(j.mission, j.round, j.seed);
    j.parts = this.recipe.tools.map((p, i) =>
      j.parts[i] >= 0 && j.parts[i] < p.labels.length ? j.parts[i] : 0,
    );
    this.chosen = 0;
    this.hintLevel = 0;
    this.reset();
    this.canvas.hidden = false;
    this.canvas.focus();
  }
  reset() {
    this.trace = null;
    this.pred = null;
    this.ended = this.frozen = false;
    this.frame = -1;
    this.message = "";
  }
  get success() {
    return !!this.trace?.pass && this.ended;
  }
  get running() {
    return this.trace !== null && !this.ended;
  }
  change(i: number, dir = 1, exact?: number) {
    if (this.running || this.success) return;
    const t = this.recipe.tools[i];
    if (!t) return;
    this.chosen = i;
    const n = t.labels.length;
    this.j.parts[i] = exact ?? (this.j.parts[i] + n + dir) % n;
    this.changed = i;
    this.last = this.clock;
    this.reset();
    this.cue(t.style === "plug" ? "seat" : "ratchet");
    this.save();
  }
  step(n: number) {
    if (!this.trace) return;
    this.frame = clamp(this.frame + n, 0, this.trace.trace.length - 1);
    this.ended = false;
    this.frozen = true;
    this.elapsed = 0;
    this.cue("tick");
  }
  act(id: string) {
    if (id.startsWith("set")) {
      const [index, n] = id.slice(3).split(",").map(Number);
      this.change(index, 1, n);
      return;
    }
    if (id.startsWith("at")) {
      const [x, y] = id.slice(2).split(",").map(Number);
      this.change(0, 1, x);
      this.change(1, 1, y);
      return;
    }
    if (id.startsWith("p")) {
      this.change(+id.slice(1));
      return;
    }
    if (id.startsWith("g")) {
      if (!this.running && !this.success) {
        this.pred = +id.slice(1);
        this.message = "";
        this.cue("tick");
      }
      return;
    }
    if (id === "end" && this.running) {
      this.frame = this.trace!.trace.length - 1;
      this.ended = true;
      this.cue(this.success ? "bell" : "jam");
      return;
    }
    if (id === "back" || id === "forward") {
      this.step(id === "back" ? -1 : 1);
      return;
    }
    if (id === "again") {
      this.reset();
      return;
    }
    if (id !== "send") return;
    if (this.success) {
      this.next();
      return;
    }
    if (this.running) {
      this.frozen = !this.frozen;
      return;
    }
    if (this.pred === null) {
      this.message = "Set the brass forecast needle before pulling.";
      return;
    }
    this.trace = this.recipe.test(this.j.parts);
    this.frame = 0;
    this.frozen = false;
    this.ended = false;
    this.elapsed = 0;
    this.message = "";
    this.cue("wind");
  }
  demonstrate() {
    once(this.j.help, this.j.mission);
    this.j.parts = [...this.recipe.solution];
    this.reset();
    const target = this.recipe.test(this.j.parts).value;
    this.pred = [0, 1, 2, 3, 4, 5].reduce((a, b) =>
      Math.abs(this.mark(b) - target) < Math.abs(this.mark(a) - target) ? b : a,
    );
    this.act("send");
    this.save();
  }
  key(k: string) {
    if (k === "arrowleft" || k === "arrowright" || k === "tab") {
      const n = this.recipe.tools.length;
      this.chosen = (this.chosen + (k === "arrowleft" ? -1 : 1) + n) % n;
    } else if (k === "arrowup" || k === "e" || k === "arrowdown")
      this.change(this.chosen, k === "arrowdown" ? -1 : 1);
    else if (k === " " || k === "enter") this.act("send");
    else if (k === "end") this.act("end");
    else if (k === "p") this.act("g" + (((this.pred ?? -1) + 1) % 6));
    else if (k === "," || k === ".") this.step(k === "," ? -1 : 1);
    else if (k === "r" && this.trace) {
      this.frame = 0;
      this.ended = false;
      this.elapsed = 0;
      this.frozen = false;
    }
  }
  pick(x: number, y: number) {
    return (
      this.spots
        .filter((s) => Math.hypot(s.x - x, s.y - y) <= s.r)
        .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]?.id || ""
    );
  }
  quantity() {
    return [
      "",
      "output",
      "working lines",
      "boats found",
      "crate",
      "white",
      "open pairs",
      "lit pairs",
      "last pulse",
      "share",
      "total loss",
      "distance",
      "pull",
      "return",
      "sorted",
      "wires",
      "words",
      "cost",
      "loss",
      "error",
      "response",
      "width",
      "heat",
      "peak",
      "pairs",
      "last state",
      "weights",
      "visible",
      "visible",
      "forecast",
      "weight",
      "blend",
      "worst error",
      "bay share",
    ][this.j.mission];
  }
  mark(i: number) {
    const m = this.j.mission;
    if ([9, 25, 32, 33].includes(m)) return i / 5;
    if ([27, 28].includes(m)) return +(i * 0.4 - 1).toFixed(1);
    if ([4, 15, 29].includes(m)) return i * 4;
    if (m === 12) return i * 6;
    if (m === 26) return i * 20;
    if ([16, 22].includes(m)) return i * 2;
    return i;
  }
  draw(dt: number) {
    const c = this.ctx,
      w = innerWidth,
      h = innerHeight,
      portrait = h > w * 1.18,
      small = h < 480;
    const d = Math.min(1.6, devicePixelRatio);
    if (this.canvas.width !== Math.round(w * d) || this.canvas.height !== Math.round(h * d)) {
      this.canvas.width = Math.round(w * d);
      this.canvas.height = Math.round(h * d);
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    this.clock += dt;
    if (this.running && !this.frozen) {
      this.elapsed += dt * this.pace;
      if (this.elapsed >= 1.45) {
        this.elapsed = 0;
        if (this.frame === this.trace!.trace.length - 1) {
          this.ended = true;
          this.cue(this.trace!.pass ? "bell" : "jam");
        } else {
          this.frame++;
          this.cue("tick");
        }
      }
    }
    const m = this.recipe,
      t = this.trace,
      parts = this.j.parts;
    const stamp = [this.j.mission, this.j.round, this.j.seed, ...parts].join();
    if (this.keyed !== stamp) {
      this.cache = m.test(parts);
      this.keyed = stamp;
    }
    const v = t || this.cache;
    const a = Math.min(w * 0.976, 1130),
      x = (w - a) / 2,
      mid = w / 2,
      top = small ? 12 : Math.max(18, h * 0.075);
    const bottom = h - (small ? 4 : Math.max(18, h * 0.045)),
      height = bottom - top;
    const unit = Math.min(1.3, Math.max(0.85, w / 880), height / 470),
      b = this.big ? 1.16 : 1;
    this.spots = [];
    const hit = (id: string, X: number, Y: number, r: number) =>
      this.spots.push({ id, x: Math.round(X), y: Math.round(Y), r: Math.max(21, r) });
    const line = (x1: number, y1: number, x2: number, y2: number, color: string, size = 2) => {
      c.beginPath();
      c.strokeStyle = color;
      c.lineWidth = size;
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    };
    const disk = (X: number, Y: number, r: number, color: string | CanvasGradient, border = "", u = 1) => {
      c.beginPath();
      c.arc(X, Y, Math.max(r, 0.1), 0, tau);
      c.fillStyle = color;
      c.fill();
      if (border) {
        c.strokeStyle = border;
        c.lineWidth = u;
        c.stroke();
      }
    };
    const txt = (
      s: string,
      X: number,
      Y: number,
      size: number,
      color = paper,
      max = a * 0.9,
      serif = false,
    ) => {
      c.fillStyle = color;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = (serif ? "italic " : "600 ") + size * b + "px " + (serif ? "Georgia,serif" : "system-ui");
      c.fillText(s, X, Y, max);
    };
    const metal = (Y: number, r: number) => {
      const g = c.createLinearGradient(0, Y - r, 0, Y + r);
      ["#492413", "#ffdf97", "#af682d", "#4e271b", "#e9ae5c"].forEach((s, i) => g.addColorStop(i / 4, s));
      return g;
    };
    function plate(X: number, Y: number, W: number, H: number, fill: string | CanvasGradient, r = 13) {
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(X, Y, W, H, r);
      c.fill();
    }
    const body = c.createLinearGradient(x, 0, x + a, 0);
    ["#241916", "#663623", "#45281b", "#72442b", "#281711"].forEach((s, i) => body.addColorStop(i / 4, s));
    c.shadowColor = "#040907";
    c.shadowBlur = 22;
    plate(x, top, a, height, metal(h / 2, height / 2), 20);
    c.shadowBlur = 0;
    plate(x + 3, top + 3, a - 6, height - 6, body, 18);
    for (let i = 0; i < height; i += 4) line(x + 9, top + 5 + i, x + a - 9, top + i, "#fbb1510b", 1);
    for (const edge of [x + 13, x + a - 13])
      for (const Y of [top + 15, bottom - 15]) {
        disk(edge, Y, 5, metal(Y, 6));
        line(edge - 2, Y - 2, edge + 2, Y + 2, "#432426", 1);
      }
    const titleY = top + height * 0.061;
    txt(
      String(this.j.mission).padStart(2, "0") +
        "   /   " +
        m.title +
        "   ·   " +
        (this.j.round ? "Second tide" : "First tide"),
      mid,
      titleY,
      small ? 17 : portrait ? 21 : 27,
      gold,
      a * 0.72,
      true,
    );
    const para = (s: string, y: number, size: number, color: string, room: number) => {
      let words = s.split(" "),
        rows = [""];
      c.font = "600 " + size * b + "px system-ui";
      for (const word of words) {
        let row = rows.length - 1;
        if (c.measureText(rows[row] + " " + word).width > room && rows.length < (portrait ? 3 : 2))
          rows.push(word);
        else rows[row] += (rows[row] ? " " : "") + word;
      }
      rows.forEach((s, i) => txt(s, mid, y + (i - (rows.length - 1) / 2) * size * 1.16 * b, size, color, room));
    };
    para(m.job, top + height * 0.15, small ? 12 : portrait ? 15 : 17, paper, a * 0.91);
    const py = top + height * 0.242,
      ph = height * (portrait ? 0.197 : 0.205),
      cy = py + ph / 2;
    plate(x + 14, py - 3, a - 28, ph + 6, metal(cy, ph * 0.6));
    plate(x + 17, py, a - 34, ph, "#092529");
    c.save();
    c.beginPath();
    c.rect(x + 18, py, a - 36, ph);
    c.clip();
    for (let j = x + 20; j < x + a - 18; j += 16) line(j, py, j, py + ph, "#b1fee313", 1);
    for (let j = py + 4; j < py + ph; j += 15) line(x + 14, j, x + a - 14, j, "#b1fee313", 1);
    const n = m.tools.length,
      read = v.plot;
    const pulse = this.motion ? this.clock : 0;
    const lo = x + a * 0.1,
      span = a * 0.8;
    if (m.kind === "circuit" || m.kind === "route" || m.kind === "network") {
      const count = m.kind === "circuit" ? 2 : m.kind === "route" ? n : read.length;
      for (let i = 0; i < count; i++) {
        const Y = py + (ph * (i + 0.5)) / count,
          col = read[i] < 0 ? red : aqua;
        const X = m.kind === "route" ? lo + span : lo + span * 0.68;
        const ey = m.kind === "route" ? py + (ph * ((parts[i] || 1) - 0.5)) / count : cy;
        if (m.kind === "route" || m.kind === "circuit") {
          hit("p" + i, lo, Y, 18);
        }
        disk(lo, Y, 6, parts[i] || m.kind === "network" ? gold : "#010d10", gold);
        if (parts[i] || m.kind === "network") {
          line(lo + 9, Y, X - 9, ey, col, 2);
          const u = pulse % 1;
          disk(lo + 9 + u * (X - lo - 18), Y + u * (ey - Y), 4, paper);
        }
        if (m.kind === "network" && [6, 7].includes(this.j.mission))
          txt(i.toString(2).padStart(2, "0"), lo + 20, Y, 12, paper, 20);
        if (m.kind === "route") {
          txt(["fit", "group", "reward"][i], lo + span - 12, Y, 12, gold, 54);
        } else {
          const value = read[i] ?? 0;
          disk(lo + span * 0.29, Y, Math.min((ph / count) * 0.45, 20), "#092529", col);
          txt(
            this.running && this.frame < i ? "…" : (value > 0 ? "+" : "") + Number(value.toFixed(2)),
            lo + span * 0.29,
            Y,
            14,
            col,
            40,
          );
        }
      }
      if (m.kind !== "route") {
        const Y = lo + span * 0.68;
        line(Y, cy, lo + span, cy, gold, 3);
        disk(Y, cy, Math.min(25, ph * 0.25), "#031414", gold);
        txt(
          m.kind === "circuit"
            ? !t || this.frame < 2
              ? "Σ"
              : String(this.frame === 2 ? read[0] + read[1] : read[3])
            : "Σ",
          Y,
          cy,
          16,
          gold,
          38,
        );
        txt(
          !t || this.frame < t.trace.length - 1 ? "?" : Number(v.value.toFixed(2)) + "",
          lo + span,
          cy - 12,
          17,
          aqua,
          48,
        );
        txt(m.kind === "circuit" ? "ReLU" : "out", lo + span, cy + 14, 12, paper, 50);
      }
    } else if (["matrix", "scan", "pool", "image", "crane"].includes(m.kind)) {
      const side = Math.round(Math.sqrt(read.length)),
        u = Math.min((ph - 5) / side, (span * 0.54) / side),
        L = mid - (side * u) / 2;
      read.forEach((v, i) => {
        const X = L + (i % side) * u,
          Y = cy + (Math.floor(i / side) - side / 2) * u;
        plate(X, Y, u - 1, u - 1, "rgba(95,255,211," + (0.08 + Math.min(0.72, Math.abs(v) * 0.1)) + ")", 1);
        if (u > 12) txt(String(v), X + u / 2, Y + u / 2, Math.min(14, u * 0.72), paper, u - 2);
      });
      const w = m.kind === "scan" ? 3 : m.kind === "crane" ? 1 : 2;
      const flip = m.kind === "crane" && this.j.round;
      const last = side - w;
      if (["scan", "crane", "pool"].includes(m.kind)) {
        for (let j = 0; j <= last; j++)
          for (let i = 0; i <= last; i++) {
            const X = L + (i + w / 2) * u,
              Y = cy + (j - last / 2) * u;
            hit("at" + (flip ? last - i : i) + "," + (flip ? last - j : j), X, Y, u * 0.65);
          }
      }
      if (m.kind !== "image" && m.kind !== "matrix") {
        c.strokeStyle = gold;
        c.lineWidth = 2;
        c.strokeRect(
          L + (flip ? last - parts[0] : parts[0]) * u,
          cy + ((flip ? last - parts[1] : parts[1]) - side / 2) * u,
          u * w,
          u * w,
        );
      }
      txt(m.kind === "crane" ? "LIFT" : "OPTIC", lo + span * 0.12, cy, 13, gold, a * 0.16);
      if (v.map) {
        const unit = Math.min(ph / 4, a * 0.065);
        v.map.forEach((value, i) => {
          const X = lo + span * 0.86 + unit * ((i % 3) - 1),
            Y = cy + unit * (Math.floor(i / 3) - 1);
          disk(X, Y, unit * 0.46, i === parts[1] * 3 + parts[0] ? gold : "#13383a", value ? aqua : "#496965");
          txt(
            String(value),
            X,
            Y,
            Math.min(14, unit * 0.65),
            i === parts[1] * 3 + parts[0] ? "black" : paper,
            unit,
          );
        });
      } else txt("→ " + Number(v.value.toFixed(2)), lo + span * 0.86, cy, 18, aqua, a * 0.18);
    } else if (m.kind === "slope") {
      const max = Math.max(4, ...read.map(Math.abs));
      const pos = (x: number) => [mid + (span * 0.46 * x) / max, cy + ph * (0.29 - 0.68 * (x / max) ** 2)];
      for (let i = -32; i < 32; i++) {
        const [X, Y] = pos((max * i) / 32),
          [U, V] = pos((max * (i + 1)) / 32);
        line(X, Y, U, V, gold, 4);
      }
      const progress = this.ended ? 4 : this.running ? this.frame + (this.frozen ? 1 : this.elapsed / 1.45) : 0;
      const floor = Math.min(3, Math.floor(progress));
      const [X, Y] = pos(read[floor] + (read[floor + 1] - read[floor]) * (progress - floor));
      plate(X - 14, Y - 20, 28, 13, red, 3);
      for (const x of [X - 8, X + 8]) disk(x, Y - 4, 4, "black", paper);
      txt("0", mid, cy + 0.415 * ph, 13, gold);
    } else if (m.kind === "bins") {
      for (let i = 0; i < n; i++) {
        const X = lo + (span * (i + 0.5)) / n;
        m.tools[i].labels.forEach((s, j) => {
          const Y = py + (ph * (j + 0.5)) / 3;
          hit("set" + i + "," + j, X, Y, ph / 6);
          line(X - (span / n) * 0.4, Y, X + (span / n) * 0.4, Y, "#588786", 1);
          if (j === parts[i])
            plate(X - (span / n) * 0.37, Y - ph * 0.12, (span / n) * 0.74, ph * 0.24, "#a75828", 5);
          txt(s, X, Y, Math.min(ph * 0.18, 15), j === parts[i] ? paper : aqua, (span / n) * 0.65);
        });
      }
    } else if (m.kind === "radar") {
      const r = ph * 0.45;
      for (let i = 1; i <= 3; i++) disk(mid, cy, (r * i) / 3, "#99dbc405", "#78ba9b99");
      line(mid, cy, mid + r * Math.sin(pulse * 2), cy - r * Math.cos(pulse * 2), aqua);
      read.forEach((n, i) => {
        const X = lo + (span * (i + 0.5)) / read.length,
          Y = cy + ph * 0.23 * Math.sin(i * 2);
        disk(X, Y, Math.abs(n) >= [0.1, 0.4, 0.6, 0.8][parts[0]] ? 9 : 4, n > 0 ? aqua : red);
        txt(n > 0 ? "boat" : "echo", X, Y + 16, 11, paper, 45);
        txt(String(Math.abs(n)), X, Y - 14, 12, paper, 36);
      });
    } else if (m.kind === "memory" || m.kind === "attention") {
      const memory = m.kind === "memory";
      for (let i = 0; i < read.length; i++) {
        const X = lo + (span * (i + 0.5)) / read.length;
        const r = Math.min(ph * 0.27, (span / read.length) * 0.36);
        const q = read[i],
          col = q < 0 ? red : aqua;
        if (i && memory) line(X - span / read.length, cy, X, cy, gold, 3);
        disk(X, cy, r, "#0a2528", gold, 2);
        disk(X, cy, r * Math.min(1, Math.sqrt(Math.abs(q)) * 0.96), q < 0 ? "#8d3321" : "#106956");
        txt(String(+q.toFixed(3)), X, cy, 14, paper, r * 1.86);
        txt(
          memory
            ? this.j.mission === 25
              ? "t " + i
              : ["old", "new", "cell", "out"][i]
            : (this.j.mission === 31 ? ["home", "reef", "fog"] : ["bay", "sea", "fog"])[i],
          X,
          py + ph * 0.88,
          12,
          col,
          (span / read.length) * 0.9,
        );
        if (!memory) {
          line(mid, py + 3, X, cy - r, col, Math.max(1, q * 10));
          if (this.j.mission === 31 && i < 2) hit("p" + i, X, cy, r);
        }
      }
    } else if (m.kind === "window") {
      const step = span / read.length;
      plate(lo + step * parts[0], py + 3, step * 3, ph - 6, "#98703b99");
      for (const [i, z] of read.entries()) {
        const X = lo + step * (i + 0.5);
        txt(String(z), X, cy, 18, paper, step);
        txt("t " + i, X, cy + ph * 0.27, 11, gold, step);
        if (i <= 3) hit("set0," + i, X, cy, step * 0.42);
      }
    } else if (m.kind === "words") {
      read.forEach((q, i) => {
        let X = lo + (span * (i + 0.5)) / read.length;
        line(X, py + 8, X, py + ph - 8, "#cf9856", 2);
        disk(
          X,
          cy,
          Math.min(22, (span / read.length) * 0.38),
          i === this.frame ? "#965430" : "#102327",
          gold,
          2,
        );
        txt(
          this.j.mission === 24 ? m.tools[i].labels[q] : String(q),
          X,
          cy,
          15,
          gold,
          Math.min(41, (span / read.length) * 0.68),
        );
        hit("p" + i, X, cy, 22);
      });
    } else {
      const scale = Math.max(1, ...read.map(Math.abs));
      const step = span / Math.max(1, read.length - 1);
      line(lo, cy, lo + span, cy, "#eac29270");
      read.forEach((z, i) => {
        const X = lo + step * i,
          Y = cy - (z / scale) * ph * 0.31;
        if (m.kind === "epochs") {
          hit("set1," + (i + 1), X, Y, step * 0.36);
          if (parts[1] === i + 1) line(X, py, X, py + ph, red, 3);
        }
        if (i) line(X - step, cy - (read[i - 1] / scale) * ph * 0.31, X, Y, aqua);
        if (m.kind === "bank" || m.kind === "loss") line(X, cy, X, Y, z < 0 ? red : gold, 10);
        disk(X, Y, i === this.frame ? 7 : 4, gold);
        if (read.length < 12) txt(String(+z.toFixed(2)), X, Y + (z >= 0 ? 12 : -12), 12, paper, step * 0.89);
      });
    }
    c.restore();
    const yy = top + height * 0.56;
    const rows = portrait && n > 3 ? 2 : 1,
      cols = Math.ceil(n / rows);
    for (let i = 0; i < n; i++) {
      const q = m.tools[i],
        width = (a - 36) / cols,
        X = x + 18 + width * ((i % cols) + 0.5),
        Y = yy + (Math.floor(i / cols) - (rows - 1) / 2) * height * 0.128;
      const r = Math.min(width * 0.31, height * (rows > 1 ? 0.035 : 0.06), 42);
      const f = parts[i] / q.labels.length,
        press = this.changed === i && this.motion ? clamp(1 - (this.clock - this.last) * 6, 0, 1) : 0;
      const active = i === this.chosen;
      hit("p" + i, X, Y, Math.max(r + 8, width * 0.26));
      c.save();
      c.translate(X, Y + press * 4);
      disk(0, 3, r + 4, "#100c0b", active ? gold : "#714822", active ? 2 : 1);
      disk(0, 0, r + 1, metal(0, r));
      disk(0, 0, r * 0.88, "#122b2d");
      if (q.style === "plug") {
        disk(0, 0, r * 0.59, "#010b0d", parts[i] ? aqua : gold, 3);
        if (parts[i]) {
          line(0, -r * 0.56, 0, -r * 1.28, "#cf8350", 6);
          disk(0, 0, r * 0.45, "#28796c");
        }
      } else if (["lever", "gate", "switch", "clamp"].includes(q.style)) {
        line(-r * 0.65, 0, r * 0.65, 0, "#010708", 8);
        disk(
          (q.labels.length === 1 ? 0 : (f * q.labels.length) / (q.labels.length - 1) - 0.5) * r,
          0,
          r * 0.51,
          parts[i] ? "#238573" : "#962e22",
          gold,
          2,
        );
      } else {
        c.save();
        c.rotate(f * tau - press * 0.5);
        for (let j = 0; j < 16; j++) {
          line(0, -r, 0, -r * 0.83, "#30140a", 1.8);
          c.rotate(tau / 16);
        }
        line(0, -r * 0.6, 0, -r, gold, 4);
        c.restore();
      }
      txt(q.labels[parts[i]], 0, 0, small ? 13 : 16, paper, Math.min(width - 5, r * 1.6));
      txt(q.name, 0, r + (small ? 11 : 16), small ? 11 : 14, active ? gold : paper, width - 4);
      c.restore();
    }
    const info = top + height * 0.728;
    const text =
      this.message ||
      (this.ended
        ? t!.pass
          ? this.j.round
            ? "The line is clear. Follow the signal."
            : m.term.split(". ")[0] + ". Try the next tide."
          : t!.why
        : this.running
          ? t!.trace[this.frame]
          : this.pred === null
            ? "Turn a part. Mark your forecast below, then pull."
            : "Forecast " + this.mark(this.pred) + "   ·   Pull to send");
    para(text, info, small ? 12 : 16, this.ended && !v.pass ? red : aqua, a * 0.9);
    const y = top + height * 0.875,
      btnX = x + a * 0.84,
      rad = Math.min(height * 0.061, a * 0.082, 46);
    const gaugeX = x + a * 0.1,
      gap = (a * 0.56) / 5;
    if (!t) {
      line(gaugeX, y, gaugeX + gap * 5, y, gold, 3);
      for (let i = 0; i < 6; i++) {
        const X = gaugeX + gap * i;
        hit("g" + i, X, y, Math.min(28, gap / 2));
        line(X, y - 7, X, y + 8, gold, 2);
        txt(String(this.mark(i)) + (i === 5 ? "+" : ""), X, y + 20, 13, paper, 32);
        if (this.pred === i || (i === 5 && (this.pred ?? 0) > 5)) disk(X, y, 9, red, gold, 2);
      }
      txt("FORECAST  ·  " + this.quantity(), gaugeX + gap * 2.5, y - 19, 11, gold, gap * 5);
    } else {
      const items = this.running ? ["back", "forward"] : ["back", "again"];
      if (this.running) {
        const jumpX = gaugeX + gap * 2.5;
        hit("end", jumpX, y + 24, 19);
        txt("Skip  »", jumpX, y + 26, 11, gold, gap * 1.8);
      }
      items.forEach((id, i) => {
        let X = gaugeX + gap * (0.6 + i * 3.9);
        hit(id, X, y, 26);
        disk(X, y, Math.min(21, rad), metal(y, rad));
        txt(id === "back" ? "◀" : id === "again" ? "↺" : "▶", X, y, 17, "#191917");
      });
      txt(this.frame + 1 + " / " + t.trace.length, gaugeX + gap * 2.5, y - 8, 14, gold);
      txt(
        this.ended
          ? this.mark(this.pred ?? 0) + " → " + Number(t.value.toFixed(2))
          : this.frozen
            ? "Held"
            : "Signal",
        gaugeX + gap * 2.5,
        y + 10,
        13,
        paper,
        gap * 2.35,
      );
    }
    hit("send", btnX, y, rad + 11);
    disk(btnX, y, rad + 4, metal(y, rad));
    disk(btnX, y, rad, this.success ? "#207069" : "#862d1b", gold, 2);
    txt(
      this.success
        ? this.j.round
          ? "Travel"
          : "Retune"
        : this.running
          ? this.frozen
            ? "Play"
            : "Hold"
          : this.ended
            ? "Replay"
            : "Pull",
      btnX,
      y,
      14,
      paper,
      rad * 1.8,
    );
    this.canvas.setAttribute(
      "aria-label",
      [m.job, ...m.tools.map((q, i) => q.name + " " + q.labels[parts[i]]), text].join(". "),
    );
    const status = {
      parts: parts.join(),
      reading: t?.value ?? "",
      line: text,
      mission: this.j.mission,
      round: this.j.round,
      trace: this.frame,
      phase: this.success ? "clear" : this.ended ? "retry" : this.running ? "trace" : "work",
    };
    for (const [k, v] of Object.entries(status)) this.canvas.dataset[k] = String(v);
  }
}
