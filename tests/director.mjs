import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
fs.mkdirSync("captures/phase8", { recursive: true });
try {
  for (const width of [1440, 390, 320]) {
    const phone = width < 600;
    const p = await browser.newPage({
      locale: "fr-FR",
      viewport: { width, height: phone ? 844 : 940 },
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: "reduce",
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.goto("http://127.0.0.1:4183/");
    const nav = async (i) =>
      p
        .locator(phone ? ".dock button" : "aside nav button")
        .nth(i)
        .click();
    const click = (name, root = p) =>
      root.getByRole("button", { name, exact: true }).first().click();
    const shot = async (n) => {
      await p.locator("[role=status]:not(:empty)").waitFor({ state: "hidden" });
      await p.evaluate(() => document.fonts.ready);
      await p.mouse.move(0, 0);
      assert.ok(
        await p
          .locator("main")
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
        n + " overflow " + width,
      );
      await p.screenshot({
        path: "captures/phase8/" + n + "-" + width + ".png",
      });
    };
    const raw = (f) => fs.readFileSync("content/director/" + f, "utf8");
    const copied = async (f) =>
      assert.equal(
        (await p.evaluate(() => navigator.clipboard.readText())).replaceAll(
          "\r",
          "",
        ),
        raw(f).replaceAll("\r", ""),
      );
    await expect(p.locator(".trio button")).toHaveCount(3);
    await click("Copier le Master Prompt");
    await copied("master-fr.md");
    await nav(2);
    await shot("master");
    for (const lang of ["fr", "en"]) {
      const f = "master-" + lang + ".md";
      await p.locator(".masterReader select").selectOption(lang);
      await click("Copier le prompt complet");
      await copied(f);
      const dl = p.waitForEvent("download");
      await click("Télécharger le prompt");
      assert.equal(fs.readFileSync(await (await dl).path(), "utf8"), raw(f));
      await p.locator(".masterReader summary").click();
      await expect(p.locator(".masterReader .article h2")).toHaveCount(13);
      if (width !== 320) {
        await p
          .locator(".masterReader summary")
          .evaluate((e) => e.scrollIntoView());
        await shot("lecture-" + lang);
      }
      await p.locator(".masterReader summary").click();
    }
    await nav(0);
    await click("Copier le Master Prompt · EN");
    await copied("master-en.md");
    for (let i = 0; i < 3; i++) {
      await nav(0);
      const home = p.locator(".trio button").nth(i);
      const title = await home.locator("strong").innerText();
      await home.click();
      await expect(p.locator(".skillRows h2").first()).toHaveText(title);
      await expect(p.locator(".skillRows .article").first()).toBeVisible();
    }
    await nav(3);
    for (const [i, id] of ["jack", "family"].entries()) {
      const card = p.locator(".sample").nth(i);
      const geometry = await card.locator("img").evaluate(async (e) => {
        await e.decode();
        const r = e.getBoundingClientRect();
        return [e.naturalWidth, e.naturalHeight, r.width / r.height, e.src];
      });
      assert.equal(geometry[0], 941);
      assert.equal(geometry[1], 1672);
      assert.ok(Math.abs(geometry[2] - 941 / 1672) < 0.001);
      assert.ok(geometry[3].endsWith(id + ".png"));
      await card.evaluate((e) => e.scrollIntoView());
      await shot(id);
      await card.locator("summary").click();
      assert.equal(await card.locator("pre").textContent(), raw(id + ".txt"));
      await click("Copier le prompt", card);
      await copied(id + ".txt");
      await card.locator("summary").evaluate((e) => e.scrollIntoView());
      await shot(id + "-prompt");
      await card.locator("summary").click();
    }
    assert.deepEqual(errors, []);
    console.log(
      width,
      "full clipboard, downloads, skill routes, Markdown and both aspect ratios OK",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
