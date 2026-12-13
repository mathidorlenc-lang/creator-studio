import { packageSkills } from "./skills.mjs";
import { build } from "esbuild";
import { catalog } from "../src/content.ts";
packageSkills("dist", catalog("content").skills);
await build({
  entryPoints: ["src/main.ts", "src/preload.ts"],
  platform: "node",
  minifyWhitespace: true,
  bundle: true,
  external: ["electron"],
  outdir: "dist",
  outExtension: { ".js": ".cjs" },
  target: "node24",
});
