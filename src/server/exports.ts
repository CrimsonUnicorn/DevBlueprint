import { createHash } from "node:crypto";
import { strToU8, zipSync } from "fflate";
import { z } from "zod";
import { renderDocuments } from "../modules/exports/documents";
import { documentNames, exportItems } from "../modules/exports/items";
import type { projectStore } from "../modules/projects/store";
import { failure, json } from "./http";

type Store = ReturnType<typeof projectStore>;

const documentName = z.enum(documentNames);
const downloadRequest = z.strictObject({
  revision: z.int().positive(),
  item: z.enum(exportItems),
  digest: z.string().regex(/^[0-9a-f]{64}$/),
});

function digest(text: string) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

async function projectExport(store: Store, id: string) {
  const row = z.uuid().safeParse(id).success ? await store.read(id) : null;
  if (!row) return null;
  const { documents, blockers } = renderDocuments(row.blueprint);
  const entries = documentNames.map(item => ({ item, digest: digest(documents[item]) }));
  const zipDigest = digest(JSON.stringify(entries.map(({ item, digest }) => [item, digest])));
  return { revision: row.revision, documents, blockers, entries, zipDigest };
}

const notFound = () => failure(404, "NOT_FOUND", "Project unavailable.");

export async function listExports(store: Store, id: string) {
  const saved = await projectExport(store, id);
  if (!saved) return notFound();
  return json({
    revision: saved.revision,
    items: [...saved.entries, { item: "ZIP", digest: saved.zipDigest }],
    blockers: saved.blockers,
  });
}

export async function documentPreview(store: Store, id: string, requested: string | null) {
  const saved = await projectExport(store, id);
  if (!saved) return notFound();
  const item = documentName.parse(requested);
  const text = saved.documents[item];
  return json({
    revision: saved.revision, item, text, digest: digest(text),
    incomplete: saved.blockers.length > 0, blockers: saved.blockers,
  });
}

export async function downloadExport(store: Store, id: string, body: unknown) {
  const saved = await projectExport(store, id);
  if (!saved) return notFound();
  const { item, revision, digest: expected } = downloadRequest.parse(body);
  const actual = item === "ZIP" ? saved.zipDigest : digest(saved.documents[item]);
  if (revision !== saved.revision)
    return failure(409, "STALE_REVISION", "The project changed. Refresh exports and review the latest preview.");
  if (expected !== actual)
    return failure(409, "STALE_DIGEST", "The export changed. Refresh exports and review the latest preview.");
  if (saved.blockers.length)
    return failure(422, "REVIEW_REQUIRED", saved.blockers[0].message);

  const isZip = item === "ZIP";
  const content = isZip
    ? Uint8Array.from(zipSync(Object.fromEntries(documentNames.map(name => [name, strToU8(saved.documents[name])])),
      { mtime: new Date(2000, 0, 1) }))
    : saved.documents[item];
  return new Response(content, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": isZip ? "application/zip" : "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${isZip ? "DevBlueprint.zip" : item}"`,
      "X-Export-Item": item,
      "X-Export-Revision": String(revision),
      "X-Export-Digest": actual,
    },
  });
}
