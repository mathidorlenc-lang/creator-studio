import { createPackage } from "@electron/asar";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { join } from "node:path";
import { catalog } from "../src/content.ts";
if (process.platform !== "win32" || process.arch !== "x64")
  throw Error("Windows x64 required");
catalog("content");
const stage = fs.mkdtempSync(".build-asar-");
const { version, name, productName, main, type } = JSON.parse(
  fs.readFileSync("package.json", "utf8"),
);
fs.writeFileSync(
  join(stage, "package.json"),
  JSON.stringify({ name, version, productName, main, type }),
);
const approved = new Set(
  fs.readFileSync("scripts/source-files.txt", "utf8").trim().split(/\r?\n/),
);
function copyChecked(from, to) {
  fs.cpSync(from, to, {
    recursive: true,
    filter(file) {
      if (file.endsWith(".gitkeep")) return false;
      const key = file.replaceAll("\\", "/");
      if (
        fs.lstatSync(file).isFile() &&
        !(from === "content"
          ? approved.has(key)
          : /^dist\/(?:assets\/[\w.-]+\.(?:js|woff2|css|svg)|(?:main|preload)\.cjs|index\.html|Creator-Studio-Skills\.zip)$/.test(
              key,
            ))
      )
        throw Error("Unexpected file " + key);
      if (
        fs.lstatSync(file).isSymbolicLink() ||
        /(^|[\\/])\.|\.(?:log|bak|tmp|bin|pem|key|map)$/i.test(file)
      )
        throw Error("Unapproved package file");
      return true;
    },
  });
}
copyChecked("dist", join(stage, "dist"));
const root = "release/portable";
if (fs.existsSync(root))
  fs.renameSync(root, ".build-portable-" + crypto.randomUUID());
fs.mkdirSync(root, { recursive: true });
fs.cpSync("node_modules/electron/dist", root, { recursive: true });
const resources = join(root, "resources");
await createPackage(stage, join(resources, "app.asar"));
copyChecked("content", join(resources, "content"));
fs.copyFileSync(
  "THIRD_PARTY_NOTICES.txt",
  join(root, "THIRD_PARTY_NOTICES.txt"),
);
fs.copyFileSync("LICENSE", join(root, "LICENSE-Studio.txt"));
execFileSync("tar.exe", [
  "-a",
  "-cf",
  "release/Creator-Studio-Portable.zip",
  "-C",
  "release",
  "portable",
]);
