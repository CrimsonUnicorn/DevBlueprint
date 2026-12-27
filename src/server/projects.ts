import { z } from "zod";
import type { projectStore } from "../modules/projects/store";
import { changeSchema, applyChange, newProject } from "../modules/blueprint/brief";
import { applyRequirementChange, requirementChange } from "../modules/blueprint/requirements";
import { applyArchitectureChange, architectureChange } from "../modules/blueprint/architecture";
import { applyTaskChange, taskChange } from "../modules/blueprint/tasks";
import { json, failure } from "./http";
import { generationProvider, personalAIEnabled } from "./generation-config";

const projectChange = z.union([
  changeSchema.transform(change => ({
    revision: change.revision,
    name: change.action === "brief" ? change.payload.name : undefined,
    apply: (blueprint: Saved["blueprint"]) => applyChange(blueprint, change),
  })),
  requirementChange.transform(change => ({
    revision: change.revision, name: undefined,
    apply: (blueprint: Saved["blueprint"]) => applyRequirementChange(blueprint, change),
  })),
  taskChange.transform(change => ({
    revision: change.revision, name: undefined,
    apply: (blueprint: Saved["blueprint"]) => applyTaskChange(blueprint, change),
  })),
  architectureChange.transform(change => ({
    revision: change.revision, name: undefined,
    apply: (blueprint: Saved["blueprint"]) => applyArchitectureChange(blueprint, change),
  })),
]);

type Store = ReturnType<typeof projectStore>;
type Saved = Awaited<ReturnType<Store["create"]>>;

export function projectSnapshot({ id, name, revision, updatedAt, blueprint }: Saved, status = 200) {
  return json({ project: { id, name, revision, updatedAt }, blueprint, generationProvider: generationProvider(), personalAIEnabled: personalAIEnabled() }, status);
}

export async function createProject(store: Store, body: unknown) {
  const { name, idea } = newProject.parse(body);
  return projectSnapshot(await store.create(name, idea), 201);
}

export async function projectById(store: Store, id: string, patch?: unknown) {
  const row = z.uuid().safeParse(id).success ? await store.read(id) : null;
  if (!row) return failure(404, "NOT_FOUND", "Project unavailable.");
  if (patch === undefined) return projectSnapshot(row);
  const change = projectChange.parse(patch);
  const conflict = () => failure(409, "STALE_REVISION",
    "Another edit was saved. Copy your changes before reloading.");
  if (row.revision !== change.revision) return conflict();
  const next = change.apply(row.blueprint);
  if (!next) return failure(422, "INVALID_CHANGE", "Check the saved project and review status.");
  const saved = await store.save(id, change.revision, next, change.name);
  return saved ? projectSnapshot(saved) : conflict();
}
