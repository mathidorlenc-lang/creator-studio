import type { Chat, Project } from "./schema.ts";
import type { Catalog } from "./content.ts";
export function pick(text: string) {
  return [
    /scén|scen|story|histoir|épisode|dialog|script|personnage|character|idée|idea/i,
    /pov|contre.plong|incoh.ren|inconsisten|visual|framing|over.the.shoulder|prism|visage|\bface|image|photo|style|cadrage|portrait|visuel/i,
    /seedance|\bflow\b|travelling|panoram|anim|doublage|voix|voice|caméra|camera|motion|mouvement|grok/i,
  ].flatMap((r, i) => (r.test(text) ? [i] : []));
}
export function selectKnowledge(
  cat: Catalog,
  question: string,
  lesson?: string,
) {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const q = normalize(question);
  lesson = lesson?.replace(/-deep$/, "");
  const rules: Record<string, string> = {
    "flow chapter4": "\\bflow\\b",
    "seedance chapter4": "seedance",
    "1-1 quick 1-2":
      "debut|creer une video|make a video|create a video|premiere video|first video|beginner|start",
    "1-3 faq3 studio": "payer|pay|abonn|gratuit|free|plus",
    "1-4 faq4 studio": "claude|skill|gemini|externe|external",
    "4-6 5-11": "visage|face|change.*personnage",
    "3-5 5-9": "voix|voice|timbre|accent",
    "5-5 5-4": "dialog|seconde|second|replique|speaker",
    "8-1 8-4 faq18": "credit|economis|quota|budget",
    "3-3 3-2": "prism|verre|style|glass",
    "5-6 4-4": "camera|cote|side|axis|axe",
    "6-1 6-4": "doubl|dub|sync|refaire.*voix",
    "7-6": "resolution|export|capcut|1080",
    "6-5 faq21 elevenlabs": "eleven|commercial|licen|monetis.*voix",
    "2-5 9-3": "episode|serie|partie|sequel",
    "faq2 studio faq25 faq26":
      "web|windows|desktop|synchron|creator studio|projet|project|connexion|sign in",
    "9-4 9-1": "publier|tiktok|reward|monetis",
    "5-3 5-1": "grok|animat",
    "2-1 2-6": "scenario|story|histoire|script",
    "4-1 4-7": "image|picture|still",
    "3-1": "personnage|character",
    "7-2 7-4": "montage|\\bedit|capcut",
  };
  const items: Catalog["tutorials" | "tools" | "faq" | "prompts"][number][] = [
    ...cat.chapters,
    ...cat.studio,
    ...cat.tutorials,
    ...cat.tools,
    ...cat.faq,
    ...cat.prompts,
  ];
  const words = new Set(
    q
      .split(/\W+/)
      .filter(
        (w) =>
          w.length > 3 &&
          ![
            "comment",
            "pourquoi",
            "dans",
            "avec",
            "pour",
            "what",
            "does",
            "from",
            "which",
            "entre",
            "faire",
            "plus",
          ].includes(w),
      ),
  );
  const score = (s: string) =>
    normalize(s)
      .split(/\W+/)
      .filter((w) => words.has(w)).length;
  const matches = items
    .filter((x) => normalize(x.name) === q || score(x.name) >= 2)
    .sort((a, b) => score(b.name) - score(a.name));
  const ids = new Set([
    lesson,
    ...((
      {
        chapter1: ["1-4"],
        chapter2: ["2-6"],
        chapter3: ["4-1"],
        chapter4: ["5-4"],
        chapter5: ["6-1"],
        chapter6: ["7-6"],
      } as Record<string, string[]>
    )[lesson || ""] || []),
    ...matches.filter((x) => normalize(x.name) === q).map((x) => x.id),
    ...Object.entries(rules)
      .filter(([, r]) => RegExp(r).test(q))
      .flatMap(([k]) => k.split(" ")),
    ...matches.map((x) => x.id),
  ]);
  return [...ids].flatMap((id) => items.filter((x) => x.id === id)).slice(0, 6);
}
export function compose(cat: Catalog, c: Chat, p?: Project) {
  const focus = p?.items.find((i) => i.id === c.focus);
  const relatedScenes = new Set(
    p?.items
      .filter((i) => i.kind === "scenes" && focus?.links.includes(i.id))
      .map((i) => i.id),
  );
  const relevant = p?.items
    .filter(
      (i) =>
        i.kind !== "refs" &&
        (i === focus ||
          focus?.links.includes(i.id) ||
          (focus?.kind === "motion" &&
            i.kind === "pictures" &&
            i.links.some((id) => relatedScenes.has(id))) ||
          (!focus &&
            i.kind === "scenes" &&
            /scène|scene|plan|anim|image|shot|prompt/i.test(c.draft)) ||
          (i.kind === "people" &&
            (!focus ||
              p?.items.some(
                (scene) =>
                  scene.kind === "scenes" &&
                  focus.links.includes(scene.id) &&
                  scene.links.includes(i.id),
              ))) ||
          (i.name && c.draft.toLowerCase().includes(i.name.toLowerCase()))),
    )
    .sort((a, b) => Number(b === focus) - Number(a === focus))
    .slice(0, 12);
  const lesson = c.lesson?.replace(/-deep$/, "");
  const auto = pick(c.draft);
  if (!auto.length && c.messages.length)
    auto.push(
      ...pick(
        c.messages.filter((m) => m.role === "user").at(-1)?.content || "",
      ),
    );
  const related = (
    { chapter2: 0, chapter3: 1, chapter4: 2, img2: 1 } as Record<string, number>
  )[lesson || ""];
  if (typeof related === "number" && !auto.includes(related))
    auto.push(related);
  const skills = [...new Set(c.skills.length ? c.skills : auto)];
  const knowledge = selectKnowledge(cat, c.draft, c.lesson);
  const instructions = [
    cat.instructions,
    c.lesson?.endsWith("-deep") ? "Advanced lesson · " + lesson : "",
    ...knowledge
      .flatMap(
        (x) =>
          (
            ({
              "9-1": [4],
              "9-4": [5],
              "6-5": [3, 11],
              faq21: [11],
              studio: [0],
            }) as Record<string, number[]>
          )[x.id] || [],
      )
      .map((i) => JSON.stringify(cat.sources[i])),
    ...knowledge.map((x) =>
      [
        x.name,
        "body" in x ? x.body : x.description,
        "advanced" in x ? x.advanced : "",
        "kind" in x ? [x.tool, x.scene, x.settings, x.tips].join(" · ") : "",
        "source" in x ? JSON.stringify(cat.sources[x.source]) : "",
      ].join("\n"),
    ),
    ...skills.flatMap((n) => [
      cat.skills[n].body,
      ...cat.skills[n].resources
        .filter((r) => r.name.endsWith(".md"))
        .map((r) => r.name + "\n" + r.body),
    ]),
    cat.instructions.trim().split("\n").at(-1),
  ].join("\n\n");
  const context = p
    ? JSON.stringify({
        project: p.name,
        description: p.fields.description,
        concept: p.fields.concept,
        style: p.fields.style,
        language: p.fields.language,
        format: p.fields.format,
        script: p.fields.script?.slice(0, 6000),
        records: relevant?.map(({ name, kind, fields, links }) => ({
          name,
          kind,
          fields,
          related: p.items
            .filter((other) => links.includes(other.id))
            .map((other) => other.name),
        })),
      }).slice(0, 24000)
    : "";
  const history = c.messages
    .slice(-12)
    .map(({ role, content }) => ({ role, content: content.slice(-8000) }));
  return {
    skills,
    knowledge: knowledge.map((x) => x.name),
    instructions,
    history,
    text: [context, c.draft].filter(Boolean).join("\n\n"),
  };
}
