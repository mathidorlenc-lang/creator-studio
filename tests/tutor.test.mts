import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/content.ts";
import { compose, selectKnowledge } from "../src/context.ts";
const c = catalog("content");
const expected =
  "1-1 faq3 faq4 5-11 3-5 5-5 8-1 3-3 5-6 6-4 7-6 6-5 2-5 faq2".split(" ");
[
  "Je débute complètement. Comment créer ma première vidéo ?",
  "Dois-je payer ChatGPT pour utiliser Creator Studio ?",
  "Comment utiliser Claude avec tes skills ?",
  "Pourquoi Grok modifie-t-il le visage de mon personnage ?",
  "Comment conserver la même voix entre plusieurs clips ?",
  "Comment préparer une animation de 6 secondes contenant deux dialogues ?",
  "Comment économiser mes crédits ?",
  "Comment créer un personnage dans un style prism-glass ?",
  "Pourquoi ma caméra change-t-elle de côté ?",
  "Comment refaire uniquement le doublage ?",
  "Quelle résolution dois-je choisir dans CapCut ?",
  "Les voix gratuites d'ElevenLabs sont-elles utilisables commercialement ?",
  "Comment continuer une histoire en plusieurs épisodes ?",
  "Quelle différence existe-t-il entre le mode web et le mode Windows ?",
].forEach((q, i) =>
  test(q, () => {
    const selected = selectKnowledge(c, q).map((x) => x.id);
    assert.ok(selected.includes(expected[i]), selected.join(","));
  }),
);
test("bilingual catalog & combined skills", () => {
  for (const list of ["tutorials", "faq", "prompts", "tools"] as const)
    assert.deepEqual(
      c[list].map((x) => x.id),
      c.english[list].map((x) => x.id),
    );
  const result = compose(c, {
    id: "",
    project: "",
    focus: "",
    name: "",
    draft: "test",
    skills: [0, 1, 2],
    photos: [],
    messages: [],
    lesson: "5-5",
  });
  for (const skill of c.skills) {
    assert.ok(result.instructions.includes(skill.body));
    for (const r of skill.resources.filter((r) => r.name.endsWith(".md")))
      assert.ok(result.instructions.includes(r.body));
  }
  assert.ok(result.instructions.includes("Minuter les dialogues"));
});
test("six chapters retain the full bilingual reference material", () => {
  for (const cat of [c, { ...c, ...c.english }]) {
    assert.equal(cat.chapters.length, 6);
    assert.equal(cat.tutorials.length, 56);
    assert.equal(cat.prompts.length, 24);
    for (const ch of cat.chapters) {
      const content = selectKnowledge(cat, "?", ch.id);
      assert.equal(content[0].id, ch.id);
      assert.ok(content.some((x) => cat.tutorials.some((l) => l.id === x.id)));
    }
  }
});
test("scene keeps character and image prompt context without attaching a media file", () => {
  const p = {
    id: "p",
    name: "Nuit",
    fields: { script: "Le dernier train" },
    created: 1,
    updated: 1,
    archive: false,
    items: ["people", "scenes", "pictures", "motion", "refs"].map(
      (kind, i) => ({
        kind,
        name: ["Lou", "Le quai", "La gare", "Départ", "Ref"][i],
        id: String(i),
        links: i === 1 ? ["0", "2", "3"] : ["1"],
        fields: { prompt: i === 2 ? "Evening light" : "" },
        versions: [],
        src: i === 4 ? "PRIVATE_BYTES" : undefined,
      }),
    ),
  };
  const { text } = compose(
    c,
    {
      id: "",
      project: "p",
      name: "",
      draft: "Animer",
      messages: [],
      skills: [],
      focus: "3",
      photos: [],
    },
    p,
  );
  for (const word of ["Lou", "Le quai", "Evening light", "Le dernier train"])
    assert.ok(text.includes(word));
  assert.ok(!text.includes("PRIVATE_BYTES"));
});
test("every advanced question carries the correct guide and no implicit project", () => {
  for (const cat of [c, { ...c, ...c.english }])
    for (const x of cat.chapters) {
      const q = compose(cat, {
        draft: "?",
        id: "",
        name: "",
        project: "",
        focus: "",
        lesson: x.id + "-deep",
        messages: [],
        photos: [],
        skills: [],
      });
      assert.ok(
        q.instructions.includes(x.body) &&
          q.instructions.includes(x.advanced) &&
          x.advanced.length > 900,
        x.id,
      );
      assert.equal(q.text, "?");
    }
});
