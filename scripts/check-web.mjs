import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
const server = spawn(process.execPath, ["scripts/preview.mjs"], {
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Preview unavailable");
    }),
    delay(10000, null, { ref: false }).then(() => {
      throw Error("Preview timeout");
    }),
  ]);
  for (const name of [
    "browser",
    "course",
    "director",
    "community",
    "links",
    "static",
  ]) {
    console.log(name);
    execFileSync(process.execPath, ["tests/" + name + ".mjs"], {
      stdio: "inherit",
    });
  }
} finally {
  server.kill();
}
