import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const root = path.resolve("web-dist");
const types = {
  ".svg": "image/svg+xml",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".zip": "application/zip",
  ".txt": "text/plain",
};
http
  .createServer((req, res) => {
    try {
      if (
        req.headers.host !== "127.0.0.1:4183" ||
        !["GET", "HEAD"].includes(req.method)
      )
        throw Error();
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-Frame-Options", "DENY");
      let url = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      if (url === "/") url = "/index.html";
      const files = {
        "/setup.exe": `release/Creator Studio Setup ${version}.exe`,
        "/windows.zip": "release/Creator-Studio-Portable.zip",
        "/source.zip": "web-preview/source.zip",
        "/SHA256SUMS.txt": "release/SHA256SUMS.txt",
      };
      if (url === "/catalog.json") {
        const payload = JSON.parse(
          fs.readFileSync(path.join(root, "catalog.json"), "utf8"),
        );
        const available = (key) => fs.existsSync(files[key]);
        if (!payload.links.repository && available("/source.zip"))
          payload.links.source = "./source.zip";
        if (
          !payload.links.windows &&
          ["/setup.exe", "/windows.zip", "/SHA256SUMS.txt"].every(available)
        )
          Object.assign(payload.links, {
            windows: "./setup.exe",
            portable: "./windows.zip",
            checksums: "./SHA256SUMS.txt",
          });
        res.writeHead(200, {
          "Content-Type": types[".json"],
          "Cache-Control": "no-store",
        });
        return res.end(JSON.stringify(payload));
      }
      const file = Object.hasOwn(files, url)
        ? files[url]
        : path.resolve(root, "." + url);
      if (!Object.hasOwn(files, url) && !file.startsWith(root + path.sep))
        throw Error();
      if (
        !Object.hasOwn(files, url) &&
        !fs.realpathSync(file).startsWith(fs.realpathSync(root) + path.sep)
      )
        throw Error();
      const stat = fs.lstatSync(file);
      if (!stat.isFile()) throw Error();
      res.writeHead(200, {
        ...(url === "/setup.exe"
          ? {
              "Content-Disposition": `attachment; filename="Creator Studio Setup ${version}.exe"`,
            }
          : {}),
        "Content-Type": types[path.extname(file)] || "application/octet-stream",
        "Content-Length": stat.size,
        "Cache-Control": "no-store",
      });
      fs.createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(4183, "127.0.0.1", () => console.log("http://127.0.0.1:4183/"));
