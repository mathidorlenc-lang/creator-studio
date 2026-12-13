import fs from "node:fs";
import { state } from "./schema.ts";
export function atomic(path: string, value: string | Buffer) {
  const temp = path + "." + crypto.randomUUID() + ".tmp";
  try {
    fs.writeFileSync(temp, value, { mode: 0o600, flush: true, flag: "wx" });
    fs.renameSync(temp, path);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}
export function migrate(raw: unknown) {
  return state.parse(raw);
}
