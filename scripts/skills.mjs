import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// Use the original files directly. No text conversion or execution.
export function packageSkills(out, skills) {
  const cwd = "content/skills";
  const files = skills.flatMap(({ id, resources }) => [
    id + "/SKILL.md",
    ...resources.map((r) => id + "/" + r.name),
  ]);
  if (new Set(files).size !== 21 || files.length !== 21)
    throw Error("Skill file count");
  const target = path.resolve(out, "Creator-Studio-Skills.zip");
  fs.rmSync(target, { force: true });
  if (process.platform === "win32")
    execFileSync("tar.exe", ["-a", "-cf", target, ...files], { cwd });
  else execFileSync("zip", ["-Xq", target, ...files], { cwd });
}
