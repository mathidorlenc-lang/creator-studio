import { importProject, maxProjectBytes } from "./imports.ts";
import type { publicLinks } from "./public.ts";
import { bundle, state, image } from "./schema.ts";
import type { Catalog } from "./content.ts";
export const web = !window.studio;
export const links = {} as ReturnType<typeof publicLinks> & { source?: string };
export let temporary = false;
let cat: Catalog;
let db: IDBDatabase | undefined;
let revision = 0;
async function storage() {
  const request = indexedDB.open(
    "creator-studio:" + new URL(".", location.href).pathname,
    1,
  );
  request.onupgradeneeded = () => request.result.createObjectStore("studio");
  db = await new Promise<IDBDatabase>((ok, bad) => {
    request.onsuccess = () => ok(request.result);
    request.onerror = bad;
    request.onblocked = bad;
  });
  const fetch = db.transaction("studio").objectStore("studio").get("current");
  const result = await new Promise<any>((ok, bad) => {
    fetch.onsuccess = () => ok(fetch.result);
    fetch.onerror = bad;
  });
  revision = result?.revision ?? 0;
  return result?.data;
}
async function commit(data?: unknown) {
  if (!db) throw Error();
  const tx = db.transaction("studio", "readwrite");
  const table = tx.objectStore("studio");
  const read = table.get("current");
  read.onsuccess = () => {
    if ((read.result?.revision ?? 0) !== revision) {
      tx.abort();
      return;
    }
    table.put({ revision: revision + 1, data }, "current");
  };
  await new Promise<void>((ok, bad) => {
    tx.oncomplete = () => {
      revision++;
      ok();
    };
    tx.onabort = bad;
    tx.onerror = bad;
  });
}
export const browser = {
  async load() {
    const payload = await (await fetch("./catalog.json")).json();
    cat = payload.cat;
    Object.assign(links, payload.links);
    let raw;
    try {
      raw = await storage();
    } catch {
      temporary = true;
      db = undefined;
    }
    const data = state.parse(
      raw ?? {
        version: 1,
        lang: navigator.language.startsWith("fr") ? "fr" : "en",
        projects: [],
        chats: [],
        favorites: [],
        active: "",
        model: "",
      },
    );
    return { ...payload, data };
  },
  async save(raw: unknown) {
    if (!temporary) await commit(state.parse(raw));
  },
  async erase() {
    if (!temporary) await commit();
    location.reload();
  },
  async open(input: string) {
    const url = new URL(input);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      ![
        ...cat.sources.map((t) => new URL(t.url).hostname),
        ...cat.tools.map((t) => new URL(t.url).hostname),
        "openai.com",
        "help.openai.com",
      ].includes(url.hostname)
    )
      throw Error();
    const a = document.createElement("a");
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.href = url.href;
    a.click();
  },
  async copy(s: string) {
    await navigator.clipboard.writeText(s);
  },
  async download({ type, data }: { type: string; data: any }) {
    const a = document.createElement("a");
    let blob: Blob;
    if (type === "skills") {
      a.href = "./Creator-Studio-Skills.zip";
      a.download = "Creator-Studio-Skills.zip";
      a.click();
      return true;
    }
    if (type === "image") {
      const src = image.parse(data);
      const mime = src.slice(5, src.indexOf(";"));
      blob = new Blob(
        [Uint8Array.from(atob(src.split(",")[1]), (c) => c.charCodeAt(0))],
        { type: mime },
      );
      a.download = "image." + mime.slice(6);
    } else if (type === "master") {
      const lang = data === "en" ? "en" : "fr";
      blob = new Blob([cat.director[lang]], {
        type: "text/markdown;charset=utf-8",
      });
      a.download = `Master-Prompt-${lang}.md`;
    } else if (type === "skill") {
      blob = new Blob(
        [
          Uint8Array.from(atob(cat.skills[data].archive), (c) =>
            c.charCodeAt(0),
          ),
        ],
        { type: "application/zip" },
      );
      a.download = cat.skills[data].id + ".zip";
    } else {
      blob = new Blob([JSON.stringify(bundle.parse(data))], {
        type: "application/json",
      });
      a.download = "project.json";
    }
    a.href = URL.createObjectURL(blob);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  },
  restore() {
    return new Promise<any>((resolve, reject) => {
      const f = document.createElement("input");
      f.type = "file";
      f.accept = ".json";
      f.oncancel = () => resolve(undefined);
      f.onchange = async () => {
        try {
          const file = f.files![0];
          if (!/\.json$/i.test(file.name) || file.size > maxProjectBytes)
            throw Error();
          const project = importProject(await file.text());
          for (const item of project.project.items) {
            if (!item.src) continue;
            const img = new Image();
            img.src = item.src;
            await img.decode();
          }
          resolve(project);
        } catch {
          reject(Error());
        }
      };
      f.click();
    });
  },
  async account(_action: string) {
    return { status: "offline", models: [] };
  },
  async generate(_q: unknown) {
    throw Error();
  },
  async stop() {},
  delta(_cb: (s: string) => void) {
    return () => {};
  },
};
