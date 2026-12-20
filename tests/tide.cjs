const { chromium } = require("playwright");
const { buildLesson } = require("../foundry/tide-lessons.ts");
const assert = require("node:assert/strict");
const { CAPTURE, CHROME_PATH, TIDE_URL, LAST, VIDEO } = process.env;
(async () => {
  const b = await chromium.launch({
    executablePath: CHROME_PATH,
    args: process.env.PAINTED ? ["--disable-webgl"] : ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({
    viewport: { width: 1100, height: 700 },
    deviceScaleFactor: Number(process.env.SCALE || 0.65),
    ...(VIDEO ? { recordVideo: { dir: VIDEO, size: { width: 1100, height: 700 } } } : {}),
  });
  const errors = [];
  p.setDefaultTimeout(90000);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const shot = async (n) => {
    if (CAPTURE) await p.screenshot({ path: CAPTURE + "/" + n + ".png" });
  };
  const press = (k) => p.keyboard.press(k),
    tap = (x, y) => p.mouse.click(x, y),
    wait = (ms) => p.waitForTimeout(ms);
  const until = (s) => p.waitForSelector(s, { timeout: 105000 });
  const act = (text) => p.getByText(text, { exact: true }).click();
  const load = () => p.evaluate(() => JSON.parse(localStorage.getItem("tw.coast.2")));
  const phase = (s) => until('#bench[data-phase="' + s + '"]');
  const work = (i, r) => until('#bench[data-phase="work"][data-mission="' + i + '"][data-round="' + r + '"]');
  const resume = async () => {
    await p.reload();
    await until("h1");
    await act("Continue");
  };
  try {
    await p.goto(TIDE_URL || "http://127.0.0.1:4173");
    await until("h1");
    if (process.env.PAINTED) assert.equal(await p.getAttribute("#world", "data-graphics"), "painted");
    await wait(500);
    await shot("Title");
    console.log("Title visible by sample (ms)", await p.evaluate(() => Math.round(performance.now())));
    console.log(
      "Title timing",
      await p.evaluate(async () => {
        const t = [performance.now()];
        for (let i = 0; i < 16; i++)
          t.push(await new Promise((resolve) => requestAnimationFrame(() => resolve(performance.now()))));
        const gaps = t
          .slice(1)
          .map((x, i) => x - t[i])
          .sort((a, b) => a - b);
        return {
          fps: 16000 / (t[16] - t[0]),
          medianMs: gaps[7],
          maxMs: gaps[15],
          heap: performance.memory?.usedJSHeapSize,
        };
      }),
    );
    await act("New Game");
    await act("Take the watch");
    await wait(400);
    await shot("Stair");
    await tap(540, 475);
    await until("[data-zone=bench][data-walking=false]");
    await wait(600);
    await shot("Gear");
    const start = Date.now();
    await press("e");
    await until("[data-lid=true]");
    console.log("Key to lid state ms", Date.now() - start);
    await wait(1400);
    await press("e");
    await until('[data-hand="12"]');
    await wait(850);
    await tap(206, 409);
    await until('[data-hand="24"]');
    await wait(900);
    await press("e");
    await until('[data-shaft="24"]');
    await wait(800);
    if (!VIDEO) {
      await resume();
      await until('[data-shaft="24"]');
    }
    await press("Space");
    await until("[data-lit=true]");
    await wait(1400);
    await press("q");
    await until("[data-reply=true]");
    await wait(3800);
    await shot("Reply");
    await press("e");
    await work(1, 0);
    await shot("Neuron");
    const seed = (await load()).seed;
    const last = +(LAST || 33);
    for (let i = 1; i <= last; i++) {
      if (i > 1) {
        await until('#world[data-watch="' + i + '"]');
        await wait(CAPTURE ? 1250 : 60);
        await shot("Port" + i);
        await press("e");
        await work(i, 0);
      }
      for (let r = 0; r < 2; r++) {
        await work(i, r);
        const m = buildLesson(i, r, seed);
        if (!r) await shot("Bench" + i);
        let state = (await load()).parts;
        assert.ok(!m.test(state).pass, "initial fault " + i + " " + r);
        await press("p");
        await press("Space");
        await phase("trace");
        if (i === 1 && !r) {
          await press("Space");
          await press(".");
          await shot("Step");
          await press("Space");
          if (!VIDEO) {
            await resume();
            await work(1, 0);
            await press("p");
            await press("Space");
          }
        }
        await press("End");
        await phase("retry");
        if (i === 1) await shot("Fault" + r);
        for (const [j, target] of m.solution.entries()) {
          if (j) await press("ArrowRight");
          const n = m.tools[j].labels.length;
          for (let move = (target + n - state[j]) % n; move; move--) await press("ArrowUp");
        }
        await press("p");
        if (i === 1) {
          await press("p");
          await press("p");
        }
        await press("Space");
        await phase("trace");
        if (i !== 1 || r) await press("End");
        await phase("clear");
        const reading = Number(await p.locator("#bench").getAttribute("data-reading"));
        assert.equal(reading, m.test(m.solution).value);
        if (r) await shot("Solved" + i);
        await press("Space");
      }
      const saved = await load();
      assert.ok(saved.solo.includes(i));
      console.log(i, mName(i), saved.stage, saved.mission);
      function mName(i) {
        return buildLesson(i, 0, seed).title;
      }
      if ([10, 19, 23, 29].includes(i)) await resume();
    }
    if (last === 33) {
      await until('[data-stage="final"]');
      await press("c");
      await wait(2400);
      await press("e");
      await until('[data-stage="restored"]');
      await wait(6000);
      await shot("Dawn");
      await press("e");
      await until(".credits");
      await shot("End");
      await resume();
      await until('[data-stage="restored"]');
      assert.ok((await load()).done);
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(
      e.message.slice(0, 420),
      await p.evaluate(() => [
        document.body.innerText.slice(0, 160),
        { ...document.querySelector("#world")?.dataset },
        { ...document.querySelector("#bench")?.dataset },
      ]),
    );
    await shot("Fail");
    process.exitCode = 1;
  } finally {
    await p.context().close();
    await b.close();
  }
})();
