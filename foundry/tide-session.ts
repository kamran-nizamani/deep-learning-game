import { Logbook, chapter, districts, fresh, once, starts, type Journal } from "./tide-watch.ts";
import { Bench } from "./tide-bench.ts";
import { Sound } from "./tide-audio.ts";
import { buildLesson } from "./tide-lessons.ts";
export const el = (id: string) => document.getElementById(id)!;
export const bench = new Bench(el("bench") as HTMLCanvasElement);
export const audio = new Sound();
export const book = new Logbook();
export const pref = book.prefs;
export type Page =
  | "title"
  | "pause"
  | "settings"
  | "credits"
  | "chart"
  | "help"
  | "replace"
  | "restart"
  | "note"
  | "story"
  | "remap"
  | "worked"
  | "lost";
export function objective(j: Journal) {
  if (j.stage === "repair") return "Repair the chipped wheel and match the four-second bell.";
  if (j.stage === "reply") return "Follow the pulsing wire to the window receiver.";
  if (j.stage === "final") return "Aim the beacon at the recovered call sign.";
  if (j.done) return "Watch the harbor wake.";
  return buildLesson(j.mission, j.round, j.seed).job;
}
let speaking = "";
export function voice(line = "") {
  if ("speechSynthesis" in window && speaking) speechSynthesis.cancel();
  speaking = line;
  if (!line) {
    el("speech").textContent = "";
    return;
  }
  el("speech").textContent = pref.captions || !pref.voice || !("speechSynthesis" in window) ? line : "";
  if (pref.voice && "speechSynthesis" in window) {
    const u = new SpeechSynthesisUtterance(line);
    u.lang = "en-GB";
    u.rate = 0.94;
    u.onerror = () => {
      if (speaking === line) el("speech").textContent = line;
    };
    speechSynthesis.speak(u);
  }
}
export const opening = "We see the light. We can’t read the signal.";
export const closing = "We can read you now, Keeper. Every boat is home.";
export const game = {
  j: fresh(),
  page: "title" as Page | "",
  origin: "title" as "title" | "pause",
  replay: false,
  started: false,
  onMenu: () => {},
  sync: () => {},
  stop: () => {},
  focus: () => {},
  recenter: () => {},
  load: () => {},
  menu(p: Page | "") {
    this.stop();
    voice();
    this.page = p;
    if (p === "pause" || p === "title") this.origin = p;
    if (p) {
      audio.ac?.suspend().catch(() => {});
      el("hint").textContent = "";
    } else {
      audio.start();
      this.focus();
    }
    el("pause").hidden = !!p;
    el("book").hidden = !!p;
    this.onMenu();
  },
  save() {
    if (!this.replay && this.started && !book.write(this.j)) el("warning").textContent = book.status;
  },
  enter(j: Journal, replay = false) {
    this.j = structuredClone(j);
    this.replay = replay;
    this.started = true;
    this.load();
    if (!j.mission && !j.seen.includes(0)) {
      this.menu("story");
      audio.start();
      voice(opening);
    } else this.menu("");
    this.save();
  },
  skip() {
    once(this.j.seen, 0);
    this.menu("");
    this.save();
  },
  discover(i: number) {
    const j = this.j;
    j.mission = i;
    j.round = 0;
    j.parts = [];
    j.pins = [];
    j.unlocked = Math.max(i, j.unlocked);
    j.stage = i === 1 ? "reply" : "travel";
    this.load();
    this.focus();
    this.save();
  },
  atBench() {
    this.j.stage = "craft";
    once(this.j.seen, this.j.mission);
    bench.open(this.j);
    this.focus();
    this.save();
  },
  progress() {
    const j = this.j;
    if (!j.round) {
      j.round = 1;
      j.pins = [];
      bench.open(j);
      this.save();
      return;
    }
    const i = j.mission;
    if (!j.help.includes(i)) once(j.solo, i);
    if (this.replay) {
      this.menu("chart");
      return;
    }
    if (i === 33) {
      j.stage = "final";
      this.load();
      this.focus();
      this.save();
    } else this.discover(i + 1);
  },
  replayFrom(i: number) {
    const j = fresh();
    j.seed = ((book.saved?.seed || 0) + 1) % 65536;
    j.mission = j.unlocked = i;
    j.stage = i ? "travel" : "repair";
    this.enter(j, true);
  },
  restart() {
    const j = this.j;
    if (!j.mission) {
      j.gear = fresh().gear;
    } else if (j.stage !== "final" && !j.done) {
      j.stage = "travel";
      j.parts = [];
      j.pins = [];
    }
    this.enter(j, this.replay);
  },
  finish() {
    this.j.done = true;
    this.j.stage = "restored";
    this.save();
    voice(closing);
  },
  apply() {
    document.body.style.fontSize = pref.big ? "20px" : "17px";
    audio.levels = [pref.effects, pref.effects, pref.music];
    audio.sync();
    bench.big = pref.big;
    bench.pace = pref.speed;
    bench.motion = !pref.reduce;
    this.sync();
  },
  title() {
    this.started = false;
    this.replay = false;
    this.menu("title");
    this.load();
  },
  location(j: Journal) {
    return !j.mission
      ? "The lighthouse"
      : j.done
        ? "Restored harbor"
        : districts[chapter(j.mission)] + "  ·  " + j.mission + " / 33";
  },
};
bench.next = () => game.progress();
bench.save = () => game.save();
bench.cue = (s) => audio.play(s, 0, 0.75);
export { starts, districts, fresh, once };
