import { test, expect, _electron as electron } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
test("offline workspace and restart", async ({}, info) => {
  test.setTimeout(80000);
  const dir = info.outputPath("profile");
  fs.mkdirSync(dir, { recursive: true });
  const launch = () =>
    electron.launch({
      executablePath: process.env.STUDIO_PACKAGE,
      args: process.env.STUDIO_PACKAGE
        ? ["--user-data-dir=" + dir, "--lang=fr"]
        : [".", "--lang=fr"],
      env: { ...process.env, STUDIO_TEST_DIR: dir },
      timeout: 15000,
    });
  let app = await launch();
  try {
    let page = await app.firstWindow();
    page.on("pageerror", (e) => console.log(e.message));
    page.setDefaultTimeout(4500);
    const click = (s: string) =>
      page.getByRole("button", { name: s, exact: true }).first().click();
    const add = async (s: string, n: string) => {
      await click(s);
      await page.locator("dialog input").fill(n);
      await click("Créer");
    };
    await page.locator("main").waitFor();
    await page.getByRole("button", { name: /^(Passer|Skip)$/ }).click();
    if (await page.getByText("Home", { exact: true }).count()) {
      await click("Settings");
      await page.locator("select").first().selectOption("fr");
      await click("Accueil");
    }
    await page.screenshot({ path: info.outputPath("home.png") });
    await click("Master Prompt");
    const masterFile = info.outputPath("master.md");
    await app.evaluate(({ dialog }, f) => {
      dialog.showSaveDialog = async () => ({ canceled: false, filePath: f });
    }, masterFile);
    await click("Télécharger le prompt");
    await expect.poll(() => fs.existsSync(masterFile)).toBe(true);
    expect(fs.readFileSync(masterFile)).toEqual(
      fs.readFileSync("content/director/master-fr.md"),
    );
    await click("Copier le prompt complet");
    await expect
      .poll(() =>
        app.evaluate(async ({ clipboard }) =>
          (await clipboard.readText()).replaceAll("\r", ""),
        ),
      )
      .toBe(
        fs
          .readFileSync("content/director/master-fr.md", "utf8")
          .replaceAll("\r", ""),
      );
    await click("Mes projets");
    await add("Créer un projet", "Orbite");
    await click("Gérer le projet");
    await page.getByLabel("Concept", { exact: true }).fill("Voyage");
    await click("Personnages");
    await add("Ajouter", "Mira");
    await page.locator(".optional summary").click();
    await page.getByLabel("Voix", { exact: true }).fill("Grave");
    await click("Scènes");
    await add("Ajouter", "Départ");
    await page.locator(".connections summary").click();
    await click("Mira");
    await click("Prompts d’images");
    await add("Ajouter", "Aube");
    await page.getByLabel("Prompt textuel").fill("Lumière");
    await click("Sauvegarder une version");
    await click("Copier");

    await expect
      .poll(() =>
        app.evaluate(
          async ({ clipboard }) => (await clipboard.readText()) === "Lumière",
        ),
      )
      .toBe(true);
    await page.locator(".connections summary").click();
    await page.locator("input[type=file]").setInputFiles({
      name: "test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      ),
    });
    await page.locator(".thumb").first().waitFor();
    await click("Utiliser dans l’assistant");
    await click("Préparer une demande pour une IA externe");
    await click("Copier la demande");
    await expect
      .poll(() =>
        app.evaluate(async ({ clipboard }) =>
          (await clipboard.readText()).includes("Lumière"),
        ),
      )
      .toBe(true);
    await click("Skills");
    await page.locator(".skillRows summary").first().click();
    await expect(page.locator(".skillRows .article").first()).toContainText(
      "tiktok-story-director",
    );
    await click("Styles et prompts");
    await click("Copier le prompt");
    await click("Formation");
    await page.locator(".steps button").nth(3).click();
    await expect(page.locator(".article").first()).toContainText(
      "Animation Director",
    );
    await click("Outils recommandés");
    await expect(page.getByText("CapCut", { exact: true })).toBeVisible();
    await click("Mes projets");
    await page.getByText("Orbite", { exact: true }).first().click();
    await click("Gérer le projet");
    const file = info.outputPath("export.json");
    await app.evaluate(({ dialog }, f) => {
      dialog.showSaveDialog = async () => ({ canceled: false, filePath: f });
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] });
    }, file);
    await click("Exporter");
    await expect.poll(() => fs.existsSync(file)).toBe(true);
    expect(
      JSON.parse(fs.readFileSync(file, "utf8")).project.items,
    ).toHaveLength(4);
    await click("Mes projets");
    await click("Importer");
    await expect(page.locator("h1")).toHaveText("Orbite");
    await click("Paramètres");
    await page.locator("select").first().selectOption("en");
    await expect(page.locator("header")).toContainText("Saved locally");
    await app.close();
    app = await launch();
    page = await app.firstWindow();
    await expect(page.locator("header")).toContainText("Home");
    await click("My projects");
    await page.getByText("Orbite", { exact: true }).first().click();
    await click("Characters");
    await page.getByText(/1. Mira/).click();
    await page.locator(".optional summary").click();
    await expect(page.getByLabel("Voice", { exact: true })).toHaveValue(
      "Grave",
    );
  } finally {
    await app.close();
  }
});
test("eligible onboarding and integrated text (isolated IPC fixtures, no provider calls)", async ({}, info) => {
  const dir = info.outputPath("eligible-profile");
  fs.mkdirSync(dir, { recursive: true });
  const app = await electron.launch({
    executablePath: process.env.STUDIO_PACKAGE,
    args: process.env.STUDIO_PACKAGE
      ? ["--user-data-dir=" + dir, "--lang=fr"]
      : [".", "--lang=fr"],
    env: { ...process.env, STUDIO_TEST_DIR: dir },
  });
  try {
    const p = await app.firstWindow();
    await p.locator(".welcome[open]").waitFor();
    await app.evaluate(({ ipcMain }) => {
      let authorized = false;
      ipcMain.removeHandler("account");
      ipcMain.handle("account", (_, action) => {
        if (action === "login") authorized = true;
        return authorized
          ? {
              status: "online",
              models: [
                {
                  name: "Local fixture",
                  slug: "test-only",
                  vision: false,
                  efforts: ["low"],
                },
              ],
            }
          : { status: "offline", models: [] };
      });
      ipcMain.removeHandler("generate");
      ipcMain.handle("generate", async (event, r) => {
        if (
          !authorized ||
          r.model !== "test-only" ||
          r.images.length ||
          !r.instructions.includes("TikTok Story Director")
        )
          throw Error("unexpected context");
        if (r.text.includes("quota")) return { status: "quota", text: "" };
        event.sender.send("delta", "Réponse de test");
        return { status: "", text: "Réponse de test locale" };
      });
    });
    const click = (s: string) =>
      p.getByRole("button", { name: s, exact: true }).first().click();
    if (await p.locator(".welcome").getByText("EN", { exact: true }).count())
      await click("EN");
    await click("Se connecter avec ChatGPT");
    await expect(p.locator(".welcome")).toContainText("Forfait autorisé");
    await click("Passer");
    await click("Assistant IA");
    await expect(p.locator(".chatbar select").first()).toHaveValue("inside");
    await p.getByLabel("Votre demande").fill("Aide-moi à créer une histoire.");
    await click("Envoyer");
    await expect(p.locator(".stream")).toContainText("Réponse de test locale");
    await p.getByLabel("Votre demande").fill("histoire quota");
    await click("Envoyer");
    await expect(p.getByRole("alert")).toContainText("Quota");
    await expect(p.getByLabel("Votre demande")).toHaveValue("histoire quota");
    await click("Paramètres");
    await click("Revoir la présentation");
    await expect(p.locator(".welcome")).toContainText("Forfait autorisé");
    await expect(
      p.locator(".welcome").getByText("Se connecter avec ChatGPT"),
    ).toHaveCount(0);
  } finally {
    await app.close();
  }
});
