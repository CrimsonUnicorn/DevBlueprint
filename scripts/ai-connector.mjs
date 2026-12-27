import { createServer } from "node:http";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { personalModels } from "../src/modules/generation/connections.ts";

const host = new URL(process.argv[2] ?? "https://devblueprint.onrender.com");
if (host.protocol !== "https:" && host.hostname !== "localhost" && host.hostname !== "127.0.0.1")
  throw new Error("Use the HTTPS DevBlueprint origin.");
const local = "http://127.0.0.1:43781";
let pairing = randomBytes(24).toString("hex");
const connections = new Map();
const used = new Map();
let owner;

async function upstream(url, key, provider, body, signal) {
  const headers = provider === "gemini" ? { "x-goog-api-key": key } : { Authorization: `Bearer ${key}` };
  const response = await fetch(url, {
    headers: { ...headers, "Content-Type": "application/json" }, redirect: "error", signal,
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
  });
  if (response.status === 401 || response.status === 403) throw new Error("The provider rejected the key or model access.");
  if (response.status === 429) throw new Error("The provider quota or rate limit was reached.");
  if (!response.ok) throw new Error("The provider request failed.");
  return response.json();
}

const google = "https://generativelanguage.googleapis.com/v1beta/models";
const openai = "https://api.openai.com/v1";

