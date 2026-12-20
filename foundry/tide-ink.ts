import { V } from "./tide-kit.ts";
import { tau, type Clock } from "./tide-clock.ts";
import { stair } from "./tide-tower.ts";
import type { Keeper } from "./tide-pilot.ts";
import { chapter, type Journal } from "./tide-watch.ts";

// Project the same landmarks into a painted canvas when a GPU context is unavailable.
// There is no second simulation or set of hitboxes.
export function paint(
  c: CanvasRenderingContext2D,
  camera: any,
  k: Clock,
  p: Keeper,
  j: Journal,
  title: boolean,
  dock: any,
) {
  const w = c.canvas.width,
    h = c.canvas.height,
    u = Math.min(w, h),
    t = p.still ? 0 : k.time;
  const brass = "#d49954",
    ink = "#0e2029",
    cream = "#ffeabd",
    sky = "#558897";
  const r = (i: number) => Math.abs(Math.sin(i * 1433.17) * 9371.7) % 1;
  type Color = string | CanvasGradient;
  const fill = (col: Color, x: number, y: number, a: number, b: number) => {
    c.fillStyle = col;
    c.fillRect(x, y, a, b);
  };
  function grad(top: number, bt: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, top, 0, bt);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function line(col: Color, b: number, ...points: number[]) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.strokeStyle = col;
    c.lineWidth = Math.max(0.6, b);
    c.stroke();
  }
  function shape(col: Color, ...points: number[]) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  function circle(col: Color, x: number, y: number, a: number, stroke = 0) {
    c.beginPath();
    c.arc(x, y, Math.max(0.001, a), 0, tau);
    if (stroke) {
      c.strokeStyle = col;
      c.lineWidth = stroke;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  }
  function glow(x: number, y: number, a: number, color = "#ffb557") {
    const g = c.createRadialGradient(x, y, 0, x, y, a);
    g.addColorStop(0, "#fff6dc");
    g.addColorStop(0.12, color + "9b");
    g.addColorStop(0.45, color + "34");
    g.addColorStop(1, color + "00");
    circle(g, x, y, a);
  }
  const focal = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const project = (x: number, y: number, z: number) => {
    const q = V(x, y, z).applyMatrix4(camera.matrixWorldInverse);
    const scale = focal / Math.max(0.05, -q.z);
    return [w / 2 + q.x * scale, h / 2 - q.y * scale, q.z < -0.06 ? scale : 0] as const;
  };
  const prog = title ? 0 : j.mission,
    coast = prog >= 2 && !j.done && j.stage !== "final";
  const dawn = !title && j.done;
  const horizon = h * (title ? 0.63 : 0.56) + Math.sin(camera.rotation.x) * focal;
  const pan = title ? 0 : Math.sin(camera.rotation.y) * focal;
  fill(grad(0, horizon, "#071d31", dawn ? "#c07b6c" : "#305469", dawn ? "#ffce85" : "#84a5ac"), 0, 0, w, h);
  const mx = w * 0.69 + pan,
    my = horizon - u * 0.34;
  glow(mx, my, u * 0.42, dawn ? "#ffba66" : "#a7e5fd");
  circle(dawn ? "#fff3c7" : "#e1eff0", mx, my, u * 0.059);
  for (let i = 0; i < 74; i++) {
    c.beginPath();
    const x = ((r(i) * w * 1.6 + t * u * 0.003 + pan * 0.08 + w * 1.6) % (1.6 * w)) - w * 0.3,
      y = horizon - h * (0.12 + 0.77 * r(i + 8));
    c.ellipse(x, y, w * (0.06 + 0.19 * r(i + 37)), h * 0.04, -0.04, 0, tau);
    c.fillStyle = dawn ? "#e9bba32a" : "#102f4430";
    c.fill();
  }
  for (let n = 0; n < 3; n++) {
    const pts = [-w, horizon + 1];
    for (let i = 0; i <= 80; i++) {
      const x = ((i / 80) * 3 - 1) * w + pan * (0.1 + n * 0.11);
      const m = 1 - Math.exp(-(((x - w * 0.56 - pan * 0.33) / w) ** 2) * 21);
      pts.push(x, horizon - u * (0.023 + (r(i + n * 60) * 0.12 + 0.17 - n * 0.04) * m));
    }
    shape(["#4b697a", "#2c4c5e", "#122e40"][n], ...pts, w * 2, horizon + 1);
  }
  fill(grad(horizon, h, "#507788", "#254453", "#071a26"), 0, horizon, w, h - horizon);
  for (let i = 1; i < 840; i++) {
    const v = r(i * 13),
      x = r(i + 9) * w + Math.sin(i + t) * v * 11,
      y = horizon + v * (h - horizon);
    line(
      Math.abs(x - mx) < u * (0.05 + v * 0.18) ? "#ffedbf88" : i % 2 ? "#07141f65" : "#add5d533",
      0.5 + v * 1.5,
      x,
      y,
      x + w * 0.06 * r(i + 10),
      y,
    );
  }
  const [lx, ly] = project(2, -1.2, -55);
  const lighthouse = (x: number, y: number, s: number, lit: boolean) => {
    shape(
      grad(y, y + s, "#f7d69e", "#915e43"),
      x - s * 0.125,
      y,
      x + s * 0.125,
      y,
      x + s * 0.23,
      y + s,
      x - s * 0.23,
      y + s,
    );
    shape("#182532a8", x, y, x + s * 0.125, y, x + s * 0.23, y + s, x, y + s);
    for (let i = 1; i < 4; i++) fill("#182632", x - s * 0.064, y + i * s * 0.208, s * 0.044, s * 0.079);
    fill(ink, x - 0.196 * s, y - 0.043 * s, 0.392 * s, 0.078 * s);
    fill(ink, x - 0.127 * s, y - 0.222 * s, 0.254 * s, 0.19 * s);
    shape(ink, x - s * 0.205, y - 0.22 * s, x, y - 0.38 * s, x + 0.205 * s, y - 0.22 * s);
    line(ink, s * 0.014, x, y - 0.43 * s, x, y - 0.3 * s);
    if (lit) {
      fill(cream, x - 0.099 * s, y - 0.194 * s, 0.198 * s, 0.119 * s);
      glow(x, y - 0.14 * s, s * 0.75);
    }
  };
  const X = title ? w * 0.746 : lx,
    Y = title ? horizon - u * 0.27 : ly;
  if (title) {
    shape(
      "#0d202b",
      X - u * 0.2,
      horizon + u * 0.04,
      X - u * 0.07,
      Y + u * 0.19,
      X + u * 0.13,
      Y + u * 0.21,
      w,
      horizon - 0.2 * u,
      w,
      horizon + u * 0.09,
    );
    lighthouse(X, Y, u * 0.23, true);
    for (let i = 0; i < 6; i++) fill("#f3ab61", X + u * (0.08 + i * 0.034), Y + u * 0.2, u * 0.013, u * 0.012);
  } else {
    lighthouse(X, Y, u * 0.085, k.won);
    if (k.won) glow(X, Y, u * (0.06 + 0.016 * Math.cos(t * 3)));
    for (let i = 0; i < (dawn ? 36 : prog); i++)
      glow(X + (r(i) - 0.5) * w * 0.64, horizon - 4 - r(i + 8) * u * 0.041, u * 0.013);
  }
  if (title || (k.running && !coast)) {
    const phase = k.lens * tau,
      dx = title ? -w * (0.74 + 0.18 * Math.cos(phase)) : Math.sin(phase) * w * 1.65;
    const x = title ? X : w * 0.5,
      y = title ? Y - u * 0.033 : horizon - u * 0.24;
    const tx = title ? X + dx : w / 2 + pan - dx,
      ty = title ? y + u * 0.18 * Math.sin(phase) : horizon;
    const g = c.createLinearGradient(x, y, tx, ty);
    g.addColorStop(0, "#ffe4a3ac");
    g.addColorStop(1, "#ffc56e18");
    if (title || Math.cos(phase) > 0) shape(g, x, y - 3, tx, ty - u * 0.088, tx, ty + u * 0.088, x, y + 4);
    if (!title && k.time - k.flash < 0.25) glow(X, Y, u * 0.25);
  }
  function wheel(x: number, y: number, s: number, n: number, turn: number) {
    if (s <= 0 || s > w * 2) return;
    c.save();
    c.translate(x, y);
    c.rotate(turn * tau);
    const metal = grad(-s, s, "#ffd494", "#9b592d", "#ffe19b", "#bd753a");
    circle("#281713", 0, 3, s * 0.93, s * 0.22);
    circle(metal, 0, 0, s * 0.88, s * 0.19);
    for (let i = 0; i < n; i++) {
      if (i || n !== 12) fill(metal, (-s * 1.54) / n, -s * 1.11, (s * 3.08) / n, 0.21 * s);
      c.rotate(tau / n);
    }
    for (let i = 0; i < 6; i++) {
      line(brass, s * 0.102, 0, 0, 0, s * 0.86);
      c.rotate(tau / 6);
    }
    circle(metal, 0, 0, s * 0.28);
    circle("#39251c", 0, 0, s * 0.12);
    c.restore();
  }
  if (!title && p.stairs) {
    const wall = grad(0, h, "#102733", "#384248", "#19242b");
    fill(wall, 0, 0, w, h);
    for (let row = 0; row < 16; row++)
      for (let i = -1; i < 10; i++) {
        const x = ((i + (row % 2) * 0.5) * w) / 9;
        fill(i % 2 ? "#d9ac8211" : "#08111225", x, (h / 14) * row, w / 9 - 2, h / 14 - 3);
      }
    for (let n = 1; n <= 6; n++) {
      const a = -0.84 * (n - 1),
        [x, y, d] = project(...(stair(a, 3, 1.6).toArray() as [number, number, number]));
      if (d && d < w) {
        fill(ink, x - d * 0.12, y - d * 0.2, d * 0.24, d * 0.4);
        fill(cream, x - d * 0.077, y - d * 0.127, d * 0.154, d * 0.24);
        glow(x, y, 0.84 * d);
      }
    }
    for (let i = 0; i < 30; i++) {
      const a = -i * 0.16;
      const [x, y, s] = project(...(stair(a, 1.23).toArray() as [number, number, number]));
      const [b, d, q] = project(...(stair(a, 3.29).toArray() as [number, number, number]));
      if (!s || !q || s > w * 3 || q > w * 3) continue;
      shape("#39231b", x, y, b, d, b, d + q * 0.24, x, y + s * 0.24);
      line("#c28349", s * 0.041, x, y, b, d);
      for (const [X, Y, R] of [
        [x, y, s],
        [b, d, q],
      ]) {
        line("#19191e", 0.037 * R, X, Y, X, Y - R * 0.87);
        circle(brass, X, Y - R * 0.87, R * 0.037);
      }
    }
  } else if (!title && (coast || !p.outside)) {
    const floor = horizon + h * 0.12;
    fill(grad(floor, h, "#975838", "#301a17"), 0, floor, w, h - floor);
    for (let i = -12; i < 13; i++)
      line("#301b19cc", 2, w * 0.5 + pan + i * w * 0.044, floor, w * 0.5 + pan + i * w * 0.14, h);
    if (coast || prog === 1) {
      const [x, y, s] = project(dock.x, 1.4, dock.z);
      if (s > 0) {
        fill("#452e21", x - s * 1.48, y - 0.7 * s, 2.96 * s, 2.1 * s);
        fill("#123d40", x - s * 1.35, y - s * 0.58, 2.7 * s, s * 1.04);
        for (const offset of [-0.74, 0, 0.74]) {
          circle(brass, x + s * offset, y, s * 0.3);
          circle(ink, x + s * offset, y, s * 0.26);
          line(cream, s * 0.024, x + s * offset, y, x + s * (offset + Math.sin(t) * 0.16), y - 0.16 * s);
        }
        glow(x, y - s * 0.57, s * 0.72, "#67ffee");
        const n = chapter(prog);
        if (n < 2) wheel(x - 2.5 * s, y - 0.54 * s, s * (1 + n * 0.3), 24, t * 0.04);
        else if (n === 2) for (let i = 1; i < 6; i++) circle(brass, x, y - 1.35 * s, i * s * 0.13, s * 0.048);
        else
          for (const a of [-1, 1]) {
            line(ink, 0.076 * s, x + a * 2 * s, y + s, x + a * 2.4 * s, y - s * 3);
            glow(x + a * 2.4 * s, y - s * 3, s * 0.34);
          }
      }
    } else {
      const [x, y, s] = project(-1, 1.49, 1.13);
      if (s > 0) {
        fill(
          grad(y - s * 1.6, y + s * 1.6, "#824f34", "#301d1c"),
          x - 1.94 * s,
          y - s * 1.66,
          3.9 * s,
          3.2 * s,
        );
        for (let i = 0; i < 20; i++)
          line(
            "#210f0e45",
            1,
            x - 1.91 * s,
            y + s * (i * 0.16 - 1.62),
            x + 1.91 * s,
            y + s * (i * 0.16 - 1.62),
          );
        fill(ink, x - 0.7 * s, y - 1.4 * s, s * 1.4, s * 0.67);
        const a = k.lens * tau;
        for (let i = -5; i <= 5; i++) fill("#b27845", x + s * i * 0.115, y - 1.32 * s, s * 0.035, s * 0.52);
        glow(x + Math.sin(a) * s * 0.47, y - s * 1.05, s * (k.running ? 0.68 : 0.15));
        circle(ink, x, y, s * 0.76);
        circle(brass, x, y, s * 0.746, 0.033 * s);
        circle(brass, x, y, s * 0.073);
        if (k.shaft)
          wheel(
            x,
            y + (k.shaft === 12 ? 0.023 * Math.sin(t * 12) * s : 0),
            s * (k.shaft === 12 ? 0.265 : 0.45),
            k.shaft,
            k.lens,
          );
        wheel(x, y + s * (k.shaft === 24 ? 0.625 : 0.45), s * 0.168, 10, -k.drive * 1.2);
        if (k.lid < 1) {
          c.save();
          c.translate(x, y + s * (0.74 * k.lid));
          c.scale(1, 1 - k.lid);
          circle("#965528", 0, 0, s * 0.72);
          circle("#0e393b", 0, 0, s * 0.655);
          circle(brass, 0, 0, s * 0.52, 0.016 * s);
          for (let i = 0; i < 24; i++) {
            circle(cream, 0, s * 0.598, s * 0.009);
            c.rotate(tau / 24);
          }
          line(brass, s * 0.068, -s * 0.178, 0, s * 0.178, 0);
          circle(brass, 0, 0, s * 0.09);
          c.restore();
        }
        const [b, d, q] = project(-2.45, 1.42, 0.99);
        if (q) {
          circle(ink, b, d, q * 0.54);
          circle(brass, b, d, q * 0.065);
          if (k.spare) wheel(b, d, q * (k.spare === 24 ? 0.45 : 0.26), k.spare, 0);
        }
        const [cx, cy, z] = project(0.355, 1.28, 1.16);
        if (z) {
          const end = cy + z * (0.84 - k.charge / 52);
          line(brass, z * 0.018, cx, cy - z * 0.77, cx + z * 0.31, cy - z * 0.77, cx + z * 0.31, end);
          fill(brass, cx + z * 0.22, end, z * 0.18, z * 0.23);
          circle(ink, cx, cy, z * 0.34);
          wheel(cx, cy, z * 0.28, 16, k.turns);
          circle(
            "#ea5036",
            cx + z * 0.2 * Math.cos(k.turns * tau),
            cy + z * 0.2 * Math.sin(k.turns * tau),
            z * 0.106,
          );
        }
        if (k.hand) wheel(w * 0.76, h * 0.84, u * 0.14, k.hand, 0);
      }
    }
  } else if (!title) {
    for (let i = 0; i < 10; i++) fill(ink, (i * w) / 9, h * 0.8, u * 0.016, h * 0.2);
    fill("#69412e", 0, h * 0.79, w, h * 0.025);
    fill(brass, 0, h * 0.79, w, 2);
    if (j.stage === "reply") {
      line(brass, 4, w * 0.28, h, w * 0.5, h * 0.8);
      const f = (t * 0.7) % 1;
      glow(w * (0.28 + 0.22 * f), h * (1 - f * 0.2), u * 0.084, "#62ffd1");
    }
  }
  if ((title || p.outside || coast) && !dawn) {
    for (let i = 1; i < 220; i++) {
      const y = ((r(i) + t * (0.61 + r(2 * i) * 0.28)) % 1) * h,
        x = r(11 * i) * w;
      line("#cee9fa4a", 1, x, y, x - 3, y + h * 0.02);
    }
  }
  const shade = c.createRadialGradient(w / 2, h / 2, 0.1 * u, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  shade.addColorStop(0, "#050d1900");
  shade.addColorStop(1, "#010811a0");
  fill(shade, 0, 0, w, h);
}
