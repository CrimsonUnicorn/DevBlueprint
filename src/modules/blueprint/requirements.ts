import { z } from "zod";
import { behavior, type Blueprint } from "./schema";

const revision = z.int().positive();
const kind = z.literal("requirement");

export const requirementChange = z.discriminatedUnion("action", [
  z.strictObject({ revision, action: z.literal("sampleRequirements"), payload: z.strictObject({}) }),
  z.strictObject({
    revision, action: z.literal("draft"),
    payload: z.strictObject({ kind, id: z.uuid().nullable(), value: behavior }),
  }),
  z.strictObject({
    revision, action: z.literal("discard"), payload: z.strictObject({ kind, id: z.uuid() }),
  }),
  z.strictObject({
    revision, action: z.literal("acceptRequirement"), payload: z.strictObject({ id: z.uuid() }),
  }),
]);

export type RequirementChange = z.infer<typeof requirementChange>;
type Requirement = Blueprint["requirements"][number];

function newRequirement(draft: NonNullable<Requirement["draft"]>): Requirement {
  return { id: crypto.randomUUID(), approved: null, draft };
}

export function applyRequirementChange(current: Blueprint, change: RequirementChange): Blueprint | null {
  if (!current.goalConfirmed) return null;
  const requirements = [...current.requirements];
  if (change.action === "sampleRequirements") {
    if (requirements.length || current.questions.some(q => q.state === "pending")) return null;
    return { ...current, requirements: [
      newRequirement({ text: "Owners can add books to their reading list.", reason: "Build a personal collection." }),
      newRequirement({ text: "Guests can view the shared list without editing it.", reason: "Protect the owner's choices." }),
    ] };
  }

  if (change.action === "draft" && change.payload.id === null) {
    if (requirements.length >= 25) return null;
    requirements.push(newRequirement(change.payload.value));
    return { ...current, requirements };
  }

  const index = requirements.findIndex(r => r.id === change.payload.id);
  if (index === -1) return null;
  const item = requirements[index];
  if (change.action === "draft") {
    requirements[index] = { ...item, draft: change.payload.value };
    return { ...current, requirements };
  }
  if (!item.draft) return null;
  if (change.action === "discard") {
    if (item.approved) requirements[index] = { ...item, draft: null };
    else requirements.splice(index, 1);
    return { ...current, requirements };
  }

  requirements[index] = { ...item, approved: item.draft, draft: null };
  const changed = item.approved?.text !== item.draft.text || item.approved.reason !== item.draft.reason;
  return { ...current, requirements, review: changed
    ? { architectureRequired: true, tasksRequired: true }
    : current.review };
}

export function architectureInputs({ requirements }: Blueprint) {
  return requirements.flatMap(({ id, approved }) => approved ? [{ id, text: approved.text }] : []);
}
