import { expect, test } from "vitest";
import { applyArchitectureChange as apply, architectureChange, type Architecture } from "../src/modules/blueprint/architecture";
import { newBlueprint } from "../src/modules/blueprint/schema";

const initial = {
  ...newBlueprint("Reading list"), goalConfirmed: true,
  requirements: [{ id: crypto.randomUUID(), approved: { text: "Owners edit lists", reason: null }, draft: null }],
};
const sample = { revision: 1, action: "sampleArchitecture", payload: {} } as const;
const approve = (useDraft: boolean) => ({ revision: 1, action: "approveArchitecture", payload: { useDraft } }) as const;
const discard = { revision: 1, action: "discard", payload: { kind: "architecture", id: null } } as const;
const edit = (value: Architecture) => ({
  revision: 1, action: "draft", payload: { kind: "architecture", id: null, value },
}) as const;

test("architecture needs accepted requirements and complete sections before approval", () => {
  expect(apply({ ...initial, requirements: [] }, sample)).toBeNull();
  expect(apply(initial, approve(true))).toBeNull();
  const withDraft = apply(initial, sample)!;
  expect(apply(withDraft, sample)).toBeNull();
  const incomplete = apply(withDraft, edit({ ...withDraft.architecture.draft!, flow: [] }))!;
  expect(apply(incomplete, approve(true))).toBeNull();
  expect(architectureChange.safeParse(edit({ ...withDraft.architecture.draft!, folders: " " })).success).toBe(false);
});

test("approval promotes edited sections and rejection preserves approved choices", () => {
  const withDraft = apply(initial, sample)!;
  const design: Architecture = {
    stack: [{ technology: "SQLite", reason: "Local storage" }],
    modules: [{ name: "List", responsibility: "Update books" }],
    folders: "src/list/",
    flow: ["Read", "Save"],
  };
  const updated = apply(withDraft, edit(design))!;
  const approved = apply(updated, approve(true))!;
  expect(approved.architecture).toEqual({ approved: design, draft: null });
  expect(approved.review).toEqual({ architectureRequired: false, tasksRequired: true });
  expect(apply(approved, sample)).toBeNull();
  const replacement = apply(approved, edit({ ...design, folders: "other/" }))!;
  expect(replacement.architecture.approved).toEqual(design);
  expect(apply(replacement, discard)).toEqual(approved);
  const changed = apply({ ...replacement, review: { architectureRequired: true, tasksRequired: false } }, approve(true))!;
  expect(changed.review).toEqual({ architectureRequired: false, tasksRequired: true });
});

test("reconfirmation keeps pending drafts and leaves the task flag as it was", () => {
  const approved = apply(apply(initial, sample)!, approve(true))!;
  const draft = { ...approved.architecture.approved!, folders: "replacement/" };
  const replacement = apply(approved, edit(draft))!;
  const review = { architectureRequired: true, tasksRequired: false };
  const reconfirmed = apply({ ...replacement, review }, approve(false))!;
  expect(reconfirmed.architecture).toEqual(replacement.architecture);
  expect(reconfirmed.review).toEqual({ architectureRequired: false, tasksRequired: false });
});
