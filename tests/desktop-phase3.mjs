import { _electron, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const dir = fs.mkdtempSync(path.resolve("test-results", "migration-"));
const legacy = JSON.parse(fs.readFileSync("captures/transfer.json", "utf8"));
const original = legacy.project.items.find((x) => x.src).src;
const db = path.join(dir, "studio.json");
const data = {
  version: 1,
  lang: "fr",
  model: "",
  favorites: [],
  active: legacy.project.id,
  chats: legacy.chats,
  projects: [legacy.project],
};
fs.writeFileSync(db, JSON.stringify(data));
const launch = () =>
  _electron.launch({
    executablePath: process.env.STUDIO_PACKAGE,
    args: process.env.STUDIO_PACKAGE ? ["--user-data-dir=" + dir] : ["."],
    env: { ...process.env, STUDIO_TEST_DIR: dir },
    timeout: 15000,
  });
fs.mkdirSync("captures/phase8", { recursive: true });
let app = await launch();
try {
  let p = await app.firstWindow();
  p.setDefaultTimeout(4500);
  const click = (s) =>
    p.getByRole("button", { name: s, exact: true }).first().click();
  const snap = async (name) => {
    await p.mouse.move(0, 0);
    await p.waitForTimeout(210);
    await p.screenshot({ path: "captures/phase8/" + name + ".png" });
  };
  await p.locator(".landing").waitFor();
  await expect(
    p.getByText("Se connecter avec ChatGPT", { exact: true }).first(),
  ).toBeVisible();
  await snap("connexion");
  await click("Continuer sans connexion");
  await click("Passer");
  await snap("03-desktop");
  assert.equal(fs.readFileSync(db + ".v1.bak", "utf8"), JSON.stringify(data));
  const migrated = JSON.parse(fs.readFileSync(db, "utf8"));
  const ref = migrated.projects[0].items.find((i) => i.kind === "refs");
  assert.ok(ref.asset && !ref.src);
  await click("Assistant IA");
  await expect(p.locator("main textarea")).toHaveCount(0);
  await snap("04-integre");
  await click("Préparer une demande pour une IA externe");
  await click("Mes projets");
  await p.getByText("Le dernier train", { exact: true }).first().click();
  await click("Gérer le projet");
  const output = path.join(dir, "export.json");
  await app.evaluate(({ dialog }, f) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: f });
  }, output);
  await click("Exporter");
  await expect.poll(() => fs.existsSync(output)).toBe(true);
  const exported = JSON.parse(fs.readFileSync(output, "utf8"));
  assert.equal(
    exported.project.items.find((i) => i.kind === "refs").src,
    original,
  );
  assert.ok(!JSON.stringify(exported).includes('"asset":'));
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setSize(910, 670),
  );
  await click("Accueil");
  await p.locator("[role=status]:not(:empty)").waitFor({ state: "hidden" });
  await snap("03-reduit");
  if(await p.locator(".dock").isVisible())await p.locator(".dock button").nth(3).click();else await click("Styles et prompts");
  await snap("styles-windows");
  for (const img of await p.locator(".sample img").all()) {
    assert.ok(
      await img.evaluate(async (e) => {
        await e.decode();
        return (
          Math.abs(e.width / e.height - e.naturalWidth / e.naturalHeight) < 0.01
        );
      }),
    );
  }
  await app.close();
  fs.renameSync(
    path.join(dir, "media-v2", ref.asset),
    path.join(dir, "missing.png"),
  );
  app = await launch();
  p = await app.firstWindow();
  p.setDefaultTimeout(4000);
  await p.locator(".landing").waitFor();
  await click("Mes projets");
  await p.getByText("Le dernier train", { exact: true }).first().click();
  await click("Images de référence");
  await p.getByText(/1. test.png/).click();
  await expect(p.getByText(/Fichier manquant/)).toBeVisible();
  console.log(
    "Migration, original media, cross-platform transfer, missing file and reduced size OK",
  );
} finally {
  await app.close();
}
