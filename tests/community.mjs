import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { publicLinks } from "../src/public.ts";
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const config = read("content/brand.json");
const site = "https://studio.invalid/";
const links = publicLinks(
  { ...config, site, repository: "https://github.com/test/fixture" },
  "1",
);
const dir = "captures/phase8";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390, 320, 1280]) {
    const en = width === 1280;
    const p = await browser.newPage({
      locale: en ? "en-US" : "fr-FR",
      viewport: { width, height: width < 600 ? 844 : 940 },
      permissions: ["clipboard-read", "clipboard-write"],
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(5000);
    const t = read("content/translations/" + (en ? "en" : "fr") + ".json");
    const base = "http://127.0.0.1:4183/";
    const go = async () => {
      await p.goto(base);
      await p.locator(".community").waitFor();
    };
    await go();
    if (!config.site && !config.repository && !process.env.GITHUB_REPOSITORY)
      await expect(p.locator(".community :is(a,button)")).toHaveCount(0);
    await p.route("**/catalog.json", async (r) => {
      const res = await r.fetch();
      const json = await res.json();
      json.links = {
        ...json.links,
        ...links,
        windows: json.links.windows,
        portable: json.links.portable,
        checksums: json.links.checksums,
      };
      await r.fulfill({ response: res, json });
    });
    await go();
    const footer = p.locator(".community");
    const shot = async (n) => {
      await p.evaluate(() => document.fonts.ready);
      await p.mouse.move(0, 0);
      await p.waitForTimeout(450);
      assert.ok(
        await p
          .locator("main")
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      );
      await p.screenshot({ path: dir + "/" + n + "-" + width + ".png" });
    };
    await footer.evaluate((e) => e.scrollIntoView({ block: "end" }));
    await shot("communaute-demo");
    assert.deepEqual(
      await footer.locator("a").evaluateAll((els) => els.map((e) => e.href)),
      [links.repository, links.feature, links.bug, links.contribute],
    );
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.evaluate(() =>
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (d) => (window.shared = d),
      }),
    );
    await click(t.shareSite);
    assert.deepEqual(await p.evaluate(() => window.shared), {
      title: config.name,
      url: site,
    });
    await p.evaluate(() => navigator.clipboard.writeText("cancel"));
    await p.evaluate(() =>
      Object.defineProperty(navigator, "share", {
        value: async () => {
          throw new DOMException("cancel", "AbortError");
        },
      }),
    );
    await click(t.shareSite);
    const clipboard = async () =>
      (await p.evaluate(() => navigator.clipboard.readText())).replaceAll(
        "\r",
        "",
      );
    assert.equal(await clipboard(), "cancel");
    await p.evaluate(() =>
      Object.defineProperty(navigator, "share", { value: undefined }),
    );
    await click(t.shareSite);
    await expect(p.getByRole("status")).toHaveText(t.linkCopied);
    assert.equal(await clipboard(), site);
    await click(t.explore);
    await expect(p.locator('[role=status]')).toBeEmpty();
    await shot("pack");
    const dl = p.waitForEvent("download");
    await click(t.downloadThree);
    const file = await dl;
    assert.equal(file.suggestedFilename(), "Creator-Studio-Skills.zip");
    assert.deepEqual(
      fs.readFileSync(await file.path()),
      fs.readFileSync("web-dist/Creator-Studio-Skills.zip"),
    );
    await click(t.copyThree);
    const all = await clipboard();
    const skills = read("content/skills/index.json");
    for (const [i, x] of skills.entries()) {
      await p
        .locator(".skillRows>section")
        .nth(i)
        .getByRole("button", { name: t.copyAll, exact: true })
        .click();
      const one = await clipboard();
      assert.ok(all.includes("# " + (i + 1) + ". " + x.name + "\n\n" + one));
      const folder = "content/skills/" + x.id;
      for (const f of fs
        .readdirSync(folder, { recursive: true })
        .filter((f) => f.endsWith(".md")))
        assert.ok(
          one.includes(
            fs.readFileSync(folder + "/" + f, "utf8").replaceAll("\r", ""),
          ),
          f,
        );
    }
    console.log(
      width,
      "links, simulated share, cancel, clipboard, archive, instructions",
      all.length,
    );
    await p.close();
  }
} finally {
  await browser.close();
}
