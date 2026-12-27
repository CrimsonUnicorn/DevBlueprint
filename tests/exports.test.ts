import { expect, it } from "vitest";
import { blueprintSchema } from "../src/modules/blueprint/schema";
import { renderDocuments } from "../src/modules/exports/documents";

const requirementId = "8057bdd4-fd98-4119-973f-52ba2992dfc1";
const taskId = "75fd9fd8-b4b1-4a48-89a9-b280b76e3fb4";
const blueprint = blueprintSchema.parse({
  schemaVersion: 1,
  goal: "Share a reading list",
  idea: "Original idea",
  goalConfirmed: true,
  questions: [{
    id: "87f53f6b-d94c-44a7-816c-545d8fee2663", text: "How are books ordered?", state: "deferred", answer: null,
  }],
  requirements: [{
    id: requirementId,
    approved: { text: "Owners can edit their books.", reason: null },
    draft: { text: "Unapproved replacement", reason: null },
  }],
  architecture: {
    approved: {
      stack: [{ technology: "SQLite", reason: "Local storage" }],
      modules: [{ name: "List", responsibility: "Manage edits" }],
      folders: "src/\r\n```\r\n  list/",
      flow: ["Save the edit"],
    },
    draft: null,
  },
  tasks: [{
    id: taskId,
    approved: {
      title: "Add <script> and [link](https://example.invalid)",
      requirementIds: [requirementId], checks: ["Save an edit."], prerequisiteIds: [],
    },
    draft: null,
    status: "todo",
  }],
  review: { architectureRequired: false, tasksRequired: false },
});

it("renders approved content safely with LF line endings and explicit missing rationale", () => {
  const { documents, blockers } = renderDocuments(blueprint);
  expect(blockers).toEqual([]);
  expect(documents["AGENTS.md"]).toContain("[Product requirements](PRD.md)");
  expect(documents["PRD.md"]).toContain("How are books ordered?");
  expect(documents["PRD.md"]).not.toContain("Unapproved replacement");
  expect(documents["ARCHITECTURE.md"]).toContain("````\nsrc/\n```\n  list/\n````");
  expect(documents["PLAN.md"]).toContain(taskId);
  expect(documents["TASKS.md"]).toContain("&lt;script&gt; and \\[link\\]\\(https://example.invalid\\)");
  expect(documents["TASKS.md"]).toContain("Save an edit.");
  expect(documents["DECISIONS.md"]).toContain("Reason not recorded.");
  for (const text of Object.values(documents)) {
    expect(text).not.toContain("\r");
    expect(text.endsWith("\n")).toBe(true);
  }
});

it("changes only PROGRESS.md when a manual status changes", () => {
  const previous = renderDocuments(blueprint).documents;
  const next = renderDocuments({
    ...blueprint,
    tasks: blueprint.tasks.map(task => ({ ...task, status: "done" })),
  }).documents;
  expect(next["PROGRESS.md"]).toContain(`\`${taskId}\` · Done`);
  expect(next).toEqual({ ...previous, "PROGRESS.md": next["PROGRESS.md"] });
});
