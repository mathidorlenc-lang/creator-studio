// Stage only the official portable and skills archives.
// No upload. Keep the local NSIS filename and checksum manifest untouched.
import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
assert.match(version, /^\d+\.\d+\.\d+$/);
const dir = "release/public/v" + version;
fs.mkdirSync(dir, { recursive: true });
const entries = fs
  .readFileSync("release/SHA256SUMS.txt", "utf8")
  .trim()
  .split(/\r?\n/);
const checks = [];
for (const name of [
  "Creator-Studio-Portable.zip",
]) {
  const data = fs.readFileSync("release/" + name);
  const hash = createHash("sha256").update(data).digest("hex");
  assert.ok(entries.includes(hash + "  " + name));
  const asset = name.replaceAll(" ", ".");
  fs.writeFileSync(dir + "/" + asset, data);
  checks.push(hash + "  " + asset);
}
const skills = fs.readFileSync("web-dist/Creator-Studio-Skills.zip");
fs.writeFileSync(dir + "/Creator-Studio-Skills.zip", skills);
checks.push(createHash("sha256").update(skills).digest("hex") + "  Creator-Studio-Skills.zip");
fs.writeFileSync(dir + "/SHA256SUMS.txt", checks.join("\n") + "\n");
console.log(dir, checks);
