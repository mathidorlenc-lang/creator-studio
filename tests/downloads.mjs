import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
const base = "http://127.0.0.1:4183/";
const { version } = await (await fetch(base + "catalog.json")).json();
const manifest = await (await fetch(base + "SHA256SUMS.txt")).text();
for (const [url, name] of [
  ["setup.exe", "Creator Studio Setup " + version + ".exe"],
  ["windows.zip", "Creator-Studio-Portable.zip"],
]) {
  const r = await fetch(base + url);
  assert.equal(r.status, 200);
  if (url.endsWith(".exe"))
    assert.ok(r.headers.get("content-disposition").includes(name));
  const hash = createHash("sha256");
  for await (const data of r.body) hash.update(data);
  const digest = hash.digest("hex");
  assert.ok(manifest.includes(digest + "  " + name));
  console.log(name, digest);
}
assert.equal(manifest, fs.readFileSync("release/SHA256SUMS.txt", "utf8"));
