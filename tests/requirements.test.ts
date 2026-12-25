import { expect, test } from "vitest";
import { newBlueprint, type Blueprint } from "../src/modules/blueprint/schema";
import { applyRequirementChange, architectureInputs, requirementChange } from "../src/modules/blueprint/requirements";

const initial = { ...newBlueprint("Reading list"), goalConfirmed: true };
const sample = { revision: 1, action: "sampleRequirements", payload: {} };
const draft = (id: string | null, text: string) => ({
  revision: 1, action: "draft", payload: { kind: "requirement", id, value: { text, reason: null } },
});
const accept = (id: string) => ({ revision: 1, action: "acceptRequirement", payload: { id } });
const reject = (id: string) => ({ revision: 1, action: "discard", payload: { kind: "requirement", id } });

function apply(current: Blueprint, change: unknown) {
  return applyRequirementChange(current, requirementChange.parse(change));
}

test("samples require a confirmed goal, no pending questions and an empty list", () => {
  expect(apply(newBlueprint("Reading list"), sample)).toBeNull();
  const pending = { id: crypto.randomUUID(), text: "Who?", state: "pending" as const, answer: null };
  expect(apply({ ...initial, questions: [pending] }, sample)).toBeNull();
  const proposals = apply({ ...initial, questions: [{ ...pending, state: "deferred" }] }, sample)!;
  expect(proposals.requirements).toHaveLength(2);
  expect(architectureInputs(proposals)).toEqual([]);
  expect(apply(proposals, sample)).toBeNull();
  const [first, second] = proposals.requirements;
  expect(first.id).not.toBe(second.id);
  const reviewed = apply(apply(proposals, reject(first.id))!, accept(second.id))!;
  expect(reviewed.requirements).toHaveLength(1);
  expect(architectureInputs(reviewed)).toEqual([{ id: second.id, text: second.draft?.text }]);
});

test("edits retain the ID and the approved input until accepted", () => {
  const created = apply(initial, draft(null, "  Guests can read.  "))!;
  const id = created.requirements[0].id;
  const approved = { ...apply(created, accept(id))!, review: { architectureRequired: false, tasksRequired: false } };
  const replacement = apply(approved, draft(id, "Guests can comment."))!;
  expect(architectureInputs(replacement)).toEqual([{ id, text: "Guests can read." }]);
  expect(apply(replacement, reject(id))).toEqual(approved);
  expect(apply(approved, reject(id))).toBeNull();
  expect(apply(approved, accept(id))).toBeNull();
  const revised = apply(replacement, accept(id))!;
  expect(architectureInputs(revised)).toEqual([{ id, text: "Guests can comment." }]);
  expect(revised.review).toEqual({ architectureRequired: true, tasksRequired: true });
  expect(revised.requirements[0].draft).toBeNull();
});

test("rejects blank text, forged IDs and approval fields, and enforces capacity", () => {
  expect(requirementChange.safeParse(draft(null, " ")).success).toBe(false);
  const invalid = draft(null, "Something");
  expect(requirementChange.safeParse({
    ...invalid, payload: { ...invalid.payload, approved: true },
  }).success).toBe(false);
  expect(apply(initial, draft(crypto.randomUUID(), "Injected"))).toBeNull();
  let full: Blueprint = initial;
  for (let index = 0; index < 25; index++) full = apply(full, draft(null, "Behavior " + index))!;
  expect(apply(full, draft(null, "Overflow"))).toBeNull();
  expect(apply(full, draft(full.requirements[0].id, "Replacement"))).not.toBeNull();
});
