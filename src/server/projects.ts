import { z } from "zod";
import type { projectStore } from "../modules/projects/store";
import { changeSchema, applyChange, newProject } from "../modules/blueprint/brief";
import { json, failure } from "./http";

type Store = ReturnType<typeof projectStore>;
type Saved = Awaited<ReturnType<Store["create"]>>;

function snapshot({ id, name, revision, updatedAt, blueprint }: Saved, status = 200) {
  return json({ project: { id, name, revision, updatedAt }, blueprint }, status);
}

export async function createProject(store: Store, body: unknown) {
  const { name, idea } = newProject.parse(body);
  return snapshot(await store.create(name, idea), 201);
}

export async function projectById(store: Store, id: string, patch?: unknown) {
  const row = z.uuid().safeParse(id).success ? await store.read(id) : null;
  if (!row) return failure(404, "NOT_FOUND", "Project unavailable.");
  if (patch === undefined) return snapshot(row);
  const change = changeSchema.parse(patch);
  const conflict = () => failure(409, "STALE_REVISION",
    "Another edit was saved. Copy your changes before reloading.");
  if (row.revision !== change.revision) return conflict();
  const next = applyChange(row.blueprint, change);
  if (!next) return failure(422, "INVALID_CHANGE", "Check the project and question state.");
  const saved = await store.save(id, change.revision, next,
    change.action === "brief" ? change.payload.name : undefined);
  return saved ? snapshot(saved) : conflict();
}
