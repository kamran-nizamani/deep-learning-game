import * as T from "../engine/three.module.min.js";
import {
  group,
  box,
  rod,
  lamp,
  cyl,
  ring,
  glow,
  batch,
  shadow,
  V,
  brass,
  iron,
  rim,
  red,
  green,
  hemp,
  light,
  white,
} from "./tide-kit.ts";
import { chapter } from "./tide-watch.ts";
import { tau } from "./tide-clock.ts";

const wood = "oak:8e5730";
export class Coast {
  quay;
  bench;
  cable;
  bead;
  spindle;
  halo;
  sky;
  rotors: any[] = [];
  rooms: any[] = [];
  arrivals: any[] = [];
  instruments: any[] = [];
  active = 0;
  constructor(scene: any) {
    this.quay = group(scene);
    this.bench = group(scene);
    const b = this.bench;
    box(b, wood, 0, 0.81, 0, 2.75, 0.18, 1.1);
    box(b, green, 0, 1.37, -0.28, 2.42, 1, 0.16);
    for (const y of [0.96, 1.84]) box(b, brass, 0, y, -0.18, 2.5, 0.044, 0.04);
    for (const x of [-1.12, 1.12]) {
      box(b, wood, x, 0.4, 0, 0.17, 0.78, 0.72);
      cyl(b, brass, x, 1.4, -0.11, 0.065, 1.1);
      lamp(b, x, 2, -0.11, 0.72);
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.69;
      cyl(b, iron, x, 1.41, -0.13, 0.306, 0.11, true);
      ring(b, rim, x, 1.41, -0.015, 0.273, 0.02);
      for (let j = 0; j < 13; j++) {
        const a = j * 0.32 - 0.36;
        const v = box(
          b,
          brass,
          x + 0.224 * Math.cos(a),
          1.41 + 0.224 * Math.sin(a),
          0.008,
          0.014,
          0.043,
          0.015,
        );
        v.rotation.z = a - 1.57;
      }
      cyl(b, i === 0 ? red : green, x, 0.984, 0.27, 0.162, 0.128);
      for (let j = 0; j < 4; j++) ring(b, brass, x, 0.94 + j * 0.038, 0.27, 0.158, 0.012, true);
    }
    batch(b);
    shadow(b, 0, 0.011, 0, 4.8, 2.75);
    for (let n = 0; n < 5; n++) {
      const tool = group(b, 0, 2.12, -0.32);
      this.instruments.push(tool);
      if (n === 0) {
        for (const x of [-0.7, 0, 0.7]) {
          cyl(tool, brass, x, 0, 0, 0.12, 0.5);
          cyl(tool, green, x, 0.28, 0, 0.19, 0.19);
          for (let i = 0; i < 6; i++) ring(tool, rim, x, i * 0.062 - 0.1, 0, 0.15, 0.018, true);
        }
      } else if (n === 1) {
        for (const x of [-0.83, 0.83]) {
          cyl(tool, iron, x, 0.07, 0, 0.25, 0.65, true);
          ring(tool, rim, x, 0.07, 0.34, 0.24, 0.032);
          rod(tool, hemp, V(x, 0.28, 0), V(0, 0.58, 0), 0.035);
        }
        box(tool, red, 0, 0.52, 0, 0.36, 0.32, 0.44);
      } else if (n === 2) {
        cyl(tool, iron, 0, 0.28, 0, 0.47, 0.58, true);
        cyl(tool, "lit:69b4bb", 0, 0.28, 0.31, 0.39, 0.04, true);
        for (let i = 0; i < 5; i++) ring(tool, rim, 0, 0.28, 0.33 + i * 0.027, 0.44 - i * 0.074, 0.018);
        for (let i = -3; i <= 3; i++) box(tool, green, i * 0.1, 0.28, 0.47, 0.014, 0.52, 0.016);
      } else if (n === 3) {
        for (const x of [-0.55, 0.55]) {
          cyl(tool, iron, x, 0.22, 0, 0.44, 0.38, true);
          for (const r of [0.16, 0.26, 0.41]) ring(tool, brass, x, 0.22, 0.2, r, 0.029);
          cyl(tool, light, x, 0.22, 0.2, 0.067, 0.1, true);
        }
        for (const y of [-0.2, 0.64]) box(tool, hemp, 0, y, 0, 1.1, 0.045, 0.048);
      } else {
        for (let i = 0; i < 8; i++) {
          const x = (i - 3.5) * 0.25;
          cyl(tool, brass, x, 0.12, 0, 0.076, 0.86 - Math.abs(x) * 0.5);
          cyl(tool, light, x, 0.58 - Math.abs(x) * 0.25, 0, 0.063, 0.09);
        }
      }
      batch(tool);
    }
    this.spindle = group(b, 0, 1.41, 0.035);
    box(this.spindle, light, 0, 0.1, 0, 0.024, 0.202, 0.025);
    cyl(this.spindle, brass, 0, 0, 0, 0.052, 0.066, true);
    this.halo = glow(b, 0, 1.5, 0.14, 2.7, 0x62ffde);
    this.cable = group(scene);
    for (const side of [-0.056, 0.056]) {
      rod(this.cable, iron, V(2 + side, 0.04, -8.2), V(2 + side, 0.04, -2), 0.04);
      rod(this.cable, brass, V(2 + side, 0.04, -2), V(4 + side, 0.05, -3.6), 0.037);
    }
    this.bead = glow(this.cable, 2, 0.13, -6, 0.84, 0x8ffff0);
    this.sky = new T.PointLight(0xffb665, 6, 7);
    b.add(this.sky);
    this.sky.position.set(0, 2.3, 1);
  }
  build(n: number) {
    if (this.rooms[n]) return this.rooms[n];
    const g = group(this.quay);
    this.rooms[n] = g;
    const colors = [green, "metal:964526", "metal:314b65", "metal:485e52", "metal:873827"];
    for (let j = 0; j < 49; j++) box(g, j % 3 ? wood : "oak:794728", 0, -0.095, 6 - j * 0.31, 15, 0.18, 0.3);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const x = side * 7.1,
          z = 6 - j * 3.6;
        cyl(g, wood, x, 1.68, z, 0.157, 4.6, false, 12);
        cyl(g, brass, x, 1.1, z, 0.18, 0.17);
        if (j % 2 === 0) lamp(g, x, 2.7, z, 1.6);
        if (j) for (const y of [0.5, 0.96]) rod(g, hemp, V(x, y, z), V(x, y, z + 3.6), 0.039);
      }
      for (const z of [4, -5]) {
        const x = side * 5.6;
        for (let i = 0; i < 3; i++) {
          cyl(g, colors[n], x + i * 0.3, 1.2, z + i * 0.73, 0.44, 2.45, false, 12);
          for (const y of [0.15, 1.8, 2.36]) cyl(g, brass, x + i * 0.3, y, z + i * 0.73, 0.46, 0.089);
        }
      }
    }
    const marks = [];
    for (let i = 0; i < 10; i++) {
      const x = i - 4.5;
      cyl(g, iron, x, 0.39, -7, 0.056, 0.72);
      marks.push(cyl(g, light, x, 0.81, -7, 0.094, 0.23));
    }
    this.arrivals[n] = marks;
    const rotor = group(this.quay, -5, 3.4, -7);
    this.rotors[n] = rotor;
    if (n === 0 || n === 1) {
      for (const s of [-1, 1]) {
        box(g, wood, s * 4.9, 3.3, -7.5, 0.38, 6.7, 0.38);
        rod(g, iron, V(s * 4.9, 3.8, -7.5), V(s * 2.9, 6.28, -7.5), 0.159);
        lamp(g, s * 4, 5.9, -7.5, 1.3);
      }
      box(g, wood, 0, 6.4, -7.5, 11, 0.37, 0.34);
      if (n === 1) {
        for (let i = 0; i < 24; i++) box(g, "stone:58504a", 0, 3.7, -8.4 + i * 0.61, 15, 0.15, 0.6);
        for (let i = 0; i < 8; i++) rod(g, brass, V(6, 0, -6 + i * 1.4), V(6, 3.63, -6 + i * 1.4), 0.14);
      }
      for (const z of [-0.37, 0.37]) ring(rotor, brass, 0, 0, z, 2.66, 0.103);
      for (let i = 0; i < 16; i++) {
        const spoke = group(rotor);
        spoke.rotation.z = (i * tau) / 16;
        box(spoke, wood, 0, 2.62, 0, 0.45, 0.14, 0.96);
        if (i % 2 === 0) box(spoke, iron, 0, 1.29, 0, 0.19, 2.62, 0.25);
      }
    } else if (n === 2) {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 10;
        const beam = group(g);
        beam.rotation.z = a;
        box(beam, iron, 6.9, 0, -5, 0.19, 0.33, 16);
      }
      ring(g, brass, 0, 0, -6, 6.93, 0.19);
      ring(g, brass, 0, 0, 2, 6.93, 0.19);
      rotor.position.set(4.6, 2, -5);
      for (let i = 0; i < 4; i++) {
        const r = ring(rotor, i % 2 ? brass : rim, 0, 0, 0, 2 - i * 0.25, 0.04);
        r.rotation.y = i * 0.63;
      }
      cyl(rotor, light, 0, 0, 0, 0.37, 0.84, true);
    } else {
      for (const side of [-1, 1]) {
        const x = side * 5.6;
        for (const s of [-1, 1]) rod(g, iron, V(x + s, 0, -6), V(x, 13, -6), 0.1);
        for (let i = 0; i < 12; i++)
          rod(
            g,
            i % 2 ? rim : iron,
            V(x + (1 - i / 13) * (i % 2 ? 1 : -1), i, -6),
            V(x - (1 - (i + 1) / 13) * (i % 2 ? 1 : -1), i + 1, -6),
            0.052,
          );
        for (let i = 0; i < 4; i++) rod(g, hemp, V(x, 7 + i, -6), V(0, 5 + i, -6), 0.033);
        for (let i = 0; i < 3; i++) lamp(g, x, 6 + 3 * i, -6, 1.45);
      }
      for (let i = 0; i < 3; i++) {
        const arm = group(rotor);
        arm.rotation.z = (i * tau) / 3;
        box(arm, white, 0, 1.5, 0, 0.23, 3, 0.091);
      }
      if (n === 4) for (let i = 0; i < 12; i++) lamp(g, i - 5.5, 3 + 0.045 * (i - 5.5) ** 2, -6, 0.96);
    }
    for (const mark of marks) this.quay.attach(mark);
    batch(g);
    batch(rotor);
  }
  select(id: number) {
    const n = (this.active = chapter(id));
    this.instruments.forEach((tool, i) => (tool.visible = n === i && id > 1));
    this.quay.visible = id >= 2 && id <= 33;
    if (this.quay.visible) this.build(n);
    this.arrivals.forEach((row, i) =>
      row.forEach((mark: any, k: number) => (mark.visible = i === n && id > [1, 11, 20, 24, 30][i] + k)),
    );
    this.rooms.forEach((g, i) => {
      g.visible = i === n;
      this.rotors[i].visible = i === n;
    });
    this.bench.visible = id > 0 && id <= 33;
    this.cable.visible = id === 1;
    this.bench.position.set(
      id === 1 ? 4 : (((id - 2) % 3) - 1) * 2.6,
      0,
      id === 1 ? -3.71 : -4.38 + (id % 2) * 2,
    );
  }
  tick(t: number) {
    this.rotors.forEach((g) => (g.rotation.z = t * 0.24));
    this.halo.material.opacity = 0.34 + 0.22 * Math.sin(t * 3);
    this.spindle.rotation.z = 0.85 * Math.sin(t * 2.4);
    const u = (t * 0.48) % 1;
    this.bead.position.set(
      2 + Math.max(0, u - 0.7) * 6.66,
      0.135,
      u < 0.7 ? -8.2 + u * 8.86 : -2 - (u - 0.7) * 5.33,
    );
  }
}
