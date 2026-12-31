import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

export async function GET() {
  const archive = await readFile(join(process.cwd(), "evidence/demo/reading-list.zip"));
  return new Response(new Uint8Array(archive), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="reading-list.zip"',
    },
  });
}
