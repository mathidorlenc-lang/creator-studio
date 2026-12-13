import { bundle, image } from "./schema.ts";

export const maxProjectBytes = 480_000_000;
export function checkImage(value: unknown) {
  const src = image.parse(value);
  const data = src.slice(src.indexOf(",") + 1);
  if (data.length % 4 || data.endsWith("===")) throw Error("base64");
  const raw = atob(data);
  if (raw.length > 8_000_000) throw Error("size");
  const bytes = (at: number, length: number, little = false) => {
    if (at < 0 || at + length > raw.length) throw Error("truncated");
    let value = 0;
    for (let i = 0; i < length; i++)
      value = value * 256 + raw.charCodeAt(at + (little ? length - 1 - i : i));
    return value;
  };
  let w = 0,
    h = 0;
  if (src.startsWith("data:image/png;")) {
    if (
      raw.length < 45 ||
      raw.slice(12, 16) !== "IHDR" ||
      raw.slice(-8, -4) !== "IEND"
    )
      throw Error("PNG");
    w = bytes(16, 4);
    h = bytes(20, 4);
  } else if (src.startsWith("data:image/jpeg;")) {
    for (let p = 2; p < raw.length;) {
      if (bytes(p++, 1) !== 255) break;
      while (bytes(p, 1) === 255) p++;
      const marker = bytes(p++, 1),
        length = bytes(p, 2);
      if (length < 2 || p + length > raw.length || marker === 218) break;
      if ([192, 193, 194].includes(marker)) {
        h = bytes(p + 3, 2);
        w = bytes(p + 5, 2);
        break;
      }
      p += length;
    }
  } else {
    if (
      raw.slice(0, 4) !== "RIFF" ||
      raw.slice(8, 12) !== "WEBP" ||
      bytes(4, 4, true) + 8 !== raw.length
    )
      throw Error("WebP");
    const kind = raw.slice(12, 16);
    if (kind === "VP8X") {
      w = 1 + bytes(24, 3, true);
      h = 1 + bytes(27, 3, true);
    }
    if (kind === "VP8L") {
      const size = bytes(21, 4, true);
      w = 1 + (size & 16383);
      h = 1 + ((size >>> 14) & 16383);
    }
    if (kind === "VP8 ") {
      w = bytes(26, 2, true) & 16383;
      h = bytes(28, 2, true) & 16383;
    }
  }
  if (!w || !h || w > 16384 || h > 16384 || w * h > 40000000)
    throw Error("dimensions");
  return src;
}

export function importProject(text: string) {
  if (text.length > maxProjectBytes) throw Error("size");
  // Bound structure before JSON.parse, independently of base64 and long text.
  let depth = 0,
    quoted = false,
    escaped = false,
    entries = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') quoted = false;
      continue;
    }
    if (c === '"') quoted = true;
    else if (c === "[" || c === "{") {
      if (++depth > 24) throw Error("depth");
    } else if (c === "]" || c === "}") depth--;
    else if (c === "," && ++entries > 200000) throw Error("entries");
  }
  const value = bundle.parse(JSON.parse(text));
  const keys = [
    value.project.id,
    ...value.project.items.map((x) => x.id),
    ...value.chats.map((x) => x.id),
  ];
  if (new Set(keys).size !== keys.length) throw Error("duplicates");
  for (const i of value.project.items) {
    delete i.asset;
    if (i.src) checkImage(i.src);
  }
  return value;
}
