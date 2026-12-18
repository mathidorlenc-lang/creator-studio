// Local staging only. No credentials, uploads or implicit Git history.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import path from "node:path";
const read = (f) => fs.readFileSync(f, "utf8");
const { version } = JSON.parse(read("package.json"));
assert.match(version, /^\d+\.\d+\.\d+$/);
const files = read("scripts/source-files.txt").trim().split(/\r?\n/);
assert.equal(new Set(files).size, files.length);
for (const f of files) {
  assert.match(f, /^(?:\.github\/|\.gitattributes$|\.gitignore$|[a-zA-Z0-9_])/);
  assert(!f.includes("..") && !/[\\:]/.test(f));
  assert(fs.lstatSync(f).isFile() && fs.realpathSync(f) === path.resolve(f), f);
}
const dir = "release/public/v" + version;
fs.mkdirSync(dir, { recursive: true });
const names = ["Portable", "Skills", "Source", "Web"].map(
  (n) => "Creator-Studio-" + n + ".zip",
);
assert(
  fs.readdirSync(dir).every((n) => [...names, "SHA256SUMS.txt"].includes(n)),
);
const [portable, skills, source, web] = names.map((n) => dir + "/" + n);
const hash = (f) =>
  createHash("sha256").update(fs.readFileSync(f)).digest("hex");
assert.equal(
  read("release/SHA256SUMS.txt").trim(),
  hash("release/" + names[0]) + "  " + names[0],
);
assert.equal(JSON.parse(read("web-dist/catalog.json")).version, version);
fs.copyFileSync("release/" + names[0], portable);
fs.copyFileSync("web-dist/" + names[1], skills);
execFileSync("tar.exe", [
  "-a",
  "-cf",
  source,
  "-T",
  "scripts/source-files.txt",
]);
execFileSync("tar.exe", ["-a", "-cf", web, "-C", "web-dist", "."]);
const entries = execFileSync("tar.exe", ["-tf", source], { encoding: "utf8" })
  .trim()
  .split(/\r?\n/);
assert.deepEqual(entries.sort(), files.sort());
const checks = names.map((n) => hash(dir + "/" + n) + "  " + n);
fs.writeFileSync(dir + "/SHA256SUMS.txt", checks.join("\n") + "\n");
console.log(dir, checks);
