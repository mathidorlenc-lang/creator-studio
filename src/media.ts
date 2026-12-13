import fs from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { nativeImage } from "electron";
import { atomic, migrate } from "./storage.ts";
import { image, item, type State, type Item } from "./schema.ts";
export function mediaStore(dir: string, db: string) {
  const folder = join(dir, "media-v2"),
    backup = db + ".v1.bak";
  fs.mkdirSync(folder, { recursive: true });
  function path(key: string) {
    const file = join(folder, item.shape.asset.unwrap().parse(key));
    if (!fs.lstatSync(folder).isDirectory()) throw Error("folder");
    for (const f of [file, file + ".thumb"]) {
      const stat = fs.lstatSync(f, { throwIfNoEntry: false });
      if (stat && (!stat.isFile() || stat.nlink !== 1 || stat.size > 12000000))
        throw Error("media");
    }
    return file;
  }
  function thumb(asset: string) {
    const file = path(asset);
    if (!fs.existsSync(file)) return;
    if (!fs.existsSync(file + ".thumb")) {
      const img = nativeImage.createFromPath(file);
      if (img.isEmpty()) return original(asset);
      const { width, height } = img.getSize();
      const small =
        Math.max(width, height) > 384
          ? img.resize(width > height ? { width: 384 } : { height: 384 })
          : img;
      atomic(file + ".thumb", small.toJPEG(83));
    }
    return (
      "data:image/jpeg;base64," + fs.readFileSync(file + ".thumb", "base64")
    );
  }
  function put(value: unknown) {
    const src = image.parse(value);
    const bytes = Buffer.from(src.split(",")[1], "base64");
    const asset =
      createHash("sha256").update(bytes).digest("hex") +
      "." +
      src.slice(11, src.indexOf(";"));
    const file = path(asset);
    if (!fs.existsSync(file)) atomic(file, bytes);
    const preview = thumb(asset);
    if (!preview) throw Error("decode");
    return { asset, src: preview };
  }
  function original(asset: string) {
    return image.parse(
      "data:image/" +
        asset.split(".")[1] +
        ";base64," +
        fs.readFileSync(path(asset), "base64"),
    );
  }
  let previous = new Set<string | undefined>();
  function save(data: State) {
    const items = data.projects.flatMap((p) => p.items);
    for (const i of items) {
      if (i.src && !i.asset) i.asset = put(i.src).asset;
      if (i.asset) delete i.src;
    }
    atomic(db, JSON.stringify({ ...data, storage: 2 }));
    const live = new Set(items.map((i) => i.asset));
    if (!fs.lstatSync(folder).isDirectory()) throw Error("folder");
    for (const file of fs.readdirSync(folder)) {
      const key = file.replace(/\.thumb$/, "");
      if (
        item.shape.asset.safeParse(key).success &&
        previous.has(key) &&
        !live.has(key)
      )
        try {
          fs.unlinkSync(join(folder, file));
        } catch {}
    }
    previous = live;
  }
  function load() {
    const raw = JSON.parse(fs.readFileSync(db, "utf8"));
    const data = migrate(raw);
    if (raw.storage !== undefined && raw.storage !== 2) throw Error("format");
    if (!raw.storage) {
      if (!fs.existsSync(backup))
        fs.copyFileSync(db, backup, fs.constants.COPYFILE_EXCL);
      save(data);
    }
    for (const i of data.projects.flatMap((p) => p.items))
      if (i.asset) i.src = thumb(i.asset);
    previous = new Set(
      data.projects.flatMap((p) => p.items.map((i) => i.asset)),
    );
    return data;
  }
  function erase() {
    if (!fs.lstatSync(folder).isDirectory()) throw Error("folder");
    fs.rmSync(backup, { force: true });
    for (const file of fs.readdirSync(folder))
      if (item.shape.asset.safeParse(file.replace(/\.thumb$/, "")).success)
        fs.unlinkSync(join(folder, file));
  }
  return { put, original, load, save, erase };
}
