import type { Gear } from "./tide-clock.ts";
export const districts = [
  "Signal Quay",
  "The Hillside Works",
  "Cliff Observatory",
  "Radio Islands",
  "The Dawn Crossing",
];
export const starts = [1, 11, 20, 24, 30];
export const chapter = (i: number) =>
  Math.max(
    0,
    starts.findLastIndex((n) => i >= n),
  );
export interface Rig {
  shaft: Gear;
  hand: Gear;
  spare: Gear;
  open: boolean;
  bench: boolean;
}
export interface Journal {
  v: 2;
  mission: number;
  round: number;
  parts: number[];
  pins: number[];
  gear: Rig;
  stage: "repair" | "reply" | "travel" | "craft" | "final" | "restored";
  unlocked: number;
  solo: number[];
  help: number[];
  seen: number[];
  seed: number;
  stamp: number;
  done: boolean;
}
export const fresh = (): Journal => ({
  v: 2,
  mission: 0,
  round: 0,
  parts: [],
  pins: [],
  gear: { shaft: 12, hand: 0, spare: 24, open: false, bench: false },
  stage: "repair",
  unlocked: 0,
  solo: [],
  help: [],
  seen: [],
  seed: Math.floor(Math.random() * 65535),
  stamp: Date.now(),
  done: false,
});
const key = "tw.coast.2",
  old = "neural-foundry-1",
  options = "tw.options.2";
export const preferences = () => ({
  music: true,
  effects: true,
  voice: true,
  captions: true,
  reduce: typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  low: false,
  big: false,
  speed: 1,
  sensitivity: 1,
  keys: ["w", "a", "s", "d", "e", "c", "h"],
});
const list = (v: unknown, max: number) =>
  Array.isArray(v) && v.length < 100 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= max);
export function parse(s: string | null): Journal | null {
  try {
    const j = JSON.parse(s || "null") as Journal;
    if (
      !j ||
      j.v !== 2 ||
      !list([j.mission, j.unlocked], 33) ||
      j.mission > j.unlocked ||
      !list([j.seed], 65535) ||
      !list([j.round], 1) ||
      !list(j.parts, 512) ||
      !list(j.pins, 512) ||
      ![j.help, j.seen, j.solo].every((a) => list(a, 33)) ||
      !Number.isSafeInteger(j.stamp) ||
      j.stamp < 1 ||
      typeof j.done !== "boolean" ||
      !["repair", "reply", "travel", "craft", "final", "restored"].includes(j.stage)
    )
      return null;
    const g = j.gear;
    if (
      !list([g.shaft, g.hand, g.spare], 24) ||
      [g.shaft, g.hand, g.spare].sort().join() !== "0,12,24" ||
      typeof g.open !== "boolean" ||
      typeof g.bench !== "boolean"
    )
      return null;
    if (
      (j.stage === "repair") !== (j.mission === 0) ||
      (["restored", "final"].includes(j.stage) && j.mission !== 33) ||
      j.done !== (j.stage === "restored")
    )
      return null;
    return j;
  } catch {
    return null;
  }
}
export class Logbook {
  store?: Storage;
  saved: Journal | null = null;
  prefs = preferences();
  status = "No checkpoint yet";
  legacy = "";
  constructor(storage?: Storage) {
    try {
      const s = (this.store = storage ?? localStorage);
      const raw = s.getItem(key);
      this.saved = parse(raw);
      if (this.saved) this.status = "Checkpoint verified";
      else if (raw || s.getItem(key + ".last")) {
        this.saved = parse(s.getItem(key + ".last"));
        this.status = this.saved
          ? "Recovered the previous checkpoint"
          : "Unreadable checkpoint. Start a new watch.";
      }
      const prior = s.getItem(old);
      if (prior) {
        if (!s.getItem(old + ".archive")) s.setItem(old + ".archive", prior);
        if (s.getItem(old + ".archive") === prior) {
          try {
            const p = JSON.parse(prior);
            if (list(p.clears, 32)) {
              this.legacy =
                "Earlier voyage archived · " +
                new Set(p.clears).size +
                " old repairs. New instruments need a fresh run.";
              for (const [a, b] of [
                ["music", "music"],
                ["fx", "effects"],
                ["reduce", "reduce"],
                ["low", "low"],
                ["big", "big"],
              ] as const)
                if (typeof p[a] === "boolean") this.prefs[b] = p[a];
            }
          } catch {
            this.legacy = "An unreadable legacy profile was left intact.";
          }
        }
      }
      const v = JSON.parse(s.getItem(options) || "{}");
      for (const k of ["music", "effects", "voice", "reduce", "captions", "big", "low"] as const)
        if (typeof v?.[k] === "boolean") this.prefs[k] = v[k];
      for (const k of ["speed", "sensitivity"] as const)
        if ([0.5, 1, 1.5, 2].includes(v?.[k])) this.prefs[k] = v[k];
      if (
        Array.isArray(v?.keys) &&
        v.keys.length === 7 &&
        new Set(v.keys).size === 7 &&
        v.keys.every((x: string) => /^[a-z]$/.test(x))
      )
        this.prefs.keys = v.keys;
    } catch {
      this.status = "Storage unavailable or damaged. Keep this tab open.";
    }
  }
  write(j?: Journal) {
    const s = this.store;
    try {
      if (!s) throw Error();
      const dest = j ? key : options;
      const data = JSON.stringify(j ? { ...j, stamp: Date.now() } : this.prefs);
      if (j) {
        if (!parse(data)) throw Error();
        const last = s.getItem(key);
        if (last && parse(last)) {
          s.setItem(key + ".last", last);
          if (s.getItem(key + ".last") !== last) throw Error();
        }
      }
      s.setItem(dest, data);
      if (s.getItem(dest) !== data) throw Error();
      if (j) {
        this.saved = parse(data);
        this.status = "Checkpoint verified";
      }
      return true;
    } catch {
      this.status = "Could not save. Keep this tab open.";
      return false;
    }
  }
}
export function once(a: number[], i: number) {
  if (!a.includes(i)) a.push(i);
}
