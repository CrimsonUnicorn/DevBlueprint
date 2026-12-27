import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import next from "next";

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve();
    });
  });
  return "http://127.0.0.1:" + server.address().port;
}

export async function startFixtureWorkspace({ email: allowedEmail } = {}) {
  if (!process.env.DATABASE_URL?.startsWith("postgresql://postgres:") ||
      new URL(process.env.DATABASE_URL).hostname !== "127.0.0.1") {
    throw new Error("Use the disposable database runner");
  }

  const password = randomUUID();
  const users = new Map();
  const auth = createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    const token = req.headers.authorization?.split(" ")[1];
    res.setHeader("Content-Type", "application/json");
    if (path === "/auth/v1/token") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      let input;
      try { input = JSON.parse(raw); }
      catch { res.writeHead(400); return res.end("{}"); }
      if (input?.password === password && typeof input.email === "string" && (!allowedEmail || input.email === allowedEmail)) {
        const user = { id: input.email, email: input.email, role: "authenticated" };
        const access = randomUUID();
        users.set(access, user);
        return res.end(JSON.stringify({
          user, access_token: access, refresh_token: randomUUID(), expires_in: 3600,
          token_type: "bearer",
        }));
      }
    }
    if (path === "/auth/v1/user" && users.has(token)) return res.end(JSON.stringify(users.get(token)));
    if (path === "/auth/v1/logout") {
      users.delete(token);
      res.writeHead(204);
      return res.end();
    }
    res.writeHead(401);
    return res.end(JSON.stringify({ message: "Invalid session" }));
  });

  const app = next({ dev: false });
  const server = createServer(app.getRequestHandler());
  async function close() {
    server.close();
    auth.close();
    await app.close();
  }

  try {
    process.env.SUPABASE_URL = await listen(auth);
    process.env.SUPABASE_PUBLISHABLE_KEY = randomUUID();
    const origin = await listen(server);
    process.env.APP_ORIGIN = origin;
    process.env.DEVBLUEPRINT_GENERATION_STUB = "1";
    await app.prepare();
    return { origin, password, close };
  } catch (error) {
    await close();
    throw error;
  }
}
