import test from "node:test";
import assert from "node:assert/strict";
import { bundle, duplicate, image, allowed } from "../src/schema.ts";
import { catalog } from "../src/content.ts";
import { pick, compose } from "../src/context.ts";
import fs from "node:fs";
const cat = catalog("content");
test("catalogs and interface keys", () => {
  assert.equal(cat.skills.length, 3);
  const keys = (lang: string) =>
    Object.keys(
      JSON.parse(
        fs.readFileSync("content/translations/" + lang + ".json", "utf8"),
      ),
    ).sort();
  assert.deepEqual(keys("fr"), keys("en"));
});
test("routing, limited context and separation of photos", () => {
  assert.deepEqual(pick("scénario puis image et animation"), [0, 1, 2]);
  const q = compose(cat, {
    name: "",
    id: "",
    project: "",
    focus: "",
    draft: "portrait",
    photos: ["local"],
    skills: [],
    messages: Array(20).fill({ role: "user", content: "x" }),
  });
  assert.equal(q.history.length, 12);
  assert.ok(q.instructions.includes("TikTok Image Prompt Creator"));
  assert.ok(!JSON.stringify(q).includes('"local"'));
});
test("reject invalid media, versions and lookalike grants", () => {
  assert.ok(!image.safeParse("data:image/svg+xml;base64,abc").success);
  assert.ok(!bundle.safeParse({ version: 2 }).success);
  assert.ok(!allowed("openid chatgpt.tokens.use.directX"));
});
test("import removes extra fields and remaps links", () => {
  const id = crypto.randomUUID(),
    ref = crypto.randomUUID(),
    a = crypto.randomUUID();
  const data = bundle.parse({
    version: 1,
    access_token: "test",
    project: {
      id,
      created: 1,
      updated: 1,
      name: "P",
      archive: false,
      fields: {},
      items: [
        {
          id: a,
          name: "test",
          kind: "people",
          fields: {},
          versions: [],
          links: [ref],
        },
        {
          id: ref,
          name: "ref",
          kind: "refs",
          fields: {},
          versions: [],
          links: [a],
        },
      ],
    },
    chats: [],
  });
  assert.ok(!("access_token" in data));
  const p = duplicate(data).project;
  assert.notEqual(p.id, id);
  assert.equal(p.items[0].links[0], p.items[1].id);
});
