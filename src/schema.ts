import { z } from "zod";
const id = z.string().uuid(),
  str = z.string().max(500000),
  short = z.string().max(500);
export const image = z
  .string()
  .max(12e6)
  .regex(
    /^data:image\/(png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/|webp;base64,UklGR)[a-zA-Z0-9+/]+=*$/,
  );
export const kinds = [
  "people",
  "episodes",
  "scenes",
  "pictures",
  "motion",
  "refs",
] as const;
export const item = z.object({
  id,
  kind: z.enum(kinds),
  name: short,
  fields: z.record(
    z
      .string()
      .max(128)
      .regex(/^[a-zA-Z0-9]+$/)
      .refine((k) => !["constructor", "prototype"].includes(k)),
    str,
  ),
  links: z.array(id),
  versions: z.array(str),
  results: z.array(id).optional(),
  src: image.optional(),
  asset: z
    .string()
    .regex(/^[a-f0-9]{64}\.(jpeg|png|webp)$/)
    .optional(),
});
const message = z.object({
  role: z.enum(["user", "assistant"]),
  content: str,
  external: z.boolean().optional(),
  photos: z.array(id).optional(),
});
export const chat = z.object({
  id,
  name: short,
  project: id.or(z.literal("")),
  messages: z.array(message),
  draft: str,
  lesson: short.optional(),
  awaiting: z.boolean().optional(),
  answer: str.optional(),
  focus: id.or(z.literal("")),
  skills: z.array(z.number().int().min(0).max(2)),
  photos: z.array(id),
});
export const project = z.object({
  id,
  name: short,
  created: z.number(),
  updated: z.number(),
  archive: z.boolean(),
  fields: z.record(
    z
      .string()
      .max(128)
      .regex(/^[a-zA-Z0-9]+$/)
      .refine((k) => !["constructor", "prototype"].includes(k)),
    str,
  ),
  items: z.array(item),
});
export const bundle = z.object({
  version: z.literal(1),
  project,
  chats: z.array(chat),
});
export const state = z.object({
  version: z.literal(1),
  lang: z.enum(["fr", "en"]),
  projects: z.array(project),
  chats: z.array(chat),
  provider: z.enum(["chatgpt", "claude", "gemini", "other"]).optional(),
  welcomed: z.boolean().optional(),
  completed: z.array(short).optional(),
  favorites: z.array(short),
  active: z.string(),
  model: short,
});
export type State = z.infer<typeof state>;
export type Project = z.infer<typeof project>;
export type Item = z.infer<typeof item>;
export type Chat = z.infer<typeof chat>;
export type Account = {
  email?: string;
  status: string;
  models: { slug: string; name: string; vision: boolean; efforts: string[] }[];
};
export const request = z.object({
  model: short,
  effort: z
    .enum(["none", "minimal", "low", "medium", "high", "xhigh"])
    .optional(),
  instructions: str,
  history: z.array(message).max(12),
  text: str,
  images: z.array(image).max(4),
});
export function allowed(scope: string) {
  const granted = new Set(scope.split(/\s+/));
  return (
    granted.has("chatgpt.tokens.use.direct") && granted.has("resource.invoke")
  );
}
export function failure(status?: number) {
  return status === 404
    ? "unavailable"
    : status === 429
      ? "quota"
      : status === 401
        ? "expired"
        : status === 403
          ? "denied"
          : status === 400
            ? "unsupported"
            : status
              ? "service"
              : "network";
}
export function duplicate(data: z.infer<typeof bundle>) {
  const ids = new Map(
    [
      data.project.id,
      ...data.project.items.map((i) => i.id),
      ...data.chats.map((c) => c.id),
    ].map((k) => [k, crypto.randomUUID()]),
  );
  if (ids.size !== 1 + data.project.items.length + data.chats.length)
    throw Error("invalid");
  const remap = (key: string) => ids.get(key) || "";
  const links = (keys: string[]) => keys.map(remap).filter(Boolean);
  const p = structuredClone(data.project);
  p.id = remap(p.id);
  p.archive = false;
  p.updated = Date.now();
  for (const i of p.items) {
    i.id = remap(i.id);
    i.links = links(i.links);
    i.results = links(i.results || []);
  }
  return {
    project: p,
    chats: data.chats.map((c) => ({
      ...c,
      project: p.id,
      id: remap(c.id),
      focus: remap(c.focus),
      photos: links(c.photos),
      messages: c.messages.map((m) => ({
        ...m,
        photos: links(m.photos || []),
      })),
    })),
  };
}
