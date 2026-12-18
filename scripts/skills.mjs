import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Use the original files directly. No text conversion or execution.
export function packageSkills(out, skills) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "creator-skills-"));
  const files = skills.flatMap(({ id, resources }) => [
    id + "/SKILL.md",
    ...resources.map((r) => id + "/" + r.name),
  ]);
  if (new Set(files).size !== 21 || files.length !== 21)
    throw Error("Skill file count");
  try {
    for (const name of files) {
      const dest = path.join(cwd, name);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join("content/skills", name), dest);
    }
    fs.copyFileSync("content/RIGHTS.md", path.join(cwd, "RIGHTS.md"));
    files.push("RIGHTS.md");
    const target = path.resolve(out, "Creator-Studio-Skills.zip");
    fs.rmSync(target, { force: true });
    if (process.platform === "win32")
      execFileSync("tar.exe", ["-a", "-cf", target, ...files], { cwd });
    else execFileSync("zip", ["-Xq", target, ...files], { cwd });
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}
