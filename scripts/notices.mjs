import fs from "node:fs";
import path from "node:path";
const seen = new Set(),
  texts = [];
function collect(name, base = process.cwd()) {
  let dir = path.join(base, "node_modules", name);
  if (!fs.existsSync(dir)) dir = path.join("node_modules", name);
  dir = path.resolve(dir);
  if (seen.has(dir)) return;
  seen.add(dir);
  const pkg = JSON.parse(
    fs.readFileSync(path.join(dir, "package.json"), "utf8"),
  );
  const file = fs
    .readdirSync(dir)
    .find((f) => /^licen[cs]e(\.md|\.txt)?$/i.test(f));
  texts.push(
    [
      name + " " + pkg.version,
      pkg.license,
      file
        ? fs.readFileSync(path.join(dir, file), "utf8")
        : "https://www.npmjs.com/package/" + name,
    ].join("\n"),
  );
  for (const dep of Object.keys(pkg.dependencies || {})) collect(dep, dir);
}
for (const dep of [
  "@fontsource-variable/inter",
  "react",
  "react-dom",
  "lucide-react",
  "react-markdown",
  "remark-gfm",
  "jose",
  "openai",
  "zod",
])
  collect(dep);
fs.writeFileSync(
  "THIRD_PARTY_NOTICES.txt",
  texts.sort().join("\n\n-------------------\n\n"),
);