async function listModels(provider, key) {
  const available = new Set();
  const signal = AbortSignal.timeout(12_000);
  if (provider === "gemini") {
    let token;
    do {
      const url = new URL(google);
      if (token) url.searchParams.set("pageToken", token);
      const page = await upstream(url, key, provider, null, signal);
      for (const model of page.models ?? [])
        if (model.supportedGenerationMethods?.includes("generateContent"))
          available.add(model.name.replace(/^models\//, ""));
      token = page.nextPageToken;
    } while (token);
  } else {
    const result = await upstream(openai + "/models", key, provider, null, signal);
    for (const model of result.data ?? []) available.add(model.id);
  }
  return personalModels[provider].filter(model => available.has(model));
}

async function generate(connection, model, payload, signal) {
  const { provider, key } = connection;
  const input = JSON.stringify(payload.input);
  if (provider === "gemini") {
    const resource = `models/${model}`;
    const root = `${google}/${model}`;
    const body = {
      systemInstruction: { parts: [{ text: payload.instruction }] },
      contents: [{ role: "user", parts: [{ text: input }] }],
      generationConfig: { responseMimeType: "application/json", responseJsonSchema: payload.schema, maxOutputTokens: 4000 },
    };
    const count = await upstream(root + ":countTokens", key, provider, { generateContentRequest: { model: resource, ...body } }, signal);
    if (!Number.isInteger(count.totalTokens) || count.totalTokens > 8000) throw new Error("The project input exceeds the generation limit.");
    const result = await upstream(root + ":generateContent", key, provider, body, signal);
    const candidate = result.candidates?.[0];
    if (candidate?.finishReason !== "STOP") throw new Error("Gemini did not return a complete draft.");
    return JSON.parse(candidate.content.parts.filter(part => !part.thought).map(part => part.text ?? "").join(""));
  }
  // A byte limit conservatively bounds plain-text input before making a paid request.
  if (Buffer.byteLength(JSON.stringify(payload)) > 8000) throw new Error("Shorten the project input before generating.");
  const result = await upstream(openai + "/responses", key, provider, {
    model, instructions: payload.instruction, input, store: false, max_output_tokens: 4000,
    text: { format: { type: "json_schema", name: "blueprint", strict: true,
      schema: { type: "object", properties: { draft: payload.schema }, required: ["draft"], additionalProperties: false },
    } },
  }, signal);
  const parts = (result.output ?? []).filter(item => item.type === "message").flatMap(item => item.content ?? []);
  if (result.status !== "completed" || parts.some(part => part.type === "refusal"))
    throw new Error("OpenAI did not return a complete draft.");
  return JSON.parse(parts.filter(part => part.type === "output_text").map(part => part.text).join("")).draft;
}

const known = error => error instanceof SyntaxError ? "The provider returned invalid data."
  : error.name === "TimeoutError" ? "The connection timed out." : error.message;
function page(res, message = "") {
  const safe = message.replace(/[&<>"']/g, "");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Security-Policy", "default-src 'none'; form-action 'self'; frame-ancestors 'none'");
  res.end(`<!doctype html><html lang="en"><title>DevBlueprint Connect AI</title><h1>Connect AI locally</h1><p>${safe}</p>
  <p>Enter a provider key here. The connector keeps it in memory until it closes.</p>
  <form method="post" action="/connect"><label>Provider <select name="provider"><option value="gemini">Gemini</option><option value="openai">OpenAI</option></select></label>
  <label>API key <input name="key" type="password" autocomplete="off" required maxlength="512"></label>
  <button>Connect</button></form>
  <p>Pairing code for DevBlueprint Settings</p><code>${pairing}</code></html>`);
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  res.setHeader("Cache-Control", "no-store");
  const reply = (status, data) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  try {
    if (req.headers.host !== new URL(local).host) return reply(403, { error: "Invalid connector host." });
    if (req.method === "GET" && req.url === "/") return page(res);
    if (origin === host.origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Private-Network", "true");
      if (req.method === "OPTIONS") return reply(204, null);
    }
    if (req.method !== "POST") return reply(405, { error: "Unsupported request." });
    const localForm = req.url === "/connect" && origin === local;
    if (!localForm && (origin !== host.origin || req.headers.authorization !== `Bearer ${pairing}`))
      return reply(403, { error: "Pair this device in DevBlueprint Settings." });
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (Buffer.byteLength(raw) > 256 * 1024) return reply(413, { error: "Request too large." });
    }
    if (localForm) {
      const fields = new URLSearchParams(raw);
      const provider = fields.get("provider");
      const key = fields.get("key")?.trim();
      if (!Object.hasOwn(personalModels, provider ?? "") || !key || key.length > 512)
        return page(res, "Choose a provider and enter a valid key.");
      try {
        const models = await listModels(provider, key);
        if (!models.length) return page(res, "No supported models were available for this key.");
        connections.set(provider, { id: randomUUID(), provider, key, models });
        pairing = randomBytes(24).toString("hex");
        return page(res, "Connected. Copy the pairing code into DevBlueprint Settings.");
      } catch (error) { return page(res, known(error)); }
    }
    if (req.url === "/status") return reply(200, {
      connections: [...connections.values()].map(({ id, provider, models }) => ({ id, provider, models })),
    });
    if (req.url === "/disconnect") {
      connections.clear();
      pairing = randomBytes(24).toString("hex");
      owner = undefined;
      return reply(200, {});
    }
    if (req.url !== "/generate") return reply(404, { error: "Unknown endpoint." });
    const { permit, payload } = JSON.parse(raw);
    const signal = AbortSignal.timeout(30_000);
    const verification = await fetch(new URL("/api/connections/verify", host), {
      method: "POST", headers: { Authorization: `Bearer ${permit}` }, redirect: "error", signal,
    });
    if (!verification.ok) return reply(403, { error: "The generation permit expired. Try again." });
    const claims = await verification.json();
    const connection = connections.get(claims.provider);
    const digest = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
    if ((owner && owner !== claims.owner) || digest !== claims.digest || connection?.id !== claims.connection
        || !connection.models.includes(claims.model))
      return reply(409, { error: "The account or connection changed. Reconnect before generating." });
    for (const [nonce, expiry] of used) if (expiry <= Date.now()) used.delete(nonce);
    if (used.has(claims.nonce)) return reply(409, { error: "This generation request was already used." });
    used.set(claims.nonce, claims.expires);
    owner = claims.owner;
    return reply(200, { output: await generate(connection, claims.model, payload, signal) });
  } catch (error) {
    // Return known guidance only. Never relay transport details or key material.
    const message = known(error);
    const safe = /^(The provider|The connection|The project|Shorten the|Gemini did|OpenAI did)/.test(message);
    return reply(502, { error: safe ? message : "The personal connection request failed." });
  }
});
server.listen(43781, "127.0.0.1", () => console.log(`Open ${local} to connect your AI key.`));
