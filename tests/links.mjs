import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    locale: "fr-FR",
    reducedMotion: "reduce",
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const calls = [];
  await context.route("https://**/*", (route) => {
    calls.push(route.request().url());
    return route.fulfill({ status: 200, body: "" });
  });
  const p = await context.newPage();
  p.setDefaultTimeout(4000);
  await p.goto("http://127.0.0.1:4183/");
  await p.locator(".landing").waitFor();
  await p
    .locator("aside")
    .getByRole("button", { name: "Assistant IA" })
    .click();
  await p
    .getByRole("button", { name: "Préparer une demande pour une IA externe" })
    .click();
  await p.getByLabel("Votre demande").fill("Aide-moi à créer une histoire.");
  await p.getByRole("button", { name: "Copier la demande" }).click();
  for (const [id, url] of Object.entries({
    chatgpt: "https://chatgpt.com/",
    claude: "https://claude.ai/",
    gemini: "https://gemini.google.com/",
  })) {
    await p.getByLabel("Assistant de destination").selectOption(id);
    const popup = p.waitForEvent("popup");
    await p
      .locator(".transfer")
      .getByRole("button", { name: /^Ouvrir / })
      .click();
    const tab = await popup;
    await tab.waitForLoadState();
    assert.equal(tab.url(), url);
    await tab.close();
  }
  await p.getByLabel("Assistant de destination").selectOption("other");
  await expect(
    p.locator(".transfer").getByRole("button", { name: /^Ouvrir / }),
  ).toHaveCount(0);
  assert.equal(calls.length, 3);
  console.log("Destination checks (navigation intercepted)", calls);
} finally {
  await browser.close();
}
