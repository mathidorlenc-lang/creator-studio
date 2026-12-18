import { checkImage } from "./imports.ts";
import { available } from "./models.ts";
import { app, safeStorage, shell } from "electron";
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import fs from "node:fs";
import { join } from "node:path";
import { createRemoteJWKSet, jwtVerify } from "jose";
import OpenAI from "openai";
import { allowed, failure, request, type Account } from "./schema.ts";
import { atomic } from "./storage.ts";
const issuer = "https://auth.openai.com",
  resource = "https://api.openai.com/v1";
const jwks = createRemoteJWKSet(new URL(issuer + "/.well-known/jwks.json"));
const rand = () => randomBytes(32).toString("base64url");
type Profile = {
  host: string;
  client?: string;
  sub?: string;
  email?: string;
  access?: string;
  refresh?: string;
  scope?: string;
  expires?: number;
};
const file = () => join(app.getPath("userData"), "session.bin");
function read(): Profile {
  if (fs.existsSync(file()) && !fs.lstatSync(file()).isFile())
    throw Error("vault");
  return fs.existsSync(file())
    ? JSON.parse(safeStorage.decryptString(fs.readFileSync(file())))
    : { host: "urn:uuid:" + crypto.randomUUID() };
}
function save(p: Profile) {
  if (!safeStorage.isEncryptionAvailable()) throw Error("vault");
  atomic(file(), safeStorage.encryptString(JSON.stringify(p)));
}
function callback(
  client_id: string,
  host: string,
  nonce: string,
  verifier: string,
) {
  const state = rand();
  return new Promise<{ code: string; client: string; redirect_uri: string }>(
    (resolve, reject) => {
      let redirect_uri = "";
      const server = createServer((req, res) => {
        if (
          !redirect_uri ||
          req.headers.host !== new URL(redirect_uri).host ||
          !req.url?.startsWith("/auth/callback?")
        ) {
          res.writeHead(400).end();
          return;
        }
        const url = new URL(req.url, redirect_uri);
        const q = url.searchParams;
        if (
          url.pathname != "/auth/callback" ||
          q.get("state") !== state ||
          ["state", "client_id", "code"].some((k) => q.getAll(k).length > 1) ||
          req.method !== "GET"
        ) {
          res.writeHead(400).end();
          return;
        }
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Referrer-Policy", "no-referrer");
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader(
          "Content-Security-Policy",
          "default-src 'none'; frame-ancestors 'none'",
        );
        res.end(
          "Return to the desktop application. Vous pouvez fermer cet onglet.",
        );
        finish();
        const client = q.get("client_id") || client_id,
          code = q.get("code");
        if (
          !code ||
          !client ||
          client.length > 512 ||
          q.has("error") ||
          client === "dynamic_agent_client" ||
          (client_id !== "dynamic_agent_client" && client !== client_id)
        )
          reject(Error("denied"));
        else resolve({ code, client, redirect_uri });
      });
      const finish = () => {
        clearTimeout(timer);
        server.close();
        server.closeAllConnections();
      };
      const fail = () => {
        finish();
        reject(Error("network"));
      };
      const timer = setTimeout(() => {
        finish();
        reject(Error("loginTimeout"));
      }, 180000);
      server.on("error", fail).listen(0, "127.0.0.1", () => {
        const addr = server.address();
        if (!addr || typeof addr === "string") return fail();
        redirect_uri = "http://127.0.0.1:" + addr.port + "/auth/callback";
        const query = new URLSearchParams({
          response_type: "code",
          client_id,
          ext_agent_host_id: host,
          redirect_uri,
          nonce,
          state,
          resource,
          scope:
            "openid profile email offline_access resource.invoke chatgpt.tokens.use.direct",
          code_challenge_method: "S256",
          code_challenge: createHash("sha256")
            .update(verifier)
            .digest("base64url"),
        });
        if (client_id === "dynamic_agent_client")
          query.set("agent_name_hint", app.getName());
        shell
          .openExternal(issuer + "/api/accounts/authorize?" + query)
          .catch(fail);
      });
    },
  );
}
async function token(p: Profile, form: Record<string, string>, nonce?: string) {
  const r = await fetch(issuer + "/api/accounts/oauth/token", {
    method: "POST",
    redirect: "error",
    body: new URLSearchParams({ ...form, resource, client_id: p.client! }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) {
    if (r.status === 400 && !nonce)
      save({ host: p.host, client: p.client, sub: p.sub });
    throw Error(r.status === 400 ? "expired" : failure(r.status));
  }
  const data = await r.json();
  if (
    data.refresh_token !== undefined &&
    (typeof data.refresh_token !== "string" || !data.refresh_token)
  )
    throw Error("denied");
  if (nonce || data.id_token) {
    const { payload } = await jwtVerify(data.id_token, jwks, {
      issuer,
      audience: p.client!,
      requiredClaims: ["exp", "sub"],
      algorithms: ["RS256"],
    });
    if ((nonce && nonce !== payload.nonce) || (p.sub && p.sub !== payload.sub))
      throw Error("denied");
    p.sub = payload.sub;
    p.email = typeof payload.email === "string" ? payload.email : p.email;
  }
  const scope = data.scope ?? (nonce ? "" : p.scope);
  if (
    typeof data.access_token !== "string" ||
    !data.access_token ||
    !Number.isFinite(data.expires_in) ||
    data.expires_in <= 0 ||
    typeof scope !== "string" ||
    !allowed(scope)
  )
    throw Error("denied");
  Object.assign(p, {
    access: data.access_token,
    refresh: data.refresh_token ?? (nonce ? undefined : p.refresh),
    expires: Date.now() + 1000 * data.expires_in,
    scope,
  });
  save(p);
}
async function ready(p: Profile) {
  if (!p.access) throw Error("offline");
  if (!allowed(p.scope || "")) throw Error("denied");
  if (!p.expires || p.expires < Date.now() + 15000) {
    if (!p.refresh) throw Error("expired");
    await token(p, { grant_type: "refresh_token", refresh_token: p.refresh });
    if (!allowed(p.scope || "")) throw Error("denied");
  }
}
const errorKey = (e: unknown) =>
  e instanceof OpenAI.APIError
    ? e.code === "context_length_exceeded" || e.status === 413
      ? "contextLimit"
      : failure(e.status)
    : e instanceof Error &&
        [
          "network",
          "loginTimeout",
          "denied",
          "offline",
          "expired",
          "vault",
          "quota",
          "service",
          "unsupported",
        ].includes(e.message)
      ? e.message
      : "network";
let busy = false,
  controller: AbortController | undefined;
export const stop = () => controller?.abort();
async function revoke(p: Profile) {
  if (!p.refresh) return !p.access;
  if (!p.client) return false;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 250 * 2 ** attempt));
    try {
      // OpenID discovery, pinned to the same issuer. Never follow redirects with credentials.
      const response = await fetch(issuer + "/api/accounts/oauth/revoke", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(4500),
        body: new URLSearchParams({
          client_id: p.client,
          token: p.refresh,
          token_type_hint: "refresh_token",
        }),
      });
      if (response.status === 200) return true;
      if (response.status < 500) return false;
    } catch {}
  }
  return false;
}
export async function account(action: string): Promise<Account> {
  if (busy) return { status: "busy", models: [] };
  busy = true;
  let email;
  try {
    if (action === "erase" || action === "logout") {
      let profile: Profile | undefined;
      try {
        profile = read();
      } catch {
        if (action !== "erase") throw Error("vault");
      }
      const confirmed = profile && (await revoke(profile));
      if (action === "erase" || !profile) fs.rmSync(file(), { force: true });
      else
        save({ host: profile.host, sub: profile.sub, client: profile.client });
      return {
        status: confirmed ? "offline" : "revocationUnknown",
        models: [],
      };
    }
    const p = read();
    if (action === "login") {
      save(p);
      const nonce = rand(),
        code_verifier = rand();
      const { client, redirect_uri, code } = await callback(
        p.client || "dynamic_agent_client",
        p.host,
        nonce,
        code_verifier,
      );
      if (!p.client) {
        p.client = client;
        save(p);
      }
      await token(
        p,
        { grant_type: "authorization_code", code, code_verifier, redirect_uri },
        nonce,
      );
    }
    email = p.email;
    await ready(p);
    const r = await fetch(resource + "/models", {
      headers: { Authorization: "Bearer " + p.access },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw Error(failure(r.status));
    const models = available((await r.json()).models);
    return { email, status: models.length ? "online" : "denied", models };
  } catch (e) {
    return { email, status: errorKey(e), models: [] };
  } finally {
    busy = false;
  }
}
export async function generate(raw: unknown, emit: (s: string) => void) {
  if (busy) return "busy";
  busy = true;
  controller = new AbortController();
  try {
    const q = request.parse(raw),
      p = read();
    await ready(p);
    q.images.forEach(checkImage);
    const api = new OpenAI({
      apiKey: p.access!,
      baseURL: resource,
      maxRetries: 0,
      timeout: 120000,
      organization: null,
      project: null,
      logLevel: "off",
      fetchOptions: { redirect: "error" },
    });
    const stream = await api.responses.create(
      {
        model: q.model,
        ...(q.effort ? { reasoning: { effort: q.effort } } : {}),
        instructions: q.instructions,
        store: false,
        stream: true,
        input: [
          ...q.history.map(({ role, content }) => ({ role, content })),
          {
            role: "user",
            content: [
              { type: "input_text", text: q.text },
              ...q.images.map((image_url) => ({
                type: "input_image" as const,
                image_url,
                detail: "auto" as const,
              })),
            ],
          },
        ],
      },
      { signal: controller.signal },
    );
    let size = 0;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        size += event.delta.length;
        if (size > 490000) return "stopped";
        emit(event.delta);
      }
      if (event.type === "response.completed") return size ? "" : "service";
      if (event.type === "response.incomplete") return "incomplete";
      if (
        event.type === "response.failed" &&
        String(event.response.error?.code) === "context_length_exceeded"
      )
        return "contextLimit";
      if (event.type === "response.failed")
        return /quota|rate_limit/.test(event.response.error?.code || "")
          ? "quota"
          : "service";
    }
    return controller.signal.aborted ? "stopped" : "service";
  } catch (e) {
    return controller.signal.aborted ? "stopped" : errorKey(e);
  } finally {
    busy = false;
    controller = undefined;
  }
}
