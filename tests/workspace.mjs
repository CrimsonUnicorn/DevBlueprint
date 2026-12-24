// Run via npm run test:browser against disposable Postgres and local Auth fixtures.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import next from "next";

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
    const input = JSON.parse(raw);
    if (input.password === password) {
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
  res.end(JSON.stringify({ message: "Invalid session" }));
});

async function listen(server) {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  return "http://127.0.0.1:" + server.address().port;
}

const app = next({ dev: false });
const server = createServer(app.getRequestHandler());
let browser;
try {
  process.env.SUPABASE_URL = await listen(auth);
  process.env.SUPABASE_PUBLISHABLE_KEY = randomUUID();
  const origin = await listen(server);
  process.env.APP_ORIGIN = origin;
  await app.prepare();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const context = await browser.newContext();
  const page = await context.newPage();
  context.setDefaultTimeout(8000);
  const api = page.request;
  const endpoint = origin + "/api/projects";
  const post = (data, source = origin) => api.post(endpoint, { data, headers: { origin: source } });
  expect((await api.get(endpoint)).status()).toBe(401);
  await page.goto(origin + "/projects");
  const login = async email => {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Your projects")).toBeVisible();
  };
  await login("first@example.invalid");
  expect((await post({ name: "Test", idea: " " })).status()).toBe(422);
  expect((await post({ name: "Test", idea: "A", ownerId: "other" })).status()).toBe(422);
  expect((await post({}, "https://other.invalid")).status()).toBe(403);
  await page.getByLabel("Name").fill("Books");
  await page.getByLabel("Idea").fill("Share books");
  await page.getByText("Create project").click();
  const save = page.getByText("Save and confirm goal");
  await expect(save).toBeVisible();
  const id = page.url().split("/").at(-2);
  const stale = await page.context().newPage();
  await stale.goto(page.url());
  await stale.getByLabel("Project name").fill("Local edit");
  await page.getByLabel("Project goal").fill("Share a reading list");
  await save.click();
  await page.getByText("Add sample questions").click();
  const first = page.getByLabel(/Who will/);
  await first.fill("Owners edit");
  await page.getByText("Save answer").first().click();
  await expect(page.getByText("answered", { exact: true })).toBeVisible();
  await page.getByText("Defer", { exact: true }).nth(1).click();
  await expect(page.getByText("Open question", { exact: true })).toBeVisible();
  await stale.getByText("Save and confirm goal").click();
  await expect(stale.getByText(/Another edit/)).toBeVisible();
  await expect(stale.getByLabel("Project name")).toHaveValue("Local edit");
  await stale.close();
  await page.getByText("DevBlueprint / Projects").click();
  await page.getByText("Books", { exact: true }).click();
  await expect(first).toHaveValue("Owners edit");
  await expect(page.getByText("Open question", { exact: true })).toBeVisible();
  await page.locator("summary").click();
  await expect(page.locator("pre")).toContainText("Owners edit");
  await expect(page.locator("pre")).not.toContainText("Which outcome");
  await page.getByText("Sign out").click();
  await expect(page.getByLabel("Email")).toBeVisible();
  expect((await api.get(endpoint)).status()).toBe(401);
  await login("second@example.invalid");
  expect((await (await api.get(endpoint)).json()).projects).toEqual([]);
  expect((await api.get(endpoint + "/" + id)).status()).toBe(404);
  expect((await api.patch(endpoint + "/" + id, { headers: { origin }, data: {} })).status()).toBe(404);
  console.log("Workspace isolation, conflict recovery, brief and questions passed");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
  auth.close();
  await app.close();
  process.exit(process.exitCode ?? 0);
}
