import test from "node:test";
import assert from "node:assert/strict";
import { available, preferred } from "../src/models.ts";
import { failure } from "../src/schema.ts";
test("account catalog, lightweight default and explicit override", () => {
  const all = available([
    { visibility: "hidden", slug: "hidden" },
    { visibility: "list", slug: "other" },
    {
      visibility: "list",
      slug: "fixture-mini",
      supported_reasoning_levels: [{ effort: "low" }, "medium", "unknown"],
    },
  ]);
  assert.equal(all.length, 2);
  assert.equal(preferred(all, "").slug, "fixture-mini");
  assert.deepEqual(all[1].efforts, ["low", "medium"]);
  assert.equal(preferred(all, "other").slug, "other");
  assert.equal(preferred(all.slice(0, 1), "fixture-mini").slug, "other");
  assert.equal(preferred([], ""), undefined);
  assert.equal(
    preferred(
      available([
        { visibility: "list", slug: "test-astra" },
        { visibility: "list", slug: "test-luna" },
      ]),
      "",
    ).slug,
    "test-luna",
  );
  assert.equal(failure(404), "unavailable");
});
