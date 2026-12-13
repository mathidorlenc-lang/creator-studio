import { catalog } from "../src/content.ts";
import { compose } from "../src/context.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { generateKeyPair, SignJWT, exportJWK } from "jose";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pathToFileURL } from "node:url";
test("OAuth loopback, signatures, scopes, account and Responses using local fixtures", async (t) => {
  let sent = "";
  let fixture = "OK";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "studio-auth-"));
  const outfile = path.join(dir, "auth.cjs");
  const real = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = real;
    fs.rmSync(outfile, { force: true });
    fs.rmSync(path.join(dir, "session.bin"), { force: true });
    fs.rmdirSync(dir);
  });
  await build({
    entryPoints: ["src/auth.ts"],
    outfile,
    bundle: true,
    platform: "node",
    plugins: [
      {
        name: "fixture",
        setup(b) {
          b.onResolve({ filter: /^electron$/ }, () => ({
            path: "test",
            namespace: "mock",
          }));
          b.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
            contents: "module.exports=globalThis.fixture",
          }));
        },
      },
    ],
  });
  let params: URLSearchParams;
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const key = await exportJWK(publicKey);
  globalThis.fixture = {
    app: { getPath: () => dir, getName: () => "Studio" },
    safeStorage: {
      isEncryptionAvailable: () => true,
      encryptString: (s: string) => Buffer.from(s),
      decryptString: (b: Buffer) => b.toString(),
    },
    shell: {
      openExternal: async (url: string) => {
        params = new URL(url).searchParams;
        const redirect = params.get("redirect_uri")!;
        assert.equal(new URL(redirect).hostname, "127.0.0.1");
        assert.equal((await real(redirect + "?state=bad")).status, 400);
        await real(
          redirect + "?client_id=client&code=test&state=" + params.get("state"),
        ).catch(() => {});
      },
    },
  };
  let revoked = 0,
    refreshed = 0;
  let mode = "denied",
    count = 0;
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    if (endpoint.endsWith("jwks.json"))
      return Response.json({ keys: [{ ...key, kid: "1" }] });
    if (endpoint === "https://auth.openai.com/api/accounts/oauth/revoke") {
      const form = options!.body as URLSearchParams;
      assert.equal(
        form.get("token"),
        revoked === 0 ? "mock-rotated" : "mock-refresh",
      );
      assert.equal(form.get("client_id"), "client");
      assert.equal(options?.redirect, "error");
      revoked++;
      return new Response(null, { status: mode === "refused" ? 400 : 200 });
    }
    if (endpoint.endsWith("/oauth/token")) {
      const form = options!.body as URLSearchParams;
      if (form.get("grant_type") === "refresh_token") {
        assert.equal(form.get("refresh_token"), "mock-refresh");
        assert.equal(form.get("client_id"), "client");
        refreshed++;
        return Response.json({
          access_token: "fixture",
          refresh_token: "mock-rotated",
          expires_in: 3600,
        });
      }
      assert.equal(
        createHash("sha256")
          .update(form.get("code_verifier")!)
          .digest("base64url"),
        params.get("code_challenge"),
      );
      const id_token = await new SignJWT({
        nonce: mode === "bad" ? "invalid" : params.get("nonce"),
        email: "test@example.invalid",
      })
        .setProtectedHeader({ alg: "RS256", kid: "1" })
        .setSubject(mode === "other" ? "other" : "test")
        .setIssuer("https://auth.openai.com")
        .setAudience("client")
        .setExpirationTime("5m")
        .sign(privateKey);
      return Response.json({
        id_token,
        access_token: "fixture",
        refresh_token: "mock-refresh",
        scope:
          mode === "denied"
            ? "openid"
            : "openid resource.invoke chatgpt.tokens.use.direct",
        expires_in: 3600,
      });
    }
    if (mode === "network") throw TypeError("fetch failed");
    if (endpoint.endsWith("/models")) {
      count++;
      return Response.json({
        models: [
          { slug: "public", visibility: "list", input_modalities: ["image"] },
          { slug: "hidden" },
        ],
      });
    }
    assert.equal(endpoint, "https://api.openai.com/v1/responses");
    if (mode === "quota")
      return Response.json({ error: { message: "limit" } }, { status: 429 });
    const body = JSON.parse(String(options!.body));
    sent = body.instructions;
    assert.equal(body.store, false);
    assert.equal(body.stream, true);
    assert.ok(!body.tools);
    return new Response(
      [
        ...fixture
          .match(/[\s\S]{1,61}/g)!
          .map((delta) => ({ type: "response.output_text.delta", delta })),
        { type: "response.completed" },
      ]
        .map(
          (e) => "event: " + e.type + "\ndata: " + JSON.stringify(e) + "\n\n",
        )
        .join(""),
      { headers: { "content-type": "text/event-stream" } },
    );
  };
  const { account, generate } = await import(pathToFileURL(outfile).href);
  assert.equal((await account("status")).status, "offline");
  assert.equal((await account("login")).status, "denied");
  assert.equal(count, 0);
  assert.equal((await account("status")).status, "offline");
  mode = "bad";
  assert.equal((await account("login")).status, "denied");
  mode = "ok";
  const a = await account("login");
  assert.equal(a.status, "online");
  assert.equal(a.models.length, 1);
  assert.equal(a.models[0].vision, true);
  assert.ok(!JSON.stringify(a).includes("fixture"));
  const input = {
    model: "public",
    instructions: "test",
    history: [],
    text: "Hello",
    images: [],
  };
  let output = "";
  assert.equal(await generate(input, (s: string) => (output += s)), "");
  assert.equal(output, "OK");
  const cat = catalog("content");
  for (const [draft, n] of [
    ["Créer un personnage Prism Glass", 1],
    ["Préparer une scène de dialogue", 0],
    ["Créer un plan POV", 1],
    ["Animation avec deux personnages", 2],
    ["Animation avec plusieurs mouvements dans Flow", 2],
    ["Corriger une incohérence visuelle", 1],
    ["Seedance 2.5 multi-reference shot", 2],
  ] as const) {
    const q = compose(cat, {
      draft,
      name: "",
      id: "",
      project: "",
      focus: "",
      messages: [],
      skills: [],
      photos: [],
    });
    sent = "";
    assert.equal(await generate({ ...input, ...q }, () => {}), "");
    const skill = cat.skills[n];
    assert.ok(sent.includes(skill.body), draft);
    for (const r of skill.resources.filter((r) => r.name.endsWith(".md")))
      assert.ok(sent.includes(r.body), draft + " " + r.name);
    if (n === 1)
      assert.ok(
        sent.includes("Vertical 9:16.") &&
          sent.includes("120 à 180") &&
          sent.includes("No text, no subtitles, no watermark."),
      );
    if (n === 2)
      assert.ok(
        sent.includes("hors du bloc") &&
          sent.includes("seconde locale précise"),
      );
    if (/Flow|Seedance/.test(draft))
      assert.ok(sent.includes(cat.chapters[3].advanced));
  }
  for (const [i, file] of [
    "exemples.md",
    "exemples.md",
    "modeles.md",
  ].entries()) {
    fixture = cat.skills[i].resources.find((r) =>
      r.name.endsWith("/" + file),
    )!.body;
    let actual = "";
    assert.equal(await generate(input, (part: string) => (actual += part)), "");
    assert.equal(actual, fixture);
    if (i === 0) {
      assert.ok(
        actual.includes("Scénario validé") &&
          actual.includes("Nora") &&
          actual.includes("Malo"),
      );
      continue;
    }
    const [head, block] = actual.split(/\x60{3}(?:text)?/);
    if (i === 1) {
      assert.match(head, /Références à joindre/);
      assert.match(
        block.trim(),
        /^Vertical 9:16\.[\s\S]+No text, no subtitles, no watermark\.$/,
      );
      assert.ok(block.trim().split(/\s+/).length >= 120);
      assert.ok(block.includes("frame left") && block.includes("frame right"));
    } else {
      assert.match(head, /Réglages Grok Imagine[\s\S]*Images à fournir/);
      assert.doesNotMatch(block, /Réglages|Images à fournir/);
      for (const word of [
        "0.6–2.3",
        "2.9–4.9",
        "Only Lina",
        "Only Sami",
        "mouth closed",
        "lip sync",
        "room tone",
      ])
        assert.ok(block.includes(word));
    }
  }
  mode = "other";
  assert.equal((await account("login")).status, "denied");
  mode = "ok";
  const record = path.join(dir, "session.bin");
  const prior = JSON.parse(fs.readFileSync(record, "utf8"));
  assert.equal(prior.sub, "test");
  fs.writeFileSync(record, JSON.stringify({ ...prior, expires: 0 }));
  assert.equal((await account("status")).status, "online");
  assert.equal(refreshed, 1);
  mode = "quota";
  assert.equal(await generate(input, () => {}), "quota");
  mode = "network";
  assert.equal((await account("status")).status, "network");
  assert.equal((await account("logout")).status, "offline");
  assert.equal((await account("status")).status, "offline");
  assert.equal(revoked, 1);
  const local = JSON.parse(
    fs.readFileSync(path.join(dir, "session.bin"), "utf8"),
  );
  assert.deepEqual(Object.keys(local).sort(), ["client", "host", "sub"]);
  mode = "ok";
  assert.equal((await account("login")).status, "online");
  mode = "refused";
  assert.equal((await account("logout")).status, "revocationUnknown");
  assert.equal((await account("status")).status, "offline");
});
