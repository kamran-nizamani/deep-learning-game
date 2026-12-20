import { paint } from "./tide-ink.ts";
import * as T from "../engine/three.module.min.js";
import { Clock, tau, clamp, type Part } from "./tide-clock.ts";
import { V } from "./tide-kit.ts";
import { Sea } from "./tide-sea.ts";
import { tower } from "./tide-tower.ts";
import { Machine } from "./tide-machine.ts";
import { Keeper } from "./tide-pilot.ts";
import { game as g, audio as sound, bench, el, pref } from "./tide-session.ts";
import { Coast } from "./tide-harbor.ts";
import { chapter } from "./tide-watch.ts";
const canvas = el("world") as HTMLCanvasElement,
  hint = el("hint");
export function launch() {
  const context = canvas.getContext("webgl2", { alpha: false, antialias: true });
  const ink = context ? null : canvas.getContext("2d", { alpha: false });
  const renderer = context ? new T.WebGLRenderer({ canvas, context, alpha: false, antialias: true }) : null;
  if (!ink && !renderer) throw Error("No graphics context available");
  canvas.dataset.graphics = ink ? "painted" : "WebGL2";
  const camera = new T.PerspectiveCamera(64, 1, 0.035, 230),
    scene = new T.Scene();
  scene.add(camera);
  // Edge falloff and fine film grain in a single overlay pass.
  const grade = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader:
        "varying vec2 v;void main(){vec2 uv=v-.5;float grain=fract(sin(dot(gl_FragCoord.xy,vec2(4.5,78.2)))*4567.);gl_FragColor=vec4(.009,.017,.023,.027*grain+.44*smoothstep(.055,.55,dot(uv,uv)));}",
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  );
  grade.frustumCulled = false;
  grade.renderOrder = 100;
  camera.add(grade);
  scene.background = new T.Color(0x233f48);
  scene.fog = new T.FogExp2(0x29404a, 0.009);
  const c = new Clock(),
    p = new Keeper(c);
  const shore = new Coast(scene),
    house = new T.Group();
  scene.add(house);
  const sea = new Sea(scene),
    fire = tower(house),
    machine = new Machine(house, camera);
  scene.add(new T.HemisphereLight(0xffeedc, 0x577188, 0.94));
  let clean = false,
    low = pref.low,
    caption = pref.captions;
  let passage = 0,
    arriving = false,
    lift = 0,
    endTime = 0;
  const district = () => g.j.mission > 1 && g.j.stage !== "final" && !g.j.done;
  let last = 0,
    acc = 0,
    hold = false,
    lookSpeed = 1,
    lost = false,
    zoom = 0,
    short = "",
    until = 0;
  let touch = matchMedia("(pointer:coarse)").matches;
  p.still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const held = new Set<string>();
  let pointer: { x: number; y: number; sx: number; sy: number; id: Part | null; d: number; at: number } | null =
    null;
  const recall = () => {
    held.clear();
    fingers.clear();
    pointer = null;
    hold = false;
    last = 0;
  };
  // Scale only the 3D target. Text and the instruments retain native coordinates.
  let pixelBudget = 1320000,
    slowFrames = 0,
    fastFrames = 0;
  function adapt(dt: number) {
    slowFrames = dt > 0.043 ? slowFrames + 1 : 0;
    fastFrames = dt > 0 && dt < 0.021 ? fastFrames + 1 : 0;
    if (slowFrames >= 12 && canvas.width * canvas.height > 225000) {
      pixelBudget = Math.max(210000, Math.floor(canvas.width * canvas.height * 0.64));
    } else if (fastFrames >= 200 && pixelBudget < 1320000 && !low) {
      pixelBudget = Math.min(1320000, Math.floor(pixelBudget * 1.2));
    } else return;
    slowFrames = fastFrames = 0;
    resize();
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    p.portrait = camera.aspect < 0.85;
    const scale = Math.min(
      devicePixelRatio,
      1.55,
      Math.sqrt((low ? Math.min(pixelBudget, 340000) : pixelBudget) / innerWidth / innerHeight),
    );
    if (renderer) renderer.setSize(Math.ceil(innerWidth * scale), Math.ceil(innerHeight * scale), false);
    else {
      canvas.width = Math.ceil(innerWidth * scale);
      canvas.height = Math.ceil(innerHeight * scale);
    }
  }
  resize();
  addEventListener("resize", resize);
  function cue(id: string) {
    const far = Math.hypot(p.x + 1, p.z - 0.68, p.y);
    const local = ["clunk", "tick", "wind", "seat", "pull", "jam", "lid", "ratchet"].includes(id);
    const pan = local
      ? clamp(((-1 - p.x) * Math.cos(p.yaw) - (0.68 - p.z) * Math.sin(p.yaw)) / Math.max(1, far), -0.9, 0.9)
      : 0;
    sound.play(id, pan, local ? Math.min(1, 3 / (1 + far)) : 0.86);
    if (caption && ["reply", "bell", "clunk", "pass", "seat", "jam"].includes(id)) {
      short = {
        reply: "A horn answers across the water",
        bell: "Four-second regulator bell",
        clunk: "A tooth skips",
        pass: "Light sweeps over the harbor",
        seat: "Metal locks into place",
        jam: "Empty shaft rattles",
      }[id]!;
      until = c.time + 0.87;
    }
  }
  c.cue = cue;
  const positions: { [key: string]: number[] } = {
    case: [-1, 1.32, 1.36, 0.876],
    shaft: [-1, 1.49, 1.13, 0.54],
    spare: [-2.45, 1.42, 0.99, 0.535],
    crank: [0.355, 1.28, 1.16, 0.46],
    walk: [1.95, 1.52, -4.8, 1.28],
  };
  const ray = new T.Raycaster();
  const xy = (x: number, y: number) => new T.Vector2((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight);
  function pick(x: number, y: number): Part | null {
    if (p.stairs) return "stairs";
    if (p.outside && y > innerHeight * 0.7) return "return";
    ray.setFromCamera(xy(x, y), camera);
    let best = 1.32,
      hit: Part | null = null;
    if (p.z > 1.6 && p.z < 4.1) {
      for (const id of [c.open ? "shaft" : "case", "spare", "crank"]) {
        const [a, b, z, r] = positions[id];
        const at = ray.ray.intersectPlane(new T.Plane(V(0, 0, 1), -z), V());
        if (!at) continue;
        const d = Math.hypot(at.x - a, at.y - b) / r;
        if (d < best) {
          best = d;
          hit = id as Part;
        }
      }
      if (hit) return hit;
      if (c.open && y > innerHeight * 0.86) {
        const at = ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), -0.27), V());
        if (at && Math.abs(at.x + 1) < 0.87 && at.z < 3.16 && at.z > 1.32) return "case";
      }
    }
    if (c.running && p.bench && (x > innerWidth * 0.89 || y < innerHeight * 0.25)) return "walk";
    const door = ray.ray.intersectPlane(new T.Plane(V(0, 0, 1), 4.8), V());
    if (door && door.x > 0.37 && door.x < 3.49 && door.y < 3.93 && door.y > -0.47)
      return p.outside ? "return" : "walk";
    if (!p.outside && p.z > -5.1 && ray.ray.direction.z < -0.45 && c.running && ray.ray.direction.x > -0.25)
      return "walk";
    if (p.outside && ray.ray.direction.z > 0.1) return "return";
    return null;
  }
  function interact(x: number, y: number) {
    const k = pick(x, y);
    if (k) {
      p.use(k);
      return;
    }
    if (p.outside) return;
    const at = ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
    if (at) p.approach(at.x, at.z);
    else if (c.running) p.use("walk");
  }
  function expected(): Part {
    if (p.stairs) return "stairs";
    if (p.outside) return "return";
    if (c.running && (!p.bench || !c.wrong)) return "walk";
    if (!p.bench) return "return";
    if (!c.open && c.shaft === 12) return "case";
    if (c.shaft === 12) return "shaft";
    if (!c.shaft && c.hand !== 24) return "spare";
    if (!c.shaft) return "shaft";
    return "crank";
  }
  function use() {
    const id = pick(innerWidth / 2, innerHeight / 2);
    if (p.outside) p.use("return");
    else if (id) p.use(id);
    else if (!p.bench) p.use("return");
  }
  function centerView() {
    zoom = 0;
    if (p.stairs) {
      p.look = p.tilt = 0;
      return;
    }
    const yaw = p.outside ? Math.atan2(p.x - 1.98, p.z + 71) : Math.atan2(p.x + 1, p.z - 0.68);
    p.face(yaw, p.outside ? -0.092 : 0);
  }
  function travel() {
    if (g.j.stage === "final") {
      if (Math.abs(p.yaw - Math.round(p.yaw / tau) * tau) > 0.16 || Math.abs(p.pitch + 0.092) > 0.22) {
        el("speech").textContent = "Center the distant lantern before sending.";
        return;
      }
      g.finish();
      endTime = c.time;
      cue("reply");
      return;
    }
    if (g.j.done) {
      if (c.time - endTime >= 4) g.menu("credits");
      return;
    }
    if (arriving) return;
    const b = shore.bench.position;
    arriving = true;
    p.cancel();
    if (!district() && p.z < -4.1) p.path.push({ x: 1.96, z: -5.65 }, { x: 1.96, z: -2.16 });
    p.path.push({ x: b.x, z: b.z + 2.16 });
    cue("pull");
  }
  function atDesk() {
    return g.j.stage === "craft";
  }
  function setup() {
    recall();
    zoom = 0;
    inspect = 0;
    clean = false;
    arriving = false;
    bench.canvas.hidden = true;
    hint.textContent = "";
    el("speech").textContent = "";
    Object.assign(c, new Clock());
    c.cue = cue;
    Object.assign(p, new Keeper(c));
    p.still = pref.reduce;
    resize();
    const j = g.j,
      home = !g.started,
      finish = j.done || j.stage === "final";
    const id = home || finish ? 0 : j.mission;
    house.visible = home || !district();
    shore.select(id);
    passage = 0;
    lift = 0;
    if (home) {
      c.lens = -0.12;
      return;
    }
    if (!j.mission) {
      Object.assign(c, j.gear);
      c.lid = c.open ? 1 : 0;
      if (j.gear.bench)
        Object.assign(p, { stairs: false, x: -1, y: 0, z: p.portrait ? 3.72 : 3.32, yaw: 0, pitch: 0 });
      return;
    }
    Object.assign(c, { shaft: 24, spare: 12, charge: 36, speed: 0.5, answer: -0, open: true, lid: 1, time: 4 });
    Object.assign(p, { stairs: false, x: 1.98, y: 0, z: -8.36, yaw: 0, pitch: -0.092 });
    if (finish) {
      endTime = c.time;
      p.yaw = j.done ? 0 : 0.45;
      return;
    }
    if (j.stage === "reply") {
      c.time = 0;
      return;
    }
    if (atDesk()) {
      bench.open(j);
      p.x = shore.bench.position.x;
      p.z = shore.bench.position.z + 2.15;
      p.pitch = -0.1;
      draw(0);
    } else if (!district()) {
      p.z = -1;
      p.x = 2;
      p.yaw = -0.52;
    } else {
      p.x = 0;
      p.z = 4.9;
      p.yaw = Math.atan2(-shore.bench.position.x, 4.9 - shore.bench.position.z);
      passage = pref.reduce ? 0 : 1;
    }
  }
  g.stop = recall;
  g.load = setup;
  g.sync = () => {
    low = pref.low;
    lookSpeed = pref.sensitivity;
    caption = pref.captions;
    p.still = pref.reduce;
    resize();
  };
  g.focus = () => {
    (atDesk() ? bench.canvas : canvas).focus({ preventScroll: true });
  };
  g.recenter = () => {
    if (g.j.mission && !g.j.done && g.j.stage !== "final")
      p.face(Math.atan2(p.x - shore.bench.position.x, p.z - shore.bench.position.z), -0.1);
    else centerView();
  };
  let firstFinger = -1,
    firstX = 0,
    firstY = 0,
    span = 0;
  const fingers = new Map<number, [number, number]>();
  const distance = () => {
    const [a, b] = fingers.values();
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (g.page) return;
    sound.start();
    touch = e.pointerType === "touch";
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size > 1) {
      span = distance();
      pointer = null;
      hold = false;
      return;
    }
    const x = e.clientX,
      y = e.clientY,
      id = g.j.mission ? null : pick(x, y);
    pointer = { x, y, sx: x, sy: y, id, d: 0, at: c.time };
    if (id === "crank" && p.bench) {
      c.act(id);
      hold = true;
    }
  };
  canvas.onpointermove = (e) => {
    const x = e.clientX,
      y = e.clientY,
      a = pointer;
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [x, y]);
    if (fingers.size === 2) {
      const v = distance();
      zoom = clamp(zoom + (v - span) * 0.06, 0, 19);
      span = v;
      return;
    }
    if (!a) {
      canvas.style.cursor = g.j.mission || pick(x, y) ? "pointer" : "grab";
      return;
    }
    const dx = x - a.x,
      dy = y - a.y;
    a.x = x;
    a.y = y;
    a.d += Math.hypot(dx, dy);
    if (a.d > 7 && !hold) p.orbit(dx * lookSpeed * 0.0046, dy * lookSpeed * 0.0046);
  };
  canvas.onpointercancel = () => {
    pointer = null;
    hold = false;
    fingers.clear();
  };
  canvas.onpointerup = (e) => {
    fingers.delete(e.pointerId);
    if (!g.page && pointer && !hold && pointer.d < 10) {
      if (g.j.stage === "final" && touch) {
        centerView();
        if (Math.abs(p.yaw) < 0.16) travel();
      } else if (g.j.mission) travel();
      else interact(pointer.sx, pointer.sy);
    }
    pointer = null;
    hold = false;
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    if (!g.page) zoom = clamp(zoom - e.deltaY * 0.02, 0, 19);
  };
  let benchHit = "";
  bench.canvas.onpointerdown = (e) => {
    if (g.page) return;
    firstFinger = e.pointerId;
    firstX = e.clientX;
    firstY = e.clientY;
    benchHit = bench.pick(firstX, firstY);
    bench.canvas.setPointerCapture(firstFinger);
  };
  bench.canvas.onpointerup = (e) => {
    if (g.page || e.pointerId !== firstFinger) return;
    const end = bench.pick(e.clientX, e.clientY);
    if (benchHit.startsWith("p") && Math.hypot(firstX - e.clientX, firstY - e.clientY) > 15) {
      bench.change(+benchHit.slice(1), e.clientX - firstX + firstY - e.clientY < 0 ? -1 : 1);
    } else if (benchHit === end) bench.act(end);
    firstFinger = -1;
  };
  const mapKey = (k: string) =>
    ["w", "a", "s", "d", "e", "c", "h"][pref.keys.indexOf(k)] ?? ("wasdech".includes(k) ? "" : k);
  addEventListener("keydown", (e) => {
    if (g.page || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = mapKey(e.key.toLowerCase());
    if (!k) return;
    if (k === "escape" || k === "h") {
      e.preventDefault();
      g.menu(k === "escape" ? "pause" : "note");
      return;
    }
    if (atDesk()) {
      if (k === "tab" || k === "enter" || k === " " || k.startsWith("arrow")) e.preventDefault();
      if (!e.repeat) bench.key(k);
      return;
    }
    if (
      ![
        "w",
        "s",
        "a",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        "e",
        "f",
        " ",
        "shift",
        "r",
        "q",
        "c",
        "enter",
      ].includes(k)
    )
      return;
    e.preventDefault();
    sound.start();
    held.add(k);
    if (e.repeat) return;
    if (k === "c") g.recenter();
    if (g.j.mission) {
      if (["e", "f", "enter", " "].includes(k)) travel();
      return;
    }
    if (k === "e" || k === "f") use();
    if (k === " " && p.bench) c.act("crank");
    if (k === "r") p.use("return");
    if (k === "q") p.use("walk");
  });
  addEventListener("keyup", (e) => held.delete(mapKey(e.key.toLowerCase())));
  const key = (k: string) => +held.has(k);
  let stepCount = 0,
    inspect = 0;
  function simulate(dt: number) {
    if ((hold || held.has(" ")) && p.bench) c.act("crank");
    if (key("arrowleft") || key("arrowright") || key("arrowup") || key("arrowdown"))
      p.orbit((key("arrowright") - key("arrowleft")) * dt * 1.49, (key("arrowdown") - key("arrowup")) * dt);
    const answered = c.won;
    if (district()) {
      const a = p.path[0],
        dx = (a?.x ?? p.x) - p.x,
        dz = (a?.z ?? p.z) - p.z;
      const length = Math.hypot(dx, dz);
      const walk = key("w") - key("s"),
        side = key("d") - key("a");
      if (walk || side) {
        p.cancel();
        arriving = false;
      }
      if (arriving && length > 0.07) {
        p.x += (dx / length) * dt * 3;
        p.z += (dz / length) * dt * 3;
        p.yaw += (Math.atan2(p.x - shore.bench.position.x, p.z - shore.bench.position.z) - p.yaw) * dt * 5;
        p.pitch *= 0.96;
      } else if (arriving) {
        arriving = false;
        p.cancel();
        passage = 0;
        g.atBench();
        return;
      } else {
        p.x = clamp(p.x + dt * 3 * (side * Math.cos(p.yaw) - walk * Math.sin(p.yaw)), -4.5, 4.5);
        p.z = clamp(
          p.z + dt * 3 * (-walk * Math.cos(p.yaw) - side * Math.sin(p.yaw)),
          shore.bench.position.z + 1.7,
          5,
        );
        if (p.aiming > 0) {
          p.yaw += (p.targetYaw - p.yaw) * dt * 5;
          p.pitch += (p.targetPitch - p.pitch) * dt * 5;
          p.aiming -= dt;
        }
      }
      p.moving = walk || side || arriving ? 1 : 0;
      p.stride += dt * p.moving * 3;
      c.time += dt;
    } else {
      p.travel(dt, key("w") - key("s"), key("d") - key("a"), !!key("shift"));
      if (!answered && c.won) {
        centerView();
        g.discover(1);
        return;
      }
      if (g.j.mission) {
        c.charge = 36;
        if (arriving) {
          if (held.has("w") || held.has("a") || held.has("s") || held.has("d")) arriving = false;
          else {
            p.face(Math.atan2(p.x - 4, p.z + 3.71), -0.09);
            if (!p.path.length) {
              arriving = false;
              g.atBench();
              return;
            }
          }
        }
      } else {
        const gear = g.j.gear;
        if (
          c.shaft !== gear.shaft ||
          c.hand !== gear.hand ||
          c.open !== gear.open ||
          (p.bench && !gear.bench)
        ) {
          g.j.gear = {
            shaft: c.shaft,
            hand: c.hand,
            spare: c.spare,
            open: c.open,
            bench: gear.bench || p.bench,
          };
          g.save();
        }
      }
    }
    if (!district() && stepCount % 480 === 0) cue("bell");
    if (district() && stepCount % [400, 108, 300, 180, 540][shore.active] === 0)
      sound.play(["bell", "ratchet", "pass", "tick", "bar"][shore.active], 0.25, 0.28);
    if (!district() && stepCount % 1788 === 560) cue("thunder");
    if (stepCount % 1440 === 120 && !c.won) cue("bar");
    stepCount++;
  }
  function guidance() {
    if (g.page || atDesk()) {
      hint.textContent = "";
      return;
    }
    if (g.j.mission) {
      const j = g.j;
      const a = touch ? "Tap" : "E  ·";
      const str = j.done
        ? c.time - endTime < 4
          ? ""
          : a + "  Roll credits"
        : j.stage === "final"
          ? "Aim at the harbor lantern (drag or C), then " + (touch ? "tap" : "press E") + " to transmit"
          : arriving
            ? ""
            : j.stage === "reply"
              ? c.time < 2.6
                ? ""
                : a + "  Two signals overlap. Follow the glowing cable."
              : a + "  Follow the lamp  ·  " + g.location(j);
      if (hint.textContent !== str) hint.textContent = str;
      return;
    }
    const off = clean || c.won;
    const e = touch ? "Tap" : "E  ·";
    const s = off
      ? ""
      : c.time < until
        ? short
        : p.path.length || p.climbing
          ? ""
          : p.stairs
            ? touch
              ? "Tap the stairs to climb"
              : "W  ·  Climb toward the clack     /     H  ·  Journal"
            : p.outside
              ? (c.wrong
                  ? "The beam outruns the bell."
                  : !c.running
                    ? "The weight has run down."
                    : c.watch.ready
                      ? ""
                      : "Listen for the answering lantern.") +
                (touch ? "   Tap low to return." : "   R  ·  Return")
              : !p.bench
                ? c.running
                  ? "Follow the light through the arch"
                  : "Follow the sound back to the brasswork"
                : c.running && !c.wrong
                  ? touch
                    ? "Tap the open arch to step outside"
                    : "Q  ·  Step onto the balcony"
                  : c.wrong && c.shaft === 12 && !c.open
                    ? e + " open the brass case. The beam is too fast."
                    : {
                        case: e + " open the brass case",
                        shaft: c.shaft ? e + " pull the chipped wheel" : e + " seat the wheel on the shaft",
                        spare: touch ? "Tap the large wheel on the left" : "Click the large wheel on the left",
                        crank: touch ? "Tap or hold the red handle to wind" : "Space  ·  Wind the red handle",
                        walk: "",
                        return: "",
                        stairs: "",
                      }[expected()];
    if (hint.textContent !== s) hint.textContent = s;
  }
  function draw(dt: number) {
    const bob = p.still ? 0 : 0.024 * p.moving * Math.sin(p.stride * tau);
    const look =
      c.running &&
      p.bench &&
      !p.pending &&
      p.z > 2.77 &&
      Math.abs(p.x + 1) < 0.52 &&
      Math.abs(p.yaw) < 0.1 &&
      Math.abs(p.pitch) < 0.1 &&
      zoom === 0
        ? 1
        : 0;
    inspect += (look - inspect) * (p.still ? 1 : 1 - Math.exp(-dt * 2.25));
    camera.position.set(p.x, p.y + 1.61 + bob + inspect * 0.18, p.z + inspect * 0.35);
    camera.rotation.set(p.pitch + inspect * 0.18, p.yaw - inspect * 0.095, 0, "YXZ");
    const fov =
      clamp((2 * Math.atan((Math.tan((64 * Math.PI) / 360) * 1.27) / camera.aspect) * 180) / Math.PI, 64, 126) -
      zoom +
      inspect * 8;
    if (camera.fov !== fov) {
      camera.fov = fov;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (!g.started) {
      camera.position.set(-3.2, 1.64, -8.1);
      camera.rotation.set(-0.065, -0.34 + (pref.reduce ? 0 : Math.sin(lift * 0.069) * 0.045), 0, "YXZ");
      c.time = lift;
      c.charge = 35;
      c.lens = lift * 0.16;
      c.speed = 0.45;
    }
    if (district() && passage > 0) {
      passage = Math.max(0, passage - dt * 0.65);
      camera.position.y += passage * 3;
      camera.position.z += passage * 5;
    }
    shore.tick(pref.reduce ? 0 : c.time);
    sea.update(c, dt, p.still);
    if (district()) {
      sea.shaft.visible = false;
      sea.u.power.value = 0;
    }
    const progress = g.started ? g.j.mission : 0;
    sea.windows.forEach(
      (m: any, i: number) =>
        (m.visible = progress > 0 && (g.j.done || i < Math.ceil(progress * 0.44)) && c.time > 1 + i * 0.03),
    );
    sea.u.dawn.value = g.started ? (g.j.done ? 0.99 : chapter(progress) * 0.135) : 0.34;
    sea.rain.visible = !g.j.done && (!district() || chapter(progress) === 0);
    if (house.visible) machine.update(c, c.time, p.still);
    fire.intensity = 2.45 + 0.12 * Math.sin(c.time * 7.7);
    if (sound.bus) sound.bus.rain.gain.setTargetAtTime(p.outside ? 0.086 : 0.019, sound.ac!.currentTime, 0.34);
    if (renderer) renderer.render(scene, camera);
    else {
      camera.updateMatrixWorld();
      paint(ink!, camera, c, p, g.j, !g.started, shore.bench.position);
    }
    guidance();
    const state = {
      stage: g.j.stage,
      watch: g.j.mission,
      zone: p.stairs ? "spiral" : p.outside ? "balcony" : p.bench ? "bench" : "gallery",
      shaft: c.shaft,
      hand: c.hand,
      spare: c.spare,
      lid: c.open,
      lit: c.running,
      reply: c.won,
      gaps: c.watch.gaps.map((v) => v.toFixed(2)).join(","),
      walking: !!p.path.length || p.climbing,
    };
    for (const [k, v] of Object.entries(state))
      if (canvas.dataset[k] !== String(v)) canvas.dataset[k] = String(v);
  }
  function frame(ms: number) {
    requestAnimationFrame(frame);
    if (lost || (g.page && g.page !== "title")) return;
    const dt = last ? clamp((ms - last) / 1000, 0, 0.15) : 0;
    last = ms;
    if (!atDesk() || g.page === "title") adapt(dt);
    if (g.page === "title") {
      lift += dt;
      draw(dt);
      return;
    }
    if (atDesk()) {
      bench.draw(dt);
      return;
    }
    acc += dt;
    while (acc >= 1 / 120) {
      acc -= 1 / 120;
      simulate(1 / 120);
      if (atDesk()) break;
    }
    draw(dt);
    if (atDesk()) bench.draw(0);
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    g.menu("lost");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    resize();
    g.menu(g.started ? "pause" : "title");
  });
  g.apply();
  requestAnimationFrame(frame);
}
