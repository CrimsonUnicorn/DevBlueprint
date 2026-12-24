import { expect, test } from "vitest";
import { blueprintSchema, newBlueprint, receiptsSchema } from "../src/modules/blueprint/schema";

test("new blueprints require review and reject blank or oversized ideas", () => {
  const initial = newBlueprint("  Reading list  ");
  expect(initial.goal).toBe("Reading list");
  expect(initial.goalConfirmed).toBe(false);
  expect(initial.review).toEqual({ architectureRequired: true, tasksRequired: true });
  expect(() => newBlueprint(" ")).toThrow();
  expect(() => newBlueprint("書".repeat(100_000))).toThrow();
});

test("questions and export records keep their declared shapes", () => {
  const question = { id: crypto.randomUUID(), text: "Who?", state: "deferred", answer: "Me" };
  expect(blueprintSchema.safeParse({ ...newBlueprint("Read"), questions: [question] }).success).toBe(false);
  expect(receiptsSchema.safeParse({ "OTHER.md": {} }).success).toBe(false);
  expect(receiptsSchema.safeParse({ ZIP: { sourceRevision: 0 } }).success).toBe(false);
});

test("work can be incomplete in a draft but not on approval", () => {
  const work = { title: "Review", requirementIds: [], checks: [], prerequisiteIds: [] };
  const task = { id: crypto.randomUUID(), approved: null, draft: work, status: "todo" };
  const initial = newBlueprint("Read");
  expect(blueprintSchema.safeParse({ ...initial, tasks: [task] }).success).toBe(true);
  expect(blueprintSchema.safeParse({
    ...initial, tasks: [{ ...task, approved: work, draft: null }],
  }).success).toBe(false);
});
