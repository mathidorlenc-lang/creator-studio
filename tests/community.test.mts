import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { publicLinks } from "../src/public.ts";
const defaults = JSON.parse(fs.readFileSync("content/brand.json", "utf8"));
const blank = {
  ...defaults,
  repository: "",
  site: "",
  issues: "",
  releases: "",
  windows: "",
  portable: "",
  checksums: "",
  contribute: "",
  discussions: "",
  releaseReady: false,
};
test("local build never invents public URLs", () =>
  assert.ok(Object.values(publicLinks(blank, "1")).every((v) => !v)));
test("repository and versioned downloads have independent activation", () => {
  const links = publicLinks(blank, "1", "test/fixture");
  assert.equal(links.windows, "");
  assert.equal(links.site, "");
  assert.equal(links.discussions, "");
  for (const key of ["bug", "feature"] as const) {
    const template = key + ".md";
    assert.equal(
      links[key],
      links.repository + "/issues/new?template=" + template,
    );
    assert.ok(fs.existsSync(".github/ISSUE_TEMPLATE/" + template));
  }
  const ready = publicLinks(
    { ...blank, releaseReady: true },
    "1",
    "test/fixture",
  );
  assert.equal(
    ready.windows,
    links.repository + "/releases/download/v1/Creator-Studio-Portable.zip",
  );
  assert.ok(ready.portable.endsWith("Creator-Studio-Portable.zip"));
  assert.ok(ready.checksums.endsWith("SHA256SUMS.txt"));
});
test("reject unsafe destinations and partial downloads", () => {
  for (const site of [
    "javascript:alert(1)",
    "https://127.0.0.1",
    "https://localhost",
    "https://user@site.invalid",
    "https://site.invalid/?private=1",
  ])
    assert.throws(() => publicLinks({ ...blank, site }, "1"));
  assert.throws(() =>
    publicLinks(
      {
        ...blank,
        releaseReady: true,
        windows: "https://site.invalid/file.exe",
      },
      "1",
    ),
  );
  assert.throws(() =>
    publicLinks(
      { ...blank, repository: "https://github.com.invalid/x/y" },
      "1",
    ),
  );
});
