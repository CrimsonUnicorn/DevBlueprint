import { expect, test } from "vitest";
import { applyChange, changeSchema, requirementInputs } from "../src/modules/blueprint/brief";
import { newBlueprint } from "../src/modules/blueprint/schema";

test("goal replacement requires explicit confirmation and resets downstream review", () => {
  const existing = {
    ...newBlueprint("Draft"),
    goalConfirmed: true,
    review: { architectureRequired: false, tasksRequired: false },
  };
  const edit = { revision: 1, action: "brief", payload: { goal: "New goal" } };
  expect(changeSchema.safeParse(edit).success).toBe(false);
  const approved = changeSchema.parse({ ...edit, payload: { goal: "New goal", confirmGoal: true } });
  expect(applyChange(existing, approved)?.review).toEqual({
    architectureRequired: true, tasksRequired: true,
  });
});

test("samples require confirmation and cannot overwrite existing answers", () => {
  const initial = newBlueprint("List");
  const samples = changeSchema.parse({ action: "sampleQuestions", revision: 1, payload: {} });
  expect(applyChange(initial, samples)).toBeNull();
  const generated = applyChange({ ...initial, goalConfirmed: true }, samples)!;
  const answer = { action: "answer", revision: 2, payload: {
    id: generated.questions[0].id, state: "answered", answer: "Readers",
  } };
  const answered = applyChange(generated, changeSchema.parse(answer))!;
  expect(applyChange(answered, samples)).toBeNull();
  expect(requirementInputs(answered).answers).toEqual([
    { question: generated.questions[0].text, answer: "Readers" },
  ]);
  expect(changeSchema.safeParse({
    ...answer, payload: { ...answer.payload, state: "deferred" },
  }).success).toBe(false);
  const deferred = applyChange(answered, changeSchema.parse({
    ...answer, payload: { ...answer.payload, state: "deferred", answer: null },
  }))!;
  expect(requirementInputs(deferred).answers).toEqual([]);
});
