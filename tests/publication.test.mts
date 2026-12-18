import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { publicLinks } from "../src/public.ts";
const read = (f: string) => fs.readFileSync(f, "utf8");
const files = read("scripts/source-files.txt").trim().split(/\r?\n/);
test("Only reviewed files, valid documentation paths and current downloads", () => {
  assert.equal(files.length, new Set(files).size);
  const { version } = JSON.parse(read("package.json"));
  const brand = JSON.parse(read("content/brand.json"));
  const links = publicLinks(brand, version);
  assert.equal(links.windows, links.portable);
  assert.ok(
    links.windows.endsWith("/v" + version + "/Creator-Studio-Portable.zip"),
  );
  assert.equal(JSON.parse(read("package-lock.json")).version, version);
  for (const f of files) {
    assert.ok(fs.lstatSync(f).isFile(), f);
    assert.doesNotMatch(
      f,
      /(^|\/)(?:AGENTS\.md|\.env.*|session\.bin|\.build|\.git|node_modules|release|captures|profiles|VALIDATION.*|SKILLS-\d+\.md)(\/|$)|\.(?:exe|key|pem|log|bak)$/i,
    );
    if (!f.endsWith(".md")) continue;
    const doc = read(f);
    for (const [, href] of Array.from(
      doc.matchAll(/\]\(([^)\s]+)\)|<img src="([^"]+)"/g),
    ).map((m) => [m[0], m[1] || m[2]])) {
      if (href.startsWith("#") || /^https?:/.test(href)) continue;
      const target = path.posix.normalize(
        path.posix.join(
          path.posix.dirname(f),
          decodeURIComponent(href.split("#")[0]),
        ),
      );
      assert.ok(
        files.some((n) => n === target || n.startsWith(target + "/")),
        f + " " + target,
      );
    }
    if (["README.md", "README.en.md", "docs/RELEASE.md"].includes(f)) {
      assert.ok(doc.includes(brand.site) && doc.includes(links.windows));
      assert.ok(
        doc.includes(links.windows.replace("Portable.zip", "Skills.zip")),
      );
      for (const [, v] of doc.matchAll(/releases\/download\/v([^/]+)\//g))
        assert.equal(v, version);
    }
  }
});
test("21 original skill files, byte for byte", () => {
  const rows = read("scripts/skills.sha256").trim().split(/\r?\n/);
  const names = rows.map((row) => row.split("  ")[1]);
  assert.equal(new Set(names).size, 21);
  assert.deepEqual(
    names.sort(),
    files.filter((f) => /^content\/skills\/tiktok-[^/]+\//.test(f)).sort(),
  );
  for (const line of rows) {
    const [hash, f] = line.split("  ");
    assert.equal(
      createHash("sha256").update(fs.readFileSync(f)).digest("hex"),
      hash,
      f,
    );
  }
  assert.match(read("LICENSE"), /^MIT License/);
  assert.match(read("content/RIGHTS.md"), /CC BY 4\.0/);
  assert.match(read("content/RIGHTS.md"), /Droits réservés/);
});
