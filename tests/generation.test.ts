import { expect, it } from "vitest";
import { generatedBlueprint, generationInput } from "../src/modules/generation/stages";
import { newBlueprint, type Blueprint } from "../src/modules/blueprint/schema";

const id = "4a279d94-4868-4c80-bbc9-9756c23d70d1";
const architecture = {
  stack: [{ technology: "Next.js", reason: "Serve the list" }],
  modules: [{ name: "List", responsibility: "Display books" }],
  folders: "app/books/",
  flow: ["Display books"],
};
const blueprint: Blueprint = {
  ...newBlueprint("Shared books"),
  goalConfirmed: true,
  requirements: [{
    id, approved: { text: "Save books", reason: null }, draft: { text: "Draft behavior", reason: null },
  }],
  architecture: { approved: architecture, draft: null },
  review: { architectureRequired: false, tasksRequired: true },
};

it("discloses exactly the saved stage inputs without pending content", () => {
  const draft = { ...blueprint, architecture: { approved: architecture, draft: { ...architecture, folders: "draft/" } } };
  const accepted = [{ id, text: "Save books", reason: null }];
  expect(generationInput(draft, "tasks")).toEqual({ requirements: accepted, architecture });
  expect(generationInput(blueprint, "architecture")).toEqual({ requirements: accepted });
  expect(generationInput(draft, "architecture")).toBeNull();
  expect(generationInput(blueprint, "questions")).toEqual({ idea: "Shared books", goal: "Shared books" });
  const withQuestions: Blueprint = {
    ...blueprint, requirements: [],
    questions: [
      { id: crypto.randomUUID(), text: "Who edits?", state: "answered", answer: "Owner" },
      { id: crypto.randomUUID(), text: "Who reads?", state: "deferred", answer: null },
    ],
  };
  expect(generationInput(withQuestions, "requirements")).toEqual({
    idea: "Shared books", goal: "Shared books", answers: [{ question: "Who edits?", answer: "Owner" }],
  });
});

it("maps task prerequisite keys to saved IDs and rejects duplicates, cycles and missing links", () => {
  const task = { key: "a", title: "Save books", requirementIds: [id], checks: ["Saved"], prerequisiteKeys: [] };
  const next = generatedBlueprint(blueprint, "tasks", [task, { ...task, key: "b", prerequisiteKeys: ["a"] }]);
  expect(next?.tasks[1].draft?.prerequisiteIds).toEqual([next?.tasks[0].id]);
  expect(next?.tasks[0]).toMatchObject({ approved: null, status: "todo" });
  expect(generatedBlueprint(blueprint, "tasks", [task, task])).toBeNull();
  expect(generatedBlueprint(blueprint, "tasks", [{ ...task, prerequisiteKeys: ["b"] },
    { ...task, key: "b", prerequisiteKeys: ["a"] }])).toBeNull();
  expect(generatedBlueprint(blueprint, "tasks", [{ ...task, prerequisiteKeys: ["unknown"] }])).toBeNull();
  expect(generatedBlueprint(blueprint, "tasks", [{ ...task, requirementIds: [crypto.randomUUID()] }])).toBeNull();
});

it("accepts an empty clarification and rejects extra keys or oversized output", () => {
  expect(generatedBlueprint(blueprint, "questions", [])?.questions).toEqual([]);
  expect(generatedBlueprint(blueprint, "requirements", [{ text: "Behavior", reason: null, extra: "" }])).toBeNull();
  expect(generatedBlueprint(blueprint, "questions", ["x".repeat(256 * 1024)])).toBeNull();
  const revised = generatedBlueprint(blueprint, "architecture", { ...architecture, folders: "new/" });
  expect(revised?.architecture).toEqual({ approved: architecture, draft: { ...architecture, folders: "new/" } });
});
