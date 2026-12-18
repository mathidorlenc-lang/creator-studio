import { packageSkills } from "./skills.mjs";
import { publicLinks } from "../src/public.ts";
import fs from "node:fs";
import { build } from "vite";
import { catalog } from "../src/content.ts";
const cat = catalog("content");
const brand = JSON.parse(fs.readFileSync("content/brand.json", "utf8"));
const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const outDir = process.argv.includes("--verify-links")
  ? ".build/links-web"
  : "web-dist";
const links = publicLinks(brand, version, process.env.GITHUB_REPOSITORY);
await build({
  base: "./",
  build: { outDir },
  plugins: [
    {
      name: "static",
      transformIndexHtml(html) {
        return {
          html: html
            .replace(
              "img-src data:; media-src data:;",
              "connect-src 'self'; img-src 'self' data:; media-src 'self' data:;",
            )
            .replace(
              "<title>Creator Studio</title>",
              "<title>" + brand.name.replace(/[<>&]/g, "") + "</title>",
            ),
          tags: Object.entries({
            "og:title": brand.name,
            "og:description": brand.description,
            "og:type": "website",
            description: brand.description,
            "twitter:card": "summary",
          }).map(([name, content]) => ({
            tag: "meta",
            attrs: {
              [name.startsWith("og:") ? "property" : "name"]: name,
              content,
            },
          })),
        };
      },
    },
  ],
});
for (const key of Object.keys(cat.media)) {
  const dest = outDir + "/media/" + key;
  fs.mkdirSync(dest.slice(0, dest.lastIndexOf("/")), { recursive: true });
  fs.copyFileSync("content/media/" + key, dest);
  cat.media[key] =
    "./media/" + key.split("/").map(encodeURIComponent).join("/");
}
fs.writeFileSync(
  outDir + "/catalog.json",
  JSON.stringify({ cat, brand: brand.name, version, links }),
);
fs.writeFileSync(outDir + "/.nojekyll", "");
fs.copyFileSync("content/RIGHTS.md", outDir + "/RIGHTS.txt");
packageSkills(outDir, cat.skills);
fs.copyFileSync("THIRD_PARTY_NOTICES.txt", outDir + "/THIRD_PARTY_NOTICES.txt");

fs.copyFileSync("LICENSE", outDir + "/LICENSE.txt");
