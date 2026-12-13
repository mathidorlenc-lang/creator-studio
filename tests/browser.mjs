import { chromium, expect } from "@playwright/test";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const dir = "captures/phase8";
fs.mkdirSync(dir, { recursive: true });
const url = "http://127.0.0.1:4183/";
const context = await browser.newContext({
  locale: "fr-FR",
  viewport: { width: 1440, height: 940 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const p = await context.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(5500);
const click = (s, root = p) =>
  root.getByRole("button", { name: s, exact: true }).first().click();
const nav = (s) => click(s, p.locator("aside"));
const add = async (button, value) => {
  await click(button);
  await p.locator("dialog input").fill(value);
  await click("Créer");
};
const shot = async (name, page = p) => {
  await page.locator("[role=status]:not(:empty)").waitFor({ state: "hidden" });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  await page.screenshot({ path: dir + "/" + name + ".png" });
  const risky = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main,nav,.shell,.body,body"))
      .filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth)
      .map((e) => e.className),
  );
  if (risky.length) errors.push(name + " overflow " + risky);
};
async function audit(name) {
  const report = await p.evaluate(async () => {
    if (!window.axe) return ["axe missing"];
    return (
      await window.axe.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      })
    ).violations.map((v) => [v.id, v.nodes.slice(0, 2).map((n) => n.target)]);
  });
  console.log(name, JSON.stringify(report));
  if (report.length) errors.push(name + " axe");
}
try {
  await p.addInitScript({ path: "node_modules/axe-core/axe.min.js" });
  await p.goto(url);

  await p.locator(".landing").waitFor();
  await expect(p.locator(".welcome")).toBeHidden();
  await shot("accueil");
  await audit("home");
  await expect(p.locator("header")).toContainText("Enregistré localement");
  await p.reload();
  await p.locator(".landing").waitFor();
  await expect(p.locator(".welcome")).toBeHidden();
  await nav("Assistant IA");
  await expect(p.locator("main textarea")).toHaveCount(0);
  await shot("web-gate");
  await audit("gate");
  await click("Préparer une demande pour une IA externe");
  await p.getByLabel("Assistant de destination").selectOption("claude");
  await expect(p.getByLabel("Assistant de destination")).toHaveValue("claude");
  await shot("assistant");
  await audit("chat");
  const ask = async (q) => {
    await p.getByLabel("Votre demande").fill(q);
    await click("Copier la demande");
    return p.evaluate(() => navigator.clipboard.readText());
  };
  assert.ok(
    (await ask("Comment créer une vidéo ?")).includes(
      "Comment fonctionne cette méthode",
    ),
  );
  await expect(p.getByText("Ouvrir Claude")).toBeVisible();
  await shot("externe");
  await click("Modifier la demande");
  await nav("Mes projets");
  await shot("nouveau");
  await add("Créer un projet", "Le dernier train");
  await p
    .getByRole("textbox", { name: "Scénario", exact: true })
    .fill("Un train sans voyageurs s’arrête devant Lou.");
  await shot("scenario");
  await audit("projet");
  await click("Personnages");
  await add("Ajouter", "Lou");
  await p
    .getByLabel("Apparence")
    .fill("Cheveux courts, veste ocre et sac de voyage.");
  await shot("personnage");
  await p.locator(".optional summary").click();
  await p.getByLabel("Âge").fill("27");
  await click("Scènes");
  await add("Ajouter", "Sur le quai");
  await p
    .getByRole("textbox", { name: "Scénario", exact: true })
    .fill("Lou aperçoit un train à l’arrêt.");
  await p.locator(".connections summary").click();
  await click("Lou");
  await shot("scene");
  await click("Prompts d’images");
  await add("Ajouter", "La gare");
  await p
    .getByLabel("Prompt textuel")
    .fill("Gare déserte en fin de journée, éclairage naturel.");
  await click("Sauvegarder une version");
  await shot("image");
  await p.locator(".connections summary").click();
  await click("Sur le quai");
  await p.locator("input[type=file]").setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await p.locator(".thumb").first().waitFor();

  await click("Prompts d’animation");
  await add("Ajouter", "Arrivée du train");
  await shot("animation");
  await p.locator(".connections summary").click();
  await click("Sur le quai");
  await click("Utiliser dans l’assistant");
  const text = await ask("Comment animer cette scène ?");
  assert.ok(
    text.includes("Lou") &&
      text.includes("TikTok Animation Director") &&
      text.includes("Sur le quai"),
  );
  await p.locator(".optional summary").click();
  await p.locator(".writeBox textarea").fill("Texte de test importé.");
  await click("Enregistrer la réponse");
  await expect(p.getByText("Réponse importée")).toBeVisible();
  await click("Enregistrer comme · Prompts d’images");
  await expect(p.getByLabel("Prompt textuel")).toHaveValue(
    "Texte de test importé.",
  );
  await nav("Mes projets");
  await shot("06-projets");
  await p.getByText("Le dernier train", { exact: true }).first().click();
  await click("Gérer le projet");
  const download = p.waitForEvent("download");
  await click("Exporter");
  const file = "captures/transfer.json";
  await (await download).saveAs(file);
  assert.ok(
    JSON.parse(fs.readFileSync(file, "utf8")).project.items.some((i) => i.src),
  );
  await nav("Mes projets");
  const chooser = p.waitForEvent("filechooser");
  await click("Importer");
  await (await chooser).setFiles(file);
  await expect(p.locator("h1")).toHaveText("Le dernier train");
  await expect(p.locator("header")).toContainText("Enregistré localement");
  await p.reload();
  await nav("Mes projets");
  await expect(p.getByText("Le dernier train", { exact: true })).toHaveCount(2);

  for (const [name, file] of [
    ["Formation", "formation"],
    ["Styles et prompts", "style"],
    ["Skills", "skills"],
    ["Outils recommandés", "outils"],
    ["Bien débuter", "guide"],
    ["Paramètres", "parametres"],
  ]) {
    await nav(name);
    await shot(file);
    await audit(file);
    if (file === "formation") {
      await expect(p.locator(".steps button")).toHaveCount(6);
      await p.locator(".steps button").nth(2).click();
      await shot("chapitre");
      await expect(p.locator(".deeper .article")).toBeHidden();
      await click("Terminer ce chapitre");
      await p.locator(".deeper summary").click();
      await p.locator(".deeper summary").evaluate((e) => e.scrollIntoView());
      await shot("approfondir");
      await click("Question sur cette technique");
      await click("Préparer une demande pour une IA externe");
      assert.ok((await ask("Un exemple ?")).includes("Tenir l’axe des 180"));
    }
    if (file === "style") {
      await click("Copier le prompt");
      assert.match(
        await p.evaluate(() => navigator.clipboard.readText()),
        /^A full-body character sheet/,
      );
      await click("Créer un personnage avec l’IA");
      await expect(p.getByLabel("Votre demande")).toHaveValue(/Prism Glass/);
    }
    if (file === "skills") {
      for (const [i, x] of JSON.parse(
        fs.readFileSync("content/skills/index.json"),
      ).entries()) {
        const row = p.locator(".skillRows>section").nth(i);
        await row.locator("summary").first().click();
        await expect(row.locator(".article").first()).toContainText(x.id);
        await click("Copier le skill complet", row);
        const copied = await p.evaluate(() => navigator.clipboard.readText());
        const folder = "content/skills/" + x.id;
        for (const f of fs
          .readdirSync(folder, { recursive: true })
          .filter((f) => f.endsWith(".md")))
          assert.ok(
            copied
              .replaceAll("\r", "")
              .includes(
                fs.readFileSync(folder + "/" + f, "utf8").replaceAll("\r", ""),
              ),
          );
        if (i === 0) await shot("skill-complet");
        const dl = p.waitForEvent("download");
        await click("Télécharger", row);
        assert.ok(
          fs
            .readFileSync(await (await dl).path())
            .equals(fs.readFileSync(folder + ".zip")),
        );
        await row.locator("summary").first().click();
      }
    }
  }
  await click("Revoir la présentation");
  await p.keyboard.press("ArrowRight");
  await expect(p.locator("#welcomeTitle")).toContainText("Crée tes vidéos");
  await p.keyboard.press("Escape");
  await p.locator("main select").first().selectOption("en");
  await nav("Home");
  await shot("english");
  await nav("Course");
  await expect(p.locator(".steps button")).toHaveCount(6);
  const phone = await browser.newPage({
    locale: "fr-FR",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  phone.setDefaultTimeout(5000);
  await phone.goto(url);
  await phone.locator(".landing").waitFor();
  for (const w of [320, 390, 768, 960, 1024, 1280]) {
    await phone.setViewportSize({ width: w, height: 844 });
    await shot("home-" + w, phone);
  }
  await phone.setViewportSize({ width: 390, height: 844 });
  const tap = (s) => click(s, phone),
    mobileNav = async (s) => {
      await phone.locator(".dock button").last().tap();
      await click(s, phone.locator("dialog[open]"));
    };
  await mobileNav("Assistant IA");
  await shot("gate-mobile", phone);
  await tap("Préparer une demande pour une IA externe");
  await phone
    .getByLabel("Votre demande")
    .fill("Aide-moi à créer une histoire.");
  await shot("assistant-mobile", phone);
  await tap("Copier la demande");
  await shot("externe-mobile", phone);
  await mobileNav("Mes projets");
  await tap("Créer un projet");
  await phone.locator("dialog input").fill("Sur la voie");
  await tap("Créer");
  await phone
    .getByRole("textbox", { name: "Scénario", exact: true })
    .fill("Le train n’a pas de conducteur.");
  await shot("projet-mobile", phone);
  await phone.locator(".pickSection select").selectOption("people");
  await tap("Ajouter");
  await phone.locator("dialog input").fill("Lou");
  await tap("Créer");
  await shot("personnage-mobile", phone);
  for (const [kind, name, link] of [
    ["scenes", "Quai", "Lou"],
    ["pictures", "Ouverture", "Quai"],
    ["motion", "Travelling", "Ouverture"],
  ]) {
    await phone.locator(".pickSection select").selectOption(kind);
    await tap("Ajouter");
    await phone.locator("dialog input").fill(name);
    await tap("Créer");
    await phone.locator(".connections summary").tap();
    await tap(link);
    await expect(
      phone.getByRole("button", { name: link, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  }
  await mobileNav("Formation");
  await shot("formation-mobile", phone);
  await phone.locator(".steps button").nth(3).tap();
  await shot("chapitre-mobile", phone);
  await phone.locator(".deeper summary").tap();
  await phone.locator(".deeper summary").evaluate((e) => e.scrollIntoView());
  await shot("avance-mobile", phone);
  await tap("Une question ? Demander à l’IA");
  await phone.getByLabel("Votre demande").fill("Un exemple ?");
  await tap("Copier la demande");
  assert.match(
    await phone.evaluate(() => navigator.clipboard.readText()),
    /TikTok Animation Director/,
  );
  await mobileNav("Styles et prompts");
  await shot("style-mobile", phone);
  await tap("Copier le prompt");
  await mobileNav("Skills");
  await shot("skills-mobile", phone);
  const zip = phone.waitForEvent("download");
  await tap("Télécharger");
  assert.ok((await zip).suggestedFilename().endsWith(".zip"));
  console.log("Errors", errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
