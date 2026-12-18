import { checkImage, importProject, maxProjectBytes } from "./imports.ts";
import fr from "../content/translations/fr.json";
import en from "../content/translations/en.json";
import { mediaStore } from "./media.ts";
import {
  app,
  clipboard,
  BrowserWindow,
  dialog,
  ipcMain,
  nativeImage,
  session,
  shell,
} from "electron";
import fs from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { account, generate, stop } from "./auth.ts";
import { bundle, state, image } from "./schema.ts";
import { atomic, migrate } from "./storage.ts";
import { catalog } from "./content.ts";
const packaged = app.isPackaged || app.getAppPath().endsWith("app.asar");
if (!packaged && process.env.STUDIO_TEST_DIR)
  app.setPath("userData", process.env.STUDIO_TEST_DIR);
if (!app.requestSingleInstanceLock()) app.quit();
else
  app
    .whenReady()
    .then(() => {
      const root = packaged ? process.resourcesPath : app.getAppPath();
      const cat = catalog(join(root, "content"));
      const db = join(app.getPath("userData"), "studio.json");
      const media = mediaStore(app.getPath("userData"), db);
      const win = new BrowserWindow({
        width: 1320,
        height: 875,
        minWidth: 900,
        minHeight: 660,
        backgroundColor: "#080f1c",
        autoHideMenuBar: true,
        webPreferences: {
          preload: join(__dirname, "preload.cjs"),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: true,
          webviewTag: false,
          navigateOnDragDrop: false,
          devTools: !packaged,
        },
      });
      const page = pathToFileURL(join(__dirname, "index.html")).href;
      win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
      win.webContents.on("will-attach-webview", (e) => e.preventDefault());
      win.webContents.on("will-frame-navigate", (e) => e.preventDefault());
      win.webContents.on("will-navigate", (e) => e.preventDefault());
      session.defaultSession.setPermissionRequestHandler((_, __, cb) =>
        cb(false),
      );
      session.defaultSession.setPermissionCheckHandler(() => false);
      function handle(name: string, fn: (v: unknown) => unknown) {
        ipcMain.handle(name, async (e, v) => {
          if (
            e.senderFrame !== win.webContents.mainFrame ||
            e.senderFrame.url !== page
          )
            throw Error("invalid");
          try {
            return await fn(v);
          } catch {
            throw Error("operation failed");
          }
        });
      }
      handle("load", () => ({
        cat,
        brand: app.getName(),
        version: app.getVersion(),
        data: fs.existsSync(db)
          ? media.load()
          : state.parse({
              version: 1,
              lang: app.getLocale().startsWith("fr") ? "fr" : "en",
              projects: [],
              chats: [],
              favorites: [],
              active: "",
              model: "",
            }),
      }));
      handle("copy", (s) =>
        clipboard.writeText(z.string().max(2000000).parse(s)),
      );
      handle("save", (v) => {
        const parsed = state.parse(v);
        for (const p of parsed.projects)
          for (const item of p.items)
            if (item.src && !item.asset) checkImage(item.src);
        media.save(parsed);
      });
      handle("storeImage", (v) => media.put(checkImage(v)));
      handle("original", (v) => media.original(z.string().parse(v)));
      handle("space", () => {
        const info = fs.statfsSync(app.getPath("userData"));
        return info.bavail * info.bsize;
      });
      handle("erase", async () => {
        const status = (await account("erase")).status;
        if (status === "revocationUnknown")
          await dialog.showMessageBox(win, {
            type: "warning",
            message: (app.getLocale().startsWith("fr") ? fr : en)
              .revocationUnknown,
          });
        else if (status !== "offline") throw Error();
        fs.rmSync(db, { force: true });
        media.erase();
        win.reload();
      });
      handle("account", (a) =>
        account(z.enum(["login", "logout", "status", "erase"]).parse(a)),
      );
      handle("generate", async (q) => {
        // IPC events and invoke replies can arrive in either order. Include the
        // bounded final text in the reply and keep streaming for live feedback.
        let text = "";
        const status = await generate(q, (s) => {
          text += s;
          if (!win.isDestroyed()) win.webContents.send("delta", s);
        });
        return { status, text };
      });
      handle("stop", stop);
      handle("open", (v) => {
        const url = new URL(z.string().max(2048).parse(v));
        if (
          url.protocol === "https:" &&
          !url.username &&
          !url.password &&
          !url.port &&
          [
            ...cat.sources.map((t) => new URL(t.url).hostname),
            ...cat.tools.map((t) => new URL(t.url).hostname),
            "openai.com",
            "help.openai.com",
            "github.com",
          ].includes(url.hostname)
        )
          return shell.openExternal(url.href);
        throw Error();
      });
      handle("restore", async () => {
        const f = await dialog.showOpenDialog(win, {
          properties: ["openFile"],
          filters: [{ name: "JSON", extensions: ["json"] }],
        });
        if (f.canceled) return;
        const path = f.filePaths[0];
        const stat = fs.lstatSync(path);
        if (
          !/\.json$/i.test(path) ||
          !stat.isFile() ||
          stat.size > maxProjectBytes
        )
          throw Error();
        const imported = importProject(fs.readFileSync(path, "utf8"));
        for (const i of imported.project.items) {
          if (
            i.src &&
            !i.src.startsWith("data:image/webp;") &&
            nativeImage.createFromDataURL(i.src).isEmpty()
          )
            throw Error("decode");
        }
        for (const i of imported.project.items) {
          if (i.src) Object.assign(i, media.put(i.src));
        }
        return imported;
      });
      handle("download", async (raw) => {
        const v = z
          .discriminatedUnion("type", [
            z.object({ type: z.literal("skills"), data: z.null() }),
            z.object({ type: z.literal("master"), data: z.enum(["fr", "en"]) }),
            z.object({ type: z.literal("project"), data: bundle }),
            z.object({
              type: z.literal("skill"),
              data: z.number().int().min(0).max(2),
            }),
            z.object({ type: z.literal("image"), data: image }),
          ])
          .parse(raw);
        if (v.type === "project")
          for (const i of v.data.project.items)
            if (i.asset) {
              i.src = media.original(i.asset);
              delete i.asset;
            }
        const ext =
          v.type === "master"
            ? "md"
            : v.type === "project"
              ? "json"
              : v.type === "skill" || v.type === "skills"
                ? "zip"
                : v.data.slice(11, v.data.indexOf(";"));
        const f = await dialog.showSaveDialog(win, {
          defaultPath:
            (v.type === "master"
              ? "Master-Prompt-" + v.data
              : v.type === "skill"
                ? cat.skills[v.data].id
                : v.type === "skills"
                  ? "Creator-Studio-Skills"
                  : v.type) +
            "." +
            ext,
          filters: [{ name: ext, extensions: [ext] }],
        });
        if (f.canceled) return false;
        if (fs.existsSync(f.filePath) && !fs.lstatSync(f.filePath).isFile())
          throw Error();
        if (!f.filePath.toLowerCase().endsWith("." + ext)) throw Error();
        atomic(
          f.filePath,
          v.type === "master"
            ? cat.director[v.data]
            : v.type === "project"
              ? JSON.stringify(v.data)
              : v.type === "skill"
                ? Buffer.from(cat.skills[v.data].archive, "base64")
                : v.type === "skills"
                  ? fs.readFileSync(
                      join(__dirname, "Creator-Studio-Skills.zip"),
                    )
                  : Buffer.from(v.data.split(",")[1], "base64"),
        );
        return true;
      });
      win.loadURL(page);
      app.on("second-instance", () => {
        win.restore();
        win.focus();
      });
    })
    .catch(() => {
      dialog.showErrorBox(
        "Creator Studio",
        "Contenu invalide / Invalid content",
      );
      app.quit();
    });
app.on("window-all-closed", () => app.quit());
