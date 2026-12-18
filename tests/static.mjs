import http from "node:http";
import fs from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = "http://127.0.0.1:4183/";
const failed = [];
const server = http.createServer(async (req, res) => {
  if (!req.url.startsWith("/creator-studio/")) {
    failed.push("outside prefix");
    res.writeHead(404).end();
    return;
  }
  const source = await fetch(base + req.url.slice("/creator-studio/".length));
  if (!source.ok) failed.push(source.status);
  res.writeHead(source.status, {
    "Content-Type": source.headers.get("content-type"),
  });
  res.end(Buffer.from(await source.arrayBuffer()));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const prefix = "http://127.0.0.1:" + server.address().port + "/creator-studio/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ locale: "fr-FR" });

  page.on("pageerror", () => failed.push("page error"));
  await page.goto(prefix);
  await page.locator(".trio button").first().waitFor({ timeout: 8000 });
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    (await page.locator("link[rel=icon]").getAttribute("href")).startsWith(
      "./assets/",
    ),
  );
  const loaded = await page.evaluate(async () => {
    const payload = await (await fetch("./catalog.json")).json();
    const urls = [
      ...Object.values(payload.cat.media),
      document.querySelector("link[rel=icon]").href,
      "./Creator-Studio-Skills.zip",
      "./RIGHTS.txt",
      "./LICENSE.txt",
      "./THIRD_PARTY_NOTICES.txt",
    ];
    return Promise.all(urls.map(async (url) => (await fetch(url)).ok));
  });
  assert.ok(loaded.every(Boolean));
  const next = page.waitForEvent("download");
  await page.getByRole("button", { name: "Découvrir les skills" }).click();
  await page
    .getByRole("button", { name: "Télécharger les trois skills" })
    .click();
  const file = await next;
  assert.deepEqual(
    fs.readFileSync(await file.path()),
    fs.readFileSync("web-dist/Creator-Studio-Skills.zip"),
  );
  assert.deepEqual(failed, []);
  console.log("Subdirectory OK", loaded.length, "resources");
} finally {
  server.close();
  await browser.close();
}
