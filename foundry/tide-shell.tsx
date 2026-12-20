import { createRoot } from "react-dom/client";
import { useLayoutEffect, useState } from "react";
import {
  game as g,
  pref,
  el,
  book,
  audio,
  bench,
  objective,
  starts,
  districts,
  fresh,
  once,
  voice,
  opening,
  closing,
} from "./tide-session.ts";
import { buildLesson } from "./tide-lessons.ts";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
const root = createRoot(el("shell"));
const pause = () => {
  if (!g.page) g.menu("pause");
};
function shell() {
  root.render(<Menu key={g.page} />);
}
function Menu() {
  const j = g.j,
    p = g.page,
    save = book.saved;
  const [remap, key] = useState(-1);
  const [, redraw] = useState(0);
  const back = () => g.menu(g.origin);
  const resume = () => g.menu("");
  const commit = () => {
    book.write();
    g.apply();
    redraw((v) => v + 1);
  };
  useLayoutEffect(() => {
    if (!p) return;
    document.querySelector<HTMLElement>("#shell button:not(:disabled)")?.focus({ preventScroll: true });
    el("shell").querySelector("section")?.scrollTo(0, 0);
    const listen = (e: KeyboardEvent) => {
      if (remap !== -1) {
        e.preventDefault();
        const k = e.key.toLowerCase();
        if (/^[a-z]$/.test(k) && !pref.keys.includes(k) && !"qrfp".includes(k)) {
          pref.keys[remap] = k;
          commit();
          key(-1);
        }
        if (k === "escape") key(-1);
      } else if (e.key === "Escape" && p !== "title" && p !== "lost") {
        e.preventDefault();
        if (p === "pause" || p === "note") resume();
        else if (p === "story") g.skip();
        else back();
      }
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [p, remap]);
  if (!p) return null;
  const btn = (label: string, fn: () => void, disabled = false) => (
    <button key={label} disabled={disabled} onClick={fn}>
      {label}
    </button>
  );
  const change = (k: "big" | "reduce" | "captions" | "music" | "effects" | "voice" | "low", label: string) =>
    btn(label + "   ·   " + (pref[k] ? "On" : "Off"), () => {
      pref[k] = !pref[k];
      commit();
    });
  const notes = p === "note" && j.stage === "craft";
  return (
    <section className={p} aria-label={p}>
      <small>
        TIDEWRIGHT　 /　{" "}
        {p === "title" ? "THE LAST WATCH" : g.replay ? "PRACTICE VOYAGE" : g.location(j).toUpperCase()}
      </small>
      {p === "title" ? (
        <>
          <h1>Tidewright</h1>
          <p>
            {save
              ? g.location(save) + " · " + new Date(save.stamp).toLocaleString() + " — " + objective(save)
              : "Five shores. One broken signal. Bring the fleet home."}
          </p>
          {btn("Continue", () => save && g.enter(save), !save)}
          {!save && <p>{book.status}</p>}
          {btn("New Game", () => (save ? g.menu("replace") : g.enter(fresh())))}
          {btn("Chapter Select", () => g.menu("chart"))}
          {btn("Settings", () => g.menu("settings"))}
          {btn("How to Play", () => g.menu("help"))}
          {btn("Credits", () => g.menu("credits"))}
          {book.legacy && <p>{book.legacy}</p>}
        </>
      ) : p === "story" ? (
        <>
          <h2>Two beats. A slip.</h2>
          <p>
            The fog hides the returning fleet. The regulator bell marks four seconds, but the light races past
            it.
          </p>
          <p>“{opening}”</p>
          {btn("Take the watch", () => g.skip())}
          {btn("Replay radio", () => voice(opening))}
          {btn("Skip", () => g.skip())}
        </>
      ) : p === "replace" || p === "restart" ? (
        <>
          <h2>{p === "replace" ? "Begin a new watch?" : "Restart this repair?"}</h2>
          <p>
            {p === "replace"
              ? "This replaces your current voyage. Sound and controls stay as they are."
              : "Reset the current apparatus. Previous repairs stay lit."}
          </p>
          {btn("Cancel", back)}
          {btn("Confirm", () => (p === "replace" ? g.enter(fresh()) : g.restart()))}
        </>
      ) : p === "pause" ? (
        <>
          <h2>Watch paused</h2>
          <p>{objective(j)}</p>
          <p>
            {g.replay ? "Practice only · main checkpoint protected" : book.status} · {j.solo.length} independent
            repairs
          </p>
          {btn("Resume", resume)}
          {j.stage !== "craft" &&
            btn("Center view", () => {
              g.recenter();
              resume();
            })}
          {btn("Journal and hints", () => g.menu("note"))}
          {btn("Controls", () => g.menu("help"))}
          {btn("Settings", () => g.menu("settings"))}
          {btn("Restart mission", () => g.menu("restart"))}
          {btn("Replay radio", () => {
            resume();
            voice(j.done ? closing : opening);
          })}
          {btn("Return to title", () => g.title())}
        </>
      ) : p === "settings" ? (
        <>
          <h2>Settings</h2>
          {btn("Back", back)}
          {change("music", "Music")}
          {change("effects", "Sea and machinery")}
          {change("voice", "Radio voice")}
          {change("captions", "Captions")}
          {change("low", "Lower resolution")}
          {change("reduce", "Reduced motion")}
          {change("big", "Larger type")}
          {(["speed", "sensitivity"] as const).map((k) =>
            btn((k === "speed" ? "Teaching speed" : "Look sensitivity") + "   ×" + pref[k], () => {
              pref[k] = pref[k] === 2 ? 0.5 : pref[k] + 0.5;
              commit();
            }),
          )}
          {remap !== -1 && <p>Press an unused letter. Escape cancels.</p>}
          {["Forward", "Left", "Back", "Right", "Use", "Center", "Journal"].map((s, i) =>
            btn(s + "  ·  " + pref.keys[i].toUpperCase(), () => key(i)),
          )}
          {btn("Default keys", () => {
            pref.keys = ["w", "a", "s", "d", "e", "c", "h"];
            commit();
          })}
        </>
      ) : p === "help" ? (
        <>
          <h2>Keeper’s manual</h2>
          <p>
            Walk with {pref.keys.slice(0, 4).join("").toUpperCase()}. Drag the view or use arrows. Tap the
            stairs, parts and doorway to approach. Use {pref.keys[4].toUpperCase()} to handle, Space to wind, Q
            for the balcony and R to return. Wheel or pinch to zoom.
          </p>
          <p>
            Follow the light to the active tool. Tap a part to change it. Mark your forecast on the scale, then
            pull the red handle. The needle records your guess. Only the instrument decides whether the repair
            works.
          </p>
          <p>
            At the bench, left and right select a part. Up and down turn it. P marks the scale. Space pulls or
            holds. Comma and period step. R replays. End shows the final reading. The star opens your journal.
            Escape pauses.
          </p>
          {btn("Back", back)}
        </>
      ) : p === "chart" ? (
        <>
          <h2>Chapter Select</h2>
          <p>
            Revisit discovered instruments. This leaves the main checkpoint untouched. A second tide changes the
            example.
          </p>
          {btn("Back to title", () => g.title())}
          {btn("The lantern room", () => g.replayFrom(0))}
          {starts.map((start, i) => (
            <div key={start}>
              <p>{districts[i]}</p>
              {(save?.unlocked || 0) < start ? (
                <p>
                  {i
                    ? "Finish mission " + (start - 1) + " to open this shore."
                    : "Repair the lighthouse to reach this shore."}
                </p>
              ) : (
                Array.from(
                  { length: Math.min((starts[i + 1] || 34) - 1, save!.unlocked) - start + 1 },
                  (_, k) =>
                    btn(
                      start +
                        k +
                        " · " +
                        buildLesson(start + k, 0, 0).title +
                        (save!.solo.includes(start + k) ? " ✧" : ""),
                      () => g.replayFrom(start + k),
                    ),
                )
              )}
            </div>
          ))}
        </>
      ) : p === "note" ? (
        <>
          <h2>{notes ? bench.recipe.title : "Keeper’s journal"}</h2>
          <p>{objective(j)}</p>
          {notes ? (
            <>
              <p>{bench.recipe.term}</p>
              {bench.trace?.trace.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
              {bench.hintLevel > 0 && (
                <p>
                  {bench.hintLevel === 1 ? "Watch what moves as you adjust a single part." : bench.recipe.hint}
                </p>
              )}
              {bench.hintLevel >= 3 && (
                <p>
                  First move to try · {bench.recipe.tools[0].name} →{" "}
                  {bench.recipe.tools[0].labels[bench.recipe.solution[0]]}
                </p>
              )}
              {btn("Another hint", () => {
                once(j.help, j.mission);
                bench.hintLevel++;
                g.save();
                redraw((v) => v + 1);
              })}
              {btn("Show a worked example", () => g.menu("worked"))}
            </>
          ) : (
            <p>
              {!j.mission
                ? "The brass lid swings down. Take out the small wheel, exchange it on the left and seat the wider one. Wind the red handle."
                : j.stage === "final"
                  ? "Recover the last radio call with the edge and memory recorded at sea."
                  : "Touch the pulsing cable or press your use key to approach the workbench."}
            </p>
          )}
          {btn("Return to work", resume)}
        </>
      ) : p === "worked" ? (
        <>
          <h2>Watch a demonstration?</h2>
          <p>
            This repair will be marked assisted. Try the changed signal yourself or revisit the instrument to
            practise.
          </p>
          {btn("Cancel", () => g.menu("note"))}
          {btn("Run example", () => {
            bench.demonstrate();
            resume();
          })}
        </>
      ) : p === "lost" ? (
        <>
          <h2>Restoring graphics…</h2>
          <p>{book.status}</p>
          <a href="/">Reload Tidewright</a>
        </>
      ) : (
        <>
          <h2>{j.done ? "The fleet is home" : "Credits"}</h2>
          {j.done && (
            <p>
              “{closing}” · {j.solo.length} independent repairs
            </p>
          )}
          <p>Kamran Khan · Amar Jaleel</p>
          <p>
            Original coastal world, mechanical instruments and synthesized score. Built with Three.js and React.
            Radio narration uses the available device voice.
          </p>
          {btn("Return to title", () => g.title())}
          {save?.done && btn("Visit restored harbor", () => g.enter(save))}
        </>
      )}
    </section>
  );
}
el("pause").onclick = pause;
el("book").onclick = () => g.menu("note");
g.onMenu = shell;
g.apply();
el("loading").textContent = "Assembling the lantern room…";
import("./tide-main.ts")
  .then(({ launch }) => {
    launch();
    el("start").remove();
    g.title();
  })
  .catch((e) => {
    console.error(e);
    el("loading").textContent =
      "The lantern could not start. Check your connection and browser graphics support, then reload.";
  });
addEventListener("blur", () => {
  if (g.started) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && g.started) pause();
});
addEventListener("pagehide", () => {
  g.save();
  audio.ac?.suspend();
  voice();
});
