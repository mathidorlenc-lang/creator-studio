import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { checkImage, importProject } from "../src/imports.ts";
import { allowed } from "../src/schema.ts";
test("image formats and limits before decoding", () => {
  for (const file of fs
    .readdirSync("content/media")
    .filter((f) => /\.(webp|png)$/.test(f))) {
    const value =
      "data:image/" +
      file.split(".").at(-1) +
      ";base64," +
      fs.readFileSync("content/media/" + file, "base64");
    assert.ok(checkImage(value) === value);
  }
  assert.throws(() => checkImage("data:image/png;base64,iVBORw0KGgo="));
  assert.throws(() => checkImage("data:image/webp;base64,UklGRgAAAAA="));
});
test("reject ambiguous projects before any writes and strip disk references", () => {
  const id = crypto.randomUUID();
  const item = {
    id: crypto.randomUUID(),
    name: "a",
    kind: "refs",
    fields: {},
    links: [],
    versions: [],
    asset: "a".repeat(64) + ".png",
  };
  const data = {
    version: 1,
    chats: [],
    project: {
      id,
      created: 0,
      updated: 0,
      name: "safe",
      archive: false,
      fields: {},
      items: [item],
    },
  };
  const parse = () => importProject(JSON.stringify(data));
  assert.equal(parse().project.items[0].asset, undefined);
  data.project.items.push(item);
  assert.throws(parse);
  data.project.items.pop();
  item.asset = "invalid";
  assert.throws(parse);
  assert.throws(() => importProject("[".repeat(25) + "]".repeat(25)), /depth/);
  assert.throws(() => importProject("invalid JSON"));
});
test("both inference permissions are required", () => {
  assert.ok(!allowed("chatgpt.tokens.use.direct"));
  assert.ok(!allowed("resource.invoke"));
  assert.ok(allowed("resource.invoke chatgpt.tokens.use.direct"));
});
test("Markdown is rendered as React text or controlled components", async () => {
  const { build } = await import("esbuild");
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { createRequire } = await import("node:module");
  const result = await build({
    entryPoints: ["src/Markdown.tsx"],
    bundle: true,
    jsx: "automatic",
    platform: "node",
    format: "cjs",
    write: false,
    external: ["react", "react/jsx-runtime"],
  });
  const mod = { exports: {} as any };
  const load = createRequire(import.meta.url);
  // Evaluate only the locally compiled component. Test content is passed as plain React props.
  const { runInNewContext } = await import("node:vm");
  runInNewContext(result.outputFiles[0].text, {
    module: mod,
    require: load,
    URL,
    TextEncoder,
    TextDecoder,
    console,
  });
  const body = [
    "**Visible**",
    "<div>html</div>",
    "![External](https://example.invalid/photo.png)",
    "[Link](https://example.invalid/)",
  ].join("\n\n");
  const html = renderToStaticMarkup(
    createElement(mod.exports.Article, {
      body,
      media: {},
      label: "Copy",
      copy() {},
      open() {},
    }),
  );
  assert.match(html, /<strong>Visible<\/strong>/);
  assert.doesNotMatch(html, /<img|href=|<div>html/);
  assert.match(html, /<button/);
});
