import { _electron as electron, expect } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
fs.mkdirSync("test-results", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test-results", "packaged-"));
const app = await electron.launch({
  executablePath: path.resolve(
    process.argv[2] || "release/portable/electron.exe",
  ),
  args: ["--user-data-dir=" + dir],
  timeout: 18000,
});
try {
  const page = await app.firstWindow();
  await page.locator(".landing").waitFor({ timeout: 8000 });
  assert.equal(
    await page.locator("aside .brand").innerText(),
    "Creator Studio",
  );
  assert.equal(await page.evaluate(() => typeof window.require), "undefined");
  await page.getByRole("button", { name: /^(Skip|Passer)$/ }).click();
  await page
    .locator("aside nav button")
    .filter({ hasText: /^Skills$/ })
    .click();

  const zip = path.join(dir, "animation.zip");
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, zip);
  await page
    .getByRole("button", { name: /^(Download|Télécharger)$/ })
    .nth(2)
    .click();
  await page.waitForFunction(
    () => document.querySelector("[role=status]")?.textContent,
  );
  assert.deepEqual(
    fs.readFileSync(zip),
    fs.readFileSync("content/skills/tiktok-animation-director.zip"),
  );
  const group = path.join(dir, "three.zip");
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, group);
  await page
    .getByRole("button", {
      name: /Download all three skills|Télécharger les trois skills/,
    })
    .click();
  await expect.poll(() => fs.existsSync(group)).toBe(true);
  assert.deepEqual(
    fs.readFileSync(group),
    fs.readFileSync("dist/Creator-Studio-Skills.zip"),
  );
  console.log("Group ZIP OK");
  console.log("Packaged home, renderer isolation and original ZIP OK");
} finally {
  await app.close();
}
