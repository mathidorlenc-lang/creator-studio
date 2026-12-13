import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const lang of ["en", "fr"]) {
    const p = await browser.newPage({
      locale: lang,
      viewport: { width: 320, height: 780 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4500);
    await p.goto("http://127.0.0.1:4183/");
    const t = (a, b) => (lang === "fr" ? a : b);
    const button = (name, root = p) =>
      root.getByRole("button", { name, exact: true }).first();
    await p.locator(".landing").waitFor();
    const check = async () =>
      assert.ok(
        await p
          .locator("main")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
    await p.locator(".dock button").last().click();
    await button(
      t("Assistant IA", "AI assistant"),
      p.locator("dialog[open]"),
    ).click();
    await check();
    await expect(p.locator("main textarea")).toHaveCount(0);
    const nav = async (name) => {
      await p.locator(".dock button").last().click();
      await button(name, p.locator("dialog[open]")).click();
    };
    const chapters = JSON.parse(
      fs.readFileSync("content/knowledge/" + lang + "/chapters.json"),
    );
    for (const [i, x] of chapters.entries()) {
      await nav(t("Formation", "Course"));
      await p.locator(".steps button").nth(i).click();
      await expect(p.locator("main h1")).toHaveText(x.name);
      const detail = p.locator(".deeper");
      await expect(detail.locator(".article")).toBeHidden();
      await detail.locator("summary").click();
      await expect(detail.locator(".article")).toBeVisible();
      await check();
      if (i === 0)
        await expect(p.locator(".reading>.article h2")).toHaveCount(11);
      if (i === 3) await expect(detail).toContainText("Veo 3.1 Lite");
    }
    await nav(t("Outils recommandés", "Recommended tools"));
    await expect(p.locator(".steps button")).toHaveCount(8);
    await p.locator("main details summary").last().click();
    await check();
    await expect(p.locator("main details button").first()).not.toContainText(
      /Code source|Source code/,
    );
    await expect(p.locator("main details").last()).toContainText("Jimeng AI");
    await p
      .locator("main details summary")
      .last()
      .evaluate((e) => e.scrollIntoView());
    await p.screenshot({
      path: "captures/phase8/comparaison-" + lang + ".png",
    });
    console.log(
      lang,
      "320px, access, six chapters, advanced views and comparison OK",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
