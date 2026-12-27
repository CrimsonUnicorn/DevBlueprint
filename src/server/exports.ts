import { createHash } from "node:crypto";
import { strToU8, zipSync } from "fflate";
import { z } from "zod";
import { renderDocuments } from "../modules/exports/documents";
import { documentNames, exportItems, type ExportConfirmation, type ExportStatus } from "../modules/exports/items";
import type { projectStore } from "../modules/projects/store";
import { failure, json } from "./http";

type Store = ReturnType<typeof projectStore>;

const documentName = z.enum(documentNames);
type SavedProject = NonNullable<Awaited<ReturnType<Store["read"]>>>;

const exportRequest = z.strictObject({
  revision: z.int().positive(),
  item: z.enum(exportItems),
  digest: z.string().regex(/^[0-9a-f]{64}$/),
});

function digest(text: string) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function renderProjectExport(row: SavedProject) {
  const { documents, blockers } = renderDocuments(row.blueprint);
  const entries = documentNames.map(item => ({ item, digest: digest(documents[item]) }));
  const zipDigest = digest(JSON.stringify(entries.map(({ item, digest }) => [item, digest])));
  return {
    revision: row.revision, documents, blockers, receipts: row.receipts,
    items: [...entries, { item: "ZIP" as const, digest: zipDigest }],
  };
}

type RenderedExport = ReturnType<typeof renderProjectExport>;

function exportStatuses({ items, receipts }: RenderedExport): ExportStatus[] {
  return items.map(entry => {
    const receipt = receipts[entry.item];
    return {
      ...entry,
      freshness: !receipt ? "never" : receipt.digest === entry.digest ? "current" : "outdated",
      exportedAt: receipt?.exportedAt ?? null,
    };
  });
}

async function projectExport(store: Store, id: string) {
  const row = z.uuid().safeParse(id).success ? await store.read(id) : null;
  return row ? renderProjectExport(row) : null;
}

const notFound = () => failure(404, "NOT_FOUND", "Project unavailable.");

export async function listExports(store: Store, id: string) {
  const saved = await projectExport(store, id);
  if (!saved) return notFound();
  return json({
    revision: saved.revision,
    items: exportStatuses(saved),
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

function validateExport(saved: RenderedExport, confirmation: ExportConfirmation) {
  if (confirmation.revision !== saved.revision)
    return failure(409, "STALE_REVISION", "The project changed. Refresh exports and review the latest preview.");
  if (confirmation.digest !== saved.items.find(entry => entry.item === confirmation.item)?.digest)
    return failure(409, "STALE_DIGEST", "The export changed. Refresh exports and review the latest preview.");
  if (saved.blockers.length)
    return failure(422, "REVIEW_REQUIRED", saved.blockers[0].message);
  return null;
}

export async function downloadExport(store: Store, id: string, body: unknown) {
  const saved = await projectExport(store, id);
  if (!saved) return notFound();
  const confirmation = exportRequest.parse(body);
  const invalid = validateExport(saved, confirmation);
  if (invalid) return invalid;
  const { item, revision, digest } = confirmation;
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
      "X-Export-Digest": digest,
    },
  });
}

export async function confirmExport(store: Store, id: string, body: unknown) {
  if (!z.uuid().safeParse(id).success) return notFound();
  const result = await store.updateReceipts(id, row => {
    const confirmation = exportRequest.parse(body);
    const saved = renderProjectExport(row);
    const invalid = validateExport(saved, confirmation);
    if (invalid) return { result: invalid };

    const { item, revision } = confirmation;
    const entries = saved.items.filter(entry => item === "ZIP" || entry.item === item);
    const alreadyConfirmed = entries.every(entry => {
      const receipt = saved.receipts[entry.item];
      return receipt?.sourceRevision === revision && receipt.digest === entry.digest;
    });
    if (alreadyConfirmed) return { result: json({ exports: exportStatuses(saved) }) };

    const exportedAt = new Date().toISOString();
    const receipts = { ...saved.receipts };
    for (const entry of entries)
      receipts[entry.item] = { digest: entry.digest, sourceRevision: revision, exportedAt };
    return { result: json({ exports: exportStatuses({ ...saved, receipts }) }), receipts };
  });
  return result ?? notFound();
}
