const pw = require("playwright");
const assert = require("node:assert/strict");
const { ENGINE = "chromium", CHROME_PATH, TIDE_URL = "http://127.0.0.1:4173/" } = process.env;
(async () => {
  const b = await pw[ENGINE].launch(
    ENGINE === "chromium" ? { executablePath: CHROME_PATH, args: ["--enable-unsafe-swiftshader"] } : {},
  );
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 0.5 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const path of [
      "",
      "index.html",
      "tidewright.html",
      "practice.html#practice/19",
      "reef.html",
      "relay.html",
      "forge.html",
    ]) {
      await p.goto(TIDE_URL + path);
      await p.waitForSelector('h1,#loading:text("could not start")', { timeout: 60000 });
      console.log(ENGINE, path, p.url(), await p.title());
      assert.equal(p.url(), TIDE_URL);
      assert.match(await p.title(), /^Tidewright/);
      assert.ok(await p.locator("link[rel=canonical]").count());
      if (await p.locator("#loading").count()) {
        if (ENGINE === "chromium") throw Error("WebGL missing");
        console.log("No WebGL in this browser. Fallback only.");
        continue;
      }
      assert.ok(await p.getByText("Continue", { exact: true }).isDisabled());
    }
    if (await p.locator("h1").count()) {
      await p.reload();
      await p.waitForSelector("h1");
      await p.goto(TIDE_URL + "coast.svg");
      await p.goBack();
      await p.waitForSelector("h1");
      await p.getByText("New Game", { exact: true }).click();
      await p.getByText("Skip", { exact: true }).click();
      await p.keyboard.press("Escape");
      await p.getByText("Return to title").click();
      await p.getByText("New Game", { exact: true }).click();
      await p.getByText("Cancel").click();
      assert.ok(await p.getByText("Continue", { exact: true }).isEnabled());
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
