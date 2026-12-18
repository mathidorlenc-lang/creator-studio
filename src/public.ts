import type brand from "../content/brand.json";
export function publicLinks(config: typeof brand, version: string, slug = "") {
  const repository = (
    config.repository ||
    (slug && "https://github.com/" + slug)
  ).replace(/\/$/, "");
  if (
    repository &&
    !/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/.test(repository)
  )
    throw Error("Invalid repository");
  const path = (suffix: string) => repository && repository + suffix;
  const issues = (config.issues || path("/issues")).replace(/\/$/, "");
  const releases = (config.releases || path("/releases")).replace(/\/$/, "");
  const asset = (file: string) =>
    releases && releases + "/download/v" + version + "/" + file;
  const links = {
    repository,
    site: config.site,
    issues,
    releases,
    discussions: config.discussions,
    contribute: config.contribute || path("/blob/HEAD/CONTRIBUTING.md"),
    bug: issues && issues + "/new?template=bug.md",
    feature: issues && issues + "/new?template=feature.md",
    windows: config.releaseReady
      ? config.windows ||
        config.portable ||
        asset("Creator-Studio-Portable.zip")
      : "",
    portable: config.releaseReady
      ? config.portable || asset("Creator-Studio-Portable.zip")
      : "",
    checksums: config.releaseReady
      ? config.checksums || asset("SHA256SUMS.txt")
      : "",
  };
  for (const [key, value] of Object.entries(links)) {
    if (!value) continue;
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.hash ||
      (!["bug", "feature"].includes(key) && url.search) ||
      !url.hostname.includes(".") ||
      /^(?:[\d.]+|.*\.local)$/.test(url.hostname) ||
      (!["site", "windows", "portable", "checksums"].includes(key) &&
        url.hostname !== "github.com") ||
      (key === "repository" && url.href !== value)
    )
      throw Error("Invalid public link: " + key);
  }
  if (
    [links.windows, links.portable, links.checksums].filter(Boolean).length % 3
  )
    throw Error("Incomplete release");
  return links;
}
