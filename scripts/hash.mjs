import fs from "node:fs";
import { createHash } from "node:crypto";
fs.writeFileSync(
  "release/SHA256SUMS.txt",
  fs
    .readdirSync("release")
    .filter(
      (x) =>
        x === "Creator-Studio-Portable.zip" ||
        x.endsWith(
          " " +
            JSON.parse(fs.readFileSync("package.json", "utf8")).version +
            ".exe",
        ),
    )
    .map(
      (x) =>
        createHash("sha256")
          .update(fs.readFileSync("release/" + x))
          .digest("hex") +
        "  " +
        x,
    )
    .join("\n"),
);
