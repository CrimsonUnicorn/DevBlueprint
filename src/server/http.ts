import { z } from "zod";
import { session } from "./session";
import { database } from "./database";
import { projectStore } from "../modules/projects/store";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function failure(status: number, code: string, message: string) {
  return json({ error: { code, message, issues: [], requestId: crypto.randomUUID() } }, status);
}

export async function handle(request: Request, run: (body: unknown) => Promise<Response>) {
  try {
    if (request.method === "GET") return await run(null);
    if (!process.env.APP_ORIGIN || request.headers.get("origin") !== process.env.APP_ORIGIN)
      return failure(403, "ORIGIN", "Check your workspace address.");
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
      return failure(400, "FORMAT", "Expected JSON.");
    const reader = request.body?.getReader();
    if (!reader) return failure(400, "EMPTY", "Missing request body.");
    const decoder = new TextDecoder();
    let size = 0, raw = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 256 * 1024) {
        await reader.cancel();
        return failure(413, "SIZE", "Shorten your input and try again.");
      }
      raw += decoder.decode(value, { stream: true });
    }
    let body: unknown;
    try { body = JSON.parse(raw + decoder.decode()); }
    catch { return failure(400, "FORMAT", "Invalid JSON."); }
    return await run(body);
  } catch (error) {
    if (error instanceof z.ZodError)
      return failure(422, "INVALID", "Check required fields and input length.");
    return failure(503, "UNAVAILABLE", "Workspace unavailable. Please try again.");
  }
}

export function withProjects(request: Request,
  run: (store: ReturnType<typeof projectStore>, body: unknown, owner: string) => Promise<Response>) {
  return handle(request, async body => {
    const auth = await session();
    const { data, error } = await auth.getUser();
    if (error || !data.user) return failure(401, "SESSION", "Sign in to continue.");
    return run(projectStore(database(), data.user.id), body, data.user.id);
  });
}
