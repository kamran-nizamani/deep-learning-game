const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { TIDE_URL, CHROME_PATH, CAPTURE } = process.env;
(async () => {
  const b = await chromium.launch({
    executablePath: CHROME_PATH,
    args: process.env.PAINTED ? ["--disable-webgl"] : ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 0.6 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const shot = async (n) => {
    if (CAPTURE) await p.screenshot({ path: CAPTURE + "/Touch" + n + ".png" });
  };
  const tap = (x, y) => p.touchscreen.tap(x, y),
    wait = (ms) => p.waitForTimeout(ms);
  const until = (s) => p.waitForSelector(s, { timeout: 95000 });
  const button = (s) => p.getByText(s, { exact: true }).tap();
  try {
    await p.goto(TIDE_URL || "http://127.0.0.1:4173");
    await until("h1");
    await shot("Title");
    await button("New Game");
    await button("Skip");
    await wait(600);
    await tap(225, 476);
    await until("[data-zone=bench][data-walking=false]");
    await wait(950);
    await shot("Drive");
    await tap(346, 461);
    await until("[data-lit=true]");
    await wait(1800);
    await tap(309, 231);
    await until("[data-zone=balcony][data-walking=false]");
    await until('[data-gaps^="2."]');
    assert.equal(await p.getAttribute("#world", "data-reply"), "false");
    await shot("Fast");
    await tap(183, 742);
    await until("[data-zone=bench][data-walking=false]");
    await wait(1600);
    await tap(185, 446);
    await until("[data-lid=true]");
    await wait(2000);
    await tap(185, 446);
    await until('[data-hand="12"]');
    await wait(1300);
    await tap(40, 444);
    await until('[data-hand="24"]');
    await wait(1300);
    await tap(193, 438);
    await until('[data-shaft="24"]');
    await wait(1300);
    await tap(346, 461);
    await until("[data-lit=true]");
    await wait(1600);
    await tap(309, 231);
    await until("[data-stage=reply]");
    await wait(1000);
    await shot("Reply");
    await tap(195, 440);
    await until("#bench[data-phase=work]");
    await shot("Receiver");
    await p.setViewportSize({ width: 844, height: 390 });
    await wait(500);
    await shot("Landscape");
    await p.setViewportSize({ width: 390, height: 844 });
    await wait(500);
    for (const x of [80, 195, 310, 310]) await tap(x, 431);
    await tap(195, 525);
    await tap(128, 712);
    await tap(324, 712);
    await until("[data-phase=clear]");
    await shot("Match");
    await tap(324, 712);
    await until('[data-round="1"]');
    await tap(195, 525);
    await tap(128, 712);
    await tap(324, 712);
    await until("[data-phase=clear]");
    await tap(324, 712);
    await until('[data-watch="2"]');
    await shot("Quay");
    assert.deepEqual(errors, []);
    console.log("Touch · wrong wheel, return, swap, reply, both receiver signals and quay");
  } catch (e) {
    console.error(
      e.message.slice(0, 320),
      await p.evaluate(() => [
        document.body.innerText.slice(0, 180),
        ...Array.from(document.querySelectorAll("canvas"), (c) => ({ ...c.dataset })),
      ]),
    );
    await shot("Fail");
    process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
