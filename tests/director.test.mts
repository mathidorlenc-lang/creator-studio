import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { catalog } from "../src/content.ts";
import { compose } from "../src/context.ts";
const c = catalog("content");
test("historical texts and bilingual structure", () => {
  for (const [id, file, hash] of [
    [
      "fr",
      "master-fr.md",
      "247b612ff3d1fd140a3bb6171362834b86a010144e04479c1a01a0ef92170531",
    ],
    [
      "en",
      "master-en.md",
      "1f1e97be904044ad7b996942d3882c384a8a0233b9e7905c3363a335cf17f8f9",
    ],
    [
      "jack",
      "jack.txt",
      "056247048920906852331fdbfc572f414e3a847d03bda7fc52be9e409f00a853",
    ],
    [
      "family",
      "family.txt",
      "afaac35b82bc000ea085b22bfa0942b5f6711e7ebc699d8072f00b062be09569",
    ],
  ] as const) {
    const body = c.director[id];
    assert.equal(body, fs.readFileSync("content/director/" + file, "utf8"));
    assert.equal(createHash("sha256").update(body).digest("hex"), hash);
    if (id === "fr" || id === "en") {
      assert.equal(body.match(/^## PHASE /gm)?.length, 10);
      assert.equal(body.match(/^- /gm)?.length, 81);
    } else assert.ok(c.media[id + ".png"].startsWith("data:image/png;base64,"));
  }
  for (const cat of [c, c.english])
    assert.equal(
      cat.prompts.find((p) => p.id === "img2")?.body,
      c.director.jack,
    );
});
test("the general prompt is kept separate from full specialist instructions", () => {
  const { instructions } = compose(c, {
    id: "",
    name: "",
    project: "",
    focus: "",
    messages: [],
    draft: "Prism Glass",
    skills: [0, 1, 2],
    photos: [],
  });
  for (const skill of c.skills) assert.ok(instructions.includes(skill.body));
  assert.ok(
    !instructions.includes("MASTER PROMPT — AI STORY & VIDEO DIRECTOR"),
  );
});
