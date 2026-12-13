import fs from "node:fs";
import { join, extname } from "node:path";
import { z } from "zod";
const text = z.string().trim().min(1);
const card = z.object({
  id: text.regex(/^[\w-]+$/),
  name: text,
  description: text,
  media: text.optional(),
  tool: text.optional(),
  category: text.optional(),
});
export function catalog(root: string) {
  function files(dir: string): string[] {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
      const p = join(dir, f.name);
      return f.isFile() ? [p] : f.isDirectory() ? files(p) : [];
    });
  }
  const read = (path: string) => fs.readFileSync(join(root, path), "utf8");
  function load<T>(name: string, schema: z.ZodType<T>) {
    const data = z
      .array(schema)
      .min(1)
      .parse(JSON.parse(read(name + ".json")));
    return data;
  }
  const skills = load(
    "skills/index",
    card.extend({ version: text, date: text }),
  ).map((s) => {
    const path = "skills/" + s.id;
    const body = read(path + "/SKILL.md");
    text.parse(body);
    const resources = files(join(root, path))
      .filter((p) => !p.endsWith("SKILL.md"))
      .map((p) => ({
        name: p.slice(join(root, path).length + 1).replaceAll("\\", "/"),
        body: [".md", ".txt", ".json", ".yaml", ".svg"].includes(extname(p))
          ? fs.readFileSync(p, "utf8")
          : "",
      }));
    return {
      ...s,
      body,
      resources,
      archive: fs.readFileSync(join(root, path + ".zip"), "base64"),
    };
  });
  if (skills.length !== 3) throw Error("Expected three skills");
  const director = {
    fr: read("director/master-fr.md"),
    en: read("director/master-en.md"),
    jack: read("director/jack.txt"),
    family: read("director/family.txt"),
  };
  for (const body of Object.values(director)) text.parse(body);
  function edition(lang: string) {
    const dir = "knowledge/" + lang + "/";
    const faq = load(dir + "faq", card);
    const prompts = load(
      dir + "prompts",
      card.extend({
        kind: z.enum(["pictures", "motion"]),
        category: text,
        style: text,
        goal: text.optional(),
        scene: text.optional(),
        settings: text.optional(),
        tips: text.optional(),
        body: text,
      }),
    );
    prompts.find((x) => x.id === "img2")!.body = director.jack;
    const tutorials = Array.from({ length: 10 }, (_, i) =>
      load(
        dir + "module-" + (i + 1),
        card.extend({ body: text, category: text }),
      ),
    ).flat();
    const tools = load(
      dir + "tools",
      card.extend({
        url: z.url(),
        source: z.number(),
        details: z.record(text, z.string()),
        lessons: z.array(text),
      }),
    );
    for (const list of [prompts, tutorials, tools, faq])
      if (new Set(list.map((x) => x.id)).size !== list.length)
        throw Error("Duplicate id");
    return {
      chapters: load(
        dir + "chapters",
        card.extend({ title: text, body: text, advanced: text }),
      ),
      studio: load(dir + "studio", card),
      prompts,
      tutorials,
      tools,
      faq,
      instructions: read(dir + "assistant-instructions.md"),
    };
  }
  const media: Record<string, string> = {};
  for (const path of files(join(root, "media"))) {
    const mime = (
      {
        ".jpg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
        ".mp4": "video/mp4",
      } as Record<string, string>
    )[extname(path)];
    if (mime)
      media[path.slice(join(root, "media").length + 1).replaceAll("\\", "/")] =
        "data:" + mime + ";base64," + fs.readFileSync(path, "base64");
  }
  return {
    skills,
    director,
    media,
    ...edition("fr"),
    english: edition("en"),
    sources: load(
      "sources",
      z.object({ url: z.url(), checked: text, type: text, update: text }),
    ),
  };
}
export type Catalog = ReturnType<typeof catalog>;
