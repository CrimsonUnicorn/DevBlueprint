import { once } from "node:events";
import { startFixtureWorkspace } from "./fixture-workspace.mjs";

const email = "demo@example.invalid";
const workspace = await startFixtureWorkspace({ email });
const shutdown = new AbortController();
process.once("SIGINT", () => shutdown.abort());
process.once("SIGTERM", () => shutdown.abort());

console.log(`Workspace: ${workspace.origin}/projects`);
console.log(`Email: ${email}`);
console.log(`Temporary password: ${workspace.password}`);
console.log("Press Ctrl-C to stop the local demo and remove its disposable database.");

try {
  await once(shutdown.signal, "abort");
} finally {
  await workspace.close();
}
