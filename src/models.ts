import type { Account } from "./schema.ts";
export function available(models: any[]): Account["models"] {
  return models
    .filter((m) => m.visibility === "list" && typeof m.slug === "string")
    .map((m) => ({
      slug: m.slug,
      name: typeof m.display_name === "string" ? m.display_name : m.slug,
      vision:
        Array.isArray(m.input_modalities) &&
        m.input_modalities.includes("image"),
      efforts: Array.isArray(m.supported_reasoning_levels)
        ? m.supported_reasoning_levels
            .map((e: any) => (typeof e === "string" ? e : e?.effort))
            .filter((v: string) =>
              ["none", "minimal", "low", "medium", "high", "xhigh"].includes(v),
            )
        : [],
    }));
}
export function light(name: string) {
  return /\b(luna|mini|nano|lite|small|fast|instant)\b/i.test(name);
}
export function preferred(models: Account["models"], selected: string) {
  return (
    models.find((m) => m.slug === selected) ||
    models.find((m) => light(m.slug + " " + m.name)) ||
    models.find((m) => /\bterra\b/i.test(m.slug)) ||
    models.find((m) => /\bsol\b/i.test(m.slug)) ||
    models[0]
  );
}
